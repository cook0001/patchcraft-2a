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

import { Eye, EyeOff, Moon, Palette, RotateCcw, Sun } from 'lucide-react';
import React from 'react';
import type { ThemeConfig, ThemeMode, UiDensity } from '@/utils/themeEngine';

interface AppearanceSettingsSectionProps {
  theme: ThemeConfig;
  onModeChange: (mode: ThemeMode) => void;
  onDensityChange: (density: UiDensity) => void;
  onStartupRouteChange: (startupRoute: string) => void;
  onPrivacyToggle: () => void;
  onResetTheme: () => void;
}

export const AppearanceSettingsSection: React.FC<AppearanceSettingsSectionProps> = ({
  theme,
  onModeChange,
  onDensityChange,
  onStartupRouteChange,
  onPrivacyToggle,
  onResetTheme,
}) => {
  return (
    <div className="settings-section-card">
      <div className="settings-section-title-row">
        <div className="settings-section-header">
          <Palette size={18} className="settings-section-icon" />
          <h3 className="settings-section-title">Appearance &amp; Navigation</h3>
        </div>
        <button
          type="button"
          className="btn-secondary settings-reset-defaults-btn"
          onClick={onResetTheme}
        >
          <RotateCcw size={13} />
          <span>Reset Defaults</span>
        </button>
      </div>
      <p className="settings-section-desc">
        Configure surface theme, layout density, privacy masking, and default startup view.
      </p>

      <div className="settings-sub-group">
        <div className="settings-group-label">Theme</div>
        <div className="settings-segmented-row">
          <button
            type="button"
            className={`settings-segment-btn ${theme.mode === 'dark' ? 'active' : ''}`}
            onClick={() => onModeChange('dark')}
          >
            <Moon size={14} />
            <span>Dark</span>
          </button>
          <button
            type="button"
            className={`settings-segment-btn ${theme.mode === 'light' ? 'active' : ''}`}
            onClick={() => onModeChange('light')}
          >
            <Sun size={14} />
            <span>Light</span>
          </button>
        </div>
      </div>

      <div className="settings-sub-group">
        <div className="settings-group-label">Density</div>
        <div className="settings-segmented-row">
          <button
            type="button"
            className={`settings-segment-btn ${theme.density === 'comfortable' ? 'active' : ''}`}
            onClick={() => onDensityChange('comfortable')}
          >
            <span>Comfortable</span>
          </button>
          <button
            type="button"
            className={`settings-segment-btn ${theme.density === 'compact' ? 'active' : ''}`}
            onClick={() => onDensityChange('compact')}
          >
            <span>Compact</span>
          </button>
        </div>
      </div>

      <div className="settings-sub-group">
        <div className="settings-group-label">Privacy Mode</div>
        <div className="settings-card-tray">
          <div className="settings-toggle-row">
            <div>
              <strong>Mask Sensitive Values</strong>
              <p className="settings-helper-text">
                Obscures serial numbers, purchase values, and storage locations across the UI.
              </p>
            </div>
            <button
              type="button"
              className={`btn-secondary ${theme.privacyMode ? 'privacy-active-badge' : ''}`}
              onClick={onPrivacyToggle}
            >
              {theme.privacyMode ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{theme.privacyMode ? 'Enabled' : 'Disabled'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="settings-sub-group">
        <label className="settings-group-label" htmlFor="startup-route-select">
          Default Startup View
        </label>
        <select
          id="startup-route-select"
          className="form-input"
          value={theme.startupRoute}
          onChange={(e) => onStartupRouteChange(e.target.value)}
        >
          <option value="/">Dashboard</option>
          <option value="/ammo">Ammunition</option>
          <option value="/accessories">Accessories</option>
          <option value="/storage">Storage</option>
          <option value="/maintenance">Maintenance</option>
          <option value="/bound-book">Bound Book</option>
          <option value="/nfa-tracker">NFA Tracker</option>
          <option value="/labels">Label Studio</option>
        </select>
      </div>
    </div>
  );
};
