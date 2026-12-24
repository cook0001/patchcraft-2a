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

import { Activity, ExternalLink, Sliders } from 'lucide-react';
import React from 'react';
import packageJson from '../../../package.json';

interface PreferencesSettingsSectionProps {
  onOpenActivityLog?: () => void;
  showTotalSetupValue: boolean;
  onToggleSetupValue: (checked: boolean) => void;
  showCollectionAnalytics: boolean;
  onToggleAnalytics: (checked: boolean) => void;
}

export const PreferencesSettingsSection: React.FC<PreferencesSettingsSectionProps> = ({
  onOpenActivityLog,
  showTotalSetupValue,
  onToggleSetupValue,
  showCollectionAnalytics,
  onToggleAnalytics,
}) => {
  return (
    <>
      <div className="settings-section-card">
        <div className="settings-section-header">
          <Sliders size={18} className="settings-section-icon" />
          <h3 className="settings-section-title">Preferences & Mappings</h3>
        </div>
        <p className="settings-section-desc">
          Manage custom inventory mappings and configure view options.
        </p>

        {onOpenActivityLog && (
          <div className="settings-path-picker-row">
            <button
              type="button"
              className="btn-secondary settings-btn-inner settings-btn-blue"
              onClick={onOpenActivityLog}
            >
              <Activity size={16} />
              <span>Activity Audit Log</span>
            </button>
          </div>
        )}

        <div className="settings-card-tray">
          <label className="settings-checkbox-label">
            <input
              type="checkbox"
              checked={showTotalSetupValue}
              onChange={(e) => onToggleSetupValue(e.target.checked)}
              className="settings-checkbox-input"
            />
            <span>
              Show <strong>Total Setup Value</strong> (Firearm + Mounted Accessories) on Firearm Details
            </span>
          </label>

          <label className="settings-checkbox-label settings-checkbox-divider">
            <input
              type="checkbox"
              checked={showCollectionAnalytics}
              onChange={(e) => onToggleAnalytics(e.target.checked)}
              className="settings-checkbox-input"
            />
            <span>
              Show <strong>Collection Value & Investment Analytics</strong> on Dashboard
            </span>
          </label>
        </div>
      </div>

      {/* App Version & Updates Section */}
      <div className="settings-version-card">
        <div>
          <div className="settings-version-title">
            <span>ArmoryVault</span>
            <span className="settings-version-tag">v{packageJson.version}</span>
          </div>
          <div className="settings-version-desc">
            Tauri Native Desktop Edition &bull; Local Encrypted Storage
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary settings-btn-inner"
            onClick={() => {
              if (window.api && window.api.openUrl) {
                window.api.openUrl('https://2a.patchcraft.dev/#armoryvault');
              }
            }}
          >
            <ExternalLink size={14} />
            <span>Website</span>
          </button>
          <button
            type="button"
            className="btn-secondary settings-btn-inner"
            onClick={() => {
              if (window.api && window.api.openUrl) {
                window.api.openUrl('https://github.com/cook0001/armoryvault-source/releases/latest');
              }
            }}
          >
            <ExternalLink size={14} />
            <span>Releases & Updates</span>
          </button>
        </div>
      </div>
    </>
  );
};
