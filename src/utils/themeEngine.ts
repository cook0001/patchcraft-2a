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

import { useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type UiDensity = 'comfortable' | 'compact';

export interface ThemeConfig {
  mode: ThemeMode;
  density: UiDensity;
  privacyMode: boolean;
  startupRoute: string;
}

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  mode: 'dark',
  density: 'comfortable',
  privacyMode: false,
  startupRoute: '/',
};

export const THEME_STORAGE_KEY = 'armoryvault_theme_config';

export const getStoredTheme = (): ThemeConfig => {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME_CONFIG;
    const parsed = JSON.parse(raw);
    const mode: ThemeMode = parsed.mode === 'light' ? 'light' : 'dark';
    const density: UiDensity = parsed.density === 'compact' ? 'compact' : 'comfortable';
    return {
      mode,
      density,
      privacyMode: Boolean(parsed.privacyMode),
      startupRoute: typeof parsed.startupRoute === 'string' ? parsed.startupRoute : '/',
    };
  } catch {
    return DEFAULT_THEME_CONFIG;
  }
};

export const applyTheme = (config: Partial<ThemeConfig>): ThemeConfig => {
  const current = getStoredTheme();
  const mode: ThemeMode =
    config.mode === 'light' ? 'light' : config.mode === 'dark' ? 'dark' : current.mode;
  const density: UiDensity =
    config.density === 'compact'
      ? 'compact'
      : config.density === 'comfortable'
        ? 'comfortable'
        : current.density;
  const merged: ThemeConfig = {
    mode,
    density,
    privacyMode:
      typeof config.privacyMode === 'boolean' ? config.privacyMode : current.privacyMode,
    startupRoute:
      typeof config.startupRoute === 'string' ? config.startupRoute : current.startupRoute,
  };

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-theme', merged.mode);
    root.setAttribute('data-density', merged.density);
    root.setAttribute('data-privacy', String(merged.privacyMode));
  }

  return merged;
};

export const saveTheme = async (config: Partial<ThemeConfig>): Promise<ThemeConfig> => {
  const updated = applyTheme(config);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to write theme preferences to localStorage:', e);
  }

  if (typeof window !== 'undefined' && window.api?.setConfig) {
    try {
      await window.api.setConfig('theme_config', updated);
    } catch (e) {
      console.warn('Failed to persist theme preferences to vault:', e);
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('armoryvault-theme-change', { detail: updated }));
  }

  return updated;
};

export const resetThemeToDefault = async (): Promise<ThemeConfig> => {
  return saveTheme(DEFAULT_THEME_CONFIG);
};

export const maskValue = (
  value: string | number | null | undefined,
  type: 'serial' | 'currency' | 'location' | 'text' = 'text',
  isPrivacyActive: boolean
): string => {
  if (value === null || value === undefined) return '';
  const str = String(value);

  if (!isPrivacyActive) return str;

  switch (type) {
    case 'serial':
      if (str.length <= 4) return '••••';
      return `${str.substring(0, 2)}••••${str.substring(str.length - 2)}`;
    case 'currency':
      return '$••••••';
    case 'location':
      return 'Vault Storage';
    case 'text':
    default:
      return '••••••••';
  }
};

export const usePrivacyMode = (): boolean => {
  const [privacyMode, setPrivacyMode] = useState<boolean>(() => getStoredTheme().privacyMode);

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<ThemeConfig>).detail;
      if (detail && typeof detail.privacyMode === 'boolean') {
        setPrivacyMode(detail.privacyMode);
      } else {
        setPrivacyMode(getStoredTheme().privacyMode);
      }
    };
    window.addEventListener('armoryvault-theme-change', handleThemeChange);
    return () => window.removeEventListener('armoryvault-theme-change', handleThemeChange);
  }, []);

  return privacyMode;
};
