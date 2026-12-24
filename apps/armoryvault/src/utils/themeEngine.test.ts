// SPDX-License-Identifier: CPAL-1.0
// Copyright (c) 2026 Daniel Cook (cook0001), d/b/a PatchCraft. All Rights Reserved.
//
// The contents of this file are subject to the Common Public Attribution License
// Version 1.0 (the "License"); you may not use this file except in compliance
// with the License. You may obtain a copy of the License at
// https://opensource.org/license/CPAL-1.0. The License is based on the Mozilla
// Public License Version 1.1 but Sections 14 and 15 have been added to cover use
// of software over a computer network and provide for limited attribution for
// the Original Developer. In addition, Exhibit A has been modified to be
// consistent with Exhibit B.
//
// Software distributed under the License is distributed on an "AS IS" basis,
// WITHOUT WARRANTY OF ANY KIND, either express or implied. See the License for
// the specific language governing rights and limitations under the License.
//
// The Original Code is ArmoryVault.
// The Initial Developer of the Original Code is Daniel Cook (cook0001).
// Commercial dual-licensing is available at https://patchcraft.dev/licensing/.

import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyTheme,
  DEFAULT_THEME_CONFIG,
  getStoredTheme,
  maskValue,
  resetThemeToDefault,
  saveTheme,
  THEME_STORAGE_KEY,
} from './themeEngine';

describe('ThemeEngine', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-density');
    document.documentElement.removeAttribute('data-privacy');
  });

  describe('Theme Application & Storage', () => {
    it('falls back to default flat dark config when localStorage is empty', () => {
      const theme = getStoredTheme();
      expect(theme).toEqual(DEFAULT_THEME_CONFIG);
      expect(theme.mode).toBe('dark');
      expect(theme.density).toBe('comfortable');
      expect(theme.privacyMode).toBe(false);
      expect(theme.startupRoute).toBe('/');
    });

    it('applies theme, density, and privacy attributes to document.documentElement', () => {
      applyTheme({
        mode: 'light',
        density: 'compact',
        privacyMode: true,
      });

      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      expect(document.documentElement.getAttribute('data-density')).toBe('compact');
      expect(document.documentElement.getAttribute('data-privacy')).toBe('true');
    });

    it('persists mode, density, privacyMode, and startupRoute via saveTheme', async () => {
      await saveTheme({
        mode: 'light',
        density: 'compact',
        privacyMode: true,
        startupRoute: '/maintenance',
      });
      const stored = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}');
      expect(stored.mode).toBe('light');
      expect(stored.density).toBe('compact');
      expect(stored.privacyMode).toBe(true);
      expect(stored.startupRoute).toBe('/maintenance');
    });

    it('ignores legacy sections property in stored theme config', () => {
      localStorage.setItem(
        THEME_STORAGE_KEY,
        JSON.stringify({
          mode: 'light',
          density: 'compact',
          privacyMode: false,
          startupRoute: '/bound-book',
          sections: { nfa: false, boundBook: false },
        })
      );

      const theme = getStoredTheme();
      expect(theme).toEqual({
        mode: 'light',
        density: 'compact',
        privacyMode: false,
        startupRoute: '/bound-book',
      });
      expect('sections' in theme).toBe(false);

      const applied = applyTheme({
        mode: 'dark',
        sections: { nfa: false },
      } as Partial<typeof theme>);
      expect('sections' in applied).toBe(false);
    });

    it('resets preferences to defaults via resetThemeToDefault', async () => {
      await saveTheme({
        mode: 'light',
        density: 'compact',
        privacyMode: true,
        startupRoute: '/nfa-tracker',
      });
      await resetThemeToDefault();
      const theme = getStoredTheme();
      expect(theme).toEqual(DEFAULT_THEME_CONFIG);
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
      expect(document.documentElement.getAttribute('data-density')).toBe('comfortable');
      expect(document.documentElement.getAttribute('data-privacy')).toBe('false');
    });
  });

  describe('Privacy Masking', () => {
    it('returns raw values when privacy mode is inactive', () => {
      expect(maskValue('SN-987654321', 'serial', false)).toBe('SN-987654321');
      expect(maskValue('$1,250.00', 'currency', false)).toBe('$1,250.00');
      expect(maskValue('Gun Safe #1', 'location', false)).toBe('Gun Safe #1');
    });

    it('masks serial numbers, currency, and storage locations when privacy mode is active', () => {
      expect(maskValue('SN-987654321', 'serial', true)).toBe('SN••••21');
      expect(maskValue('1234', 'serial', true)).toBe('••••');
      expect(maskValue('$1,250.00', 'currency', true)).toBe('$••••••');
      expect(maskValue(4500, 'currency', true)).toBe('$••••••');
      expect(maskValue('Master Bedroom Safe', 'location', true)).toBe('Vault Storage');
    });

    it('handles empty or null inputs gracefully', () => {
      expect(maskValue(null, 'serial', true)).toBe('');
      expect(maskValue(undefined, 'currency', true)).toBe('');
    });
  });
});
