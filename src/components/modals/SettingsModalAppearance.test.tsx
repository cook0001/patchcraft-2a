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
/**
 * @vitest-environment jsdom
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { THEME_STORAGE_KEY } from '@/utils/themeEngine';
import { SettingsModal } from './SettingsModal';

describe('SettingsModal - Appearance & Navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-density');
    document.documentElement.removeAttribute('data-privacy');

    window.api = {
      ...window.api,
      getBackupFolder: vi.fn().mockResolvedValue(null),
      getConfig: vi.fn().mockResolvedValue(null),
      setConfig: vi.fn().mockResolvedValue(undefined),
    } as any;
  });

  test('renders lean Appearance & Navigation controls without section toggles', () => {
    render(
      <SettingsModal
        isOpen={true}
        onClose={() => {}}
        onOpenChangePassword={() => {}}
        onOpenRecoveryKey={() => {}}
      />
    );

    expect(screen.getByText('Appearance & Navigation')).toBeDefined();
    expect(screen.getByText('Dark')).toBeDefined();
    expect(screen.getByText('Light')).toBeDefined();
    expect(screen.getByText('Comfortable')).toBeDefined();
    expect(screen.getByText('Compact')).toBeDefined();
    expect(screen.queryByText('Sidebar Sections')).toBeNull();

    const startupSelect = screen.getByLabelText('Default Startup View') as HTMLSelectElement;
    const optionTexts = Array.from(startupSelect.options).map((opt) => opt.textContent);
    expect(optionTexts).toContain('Maintenance');
    expect(optionTexts).toContain('Bound Book');
    expect(optionTexts).toContain('NFA Tracker');
    expect(optionTexts).toContain('Label Studio');
  });

  test('switching theme mode and density updates localStorage and document attributes', () => {
    render(
      <SettingsModal
        isOpen={true}
        onClose={() => {}}
        onOpenChangePassword={() => {}}
        onOpenRecoveryKey={() => {}}
      />
    );

    fireEvent.click(screen.getByText('Light'));
    fireEvent.click(screen.getByText('Compact'));

    const stored = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}');
    expect(stored.mode).toBe('light');
    expect(stored.density).toBe('compact');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(document.documentElement.getAttribute('data-density')).toBe('compact');
  });

  test('toggling Privacy Mode updates data-privacy and button label', () => {
    render(
      <SettingsModal
        isOpen={true}
        onClose={() => {}}
        onOpenChangePassword={() => {}}
        onOpenRecoveryKey={() => {}}
      />
    );

    fireEvent.click(screen.getByText('Disabled'));

    const stored = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}');
    expect(stored.privacyMode).toBe(true);
    expect(document.documentElement.getAttribute('data-privacy')).toBe('true');
    expect(screen.getByText('Enabled')).toBeDefined();
  });

  test('Reset Defaults restores dark comfortable theme', () => {
    window.confirm = vi.fn().mockReturnValue(true);

    render(
      <SettingsModal
        isOpen={true}
        onClose={() => {}}
        onOpenChangePassword={() => {}}
        onOpenRecoveryKey={() => {}}
      />
    );

    fireEvent.click(screen.getByText('Light'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    fireEvent.click(screen.getByText('Reset Defaults'));

    expect(window.confirm).toHaveBeenCalled();
    const stored = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || '{}');
    expect(stored.mode).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
