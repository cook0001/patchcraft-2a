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

import { FileText, RefreshCw, ShieldCheck } from 'lucide-react';
import React from 'react';
import { LICENSE_METADATA } from '@/constants/eula';

interface AboutLicenseSettingsSectionProps {
  onOpenLicenseModal: () => void;
  onCheckForUpdates: () => void;
}

export const AboutLicenseSettingsSection: React.FC<AboutLicenseSettingsSectionProps> = ({
  onOpenLicenseModal,
  onCheckForUpdates,
}) => {
  return (
    <div className="settings-section-card">
      <div className="settings-section-header">
        <ShieldCheck size={18} className="settings-section-icon" />
        <h3 className="settings-section-title">License &amp; Updates</h3>
      </div>
      <p className="settings-section-desc">
        ArmoryVault is dual-licensed under the Common Public Attribution License Version 1.0
        (CPAL-1.0) and commercial licenses from Daniel Cook (d/b/a PatchCraft) at
        patchcraft.dev/licensing/. Vault records and attachments are encrypted locally with
        Argon2id and AES-256-GCM.
      </p>

      <div className="settings-about-metadata-card">
        <div className="settings-about-row">
          <span className="settings-about-label">License</span>
          <span>{LICENSE_METADATA.licenseName}</span>
        </div>
        <div className="settings-about-row">
          <span className="settings-about-label">Storage Security</span>
          <span>Argon2id + AES-256-GCM (v4 vault &amp; encrypted attachments)</span>
        </div>
        <div className="settings-about-row">
          <span className="settings-about-label">Network Policy</span>
          <span>Offline by default; manual GitHub update checks &amp; UPC lookups only</span>
        </div>
        <div className="settings-about-row">
          <span className="settings-about-label">Copyright</span>
          <span className="settings-about-val-muted">{LICENSE_METADATA.copyright}</span>
        </div>
      </div>

      <div className="settings-action-grid">
        <button
          type="button"
          className="btn-primary settings-btn-inner"
          onClick={onCheckForUpdates}
        >
          <RefreshCw size={16} />
          <span>Check for Updates</span>
        </button>
        <button
          type="button"
          className="btn-secondary settings-btn-inner"
          onClick={onOpenLicenseModal}
        >
          <FileText size={16} />
          <span>View License &amp; Notices</span>
        </button>
      </div>
    </div>
  );
};
