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

import { CheckCircle, DownloadCloud, FolderOpen, HardDrive, UploadCloud } from 'lucide-react';
import React from 'react';

interface BackupSettingsSectionProps {
  backupPath: string | null;
  onSelectBackup: () => void | Promise<void>;
  onCreateZipBackup: () => void | Promise<void>;
  onRestoreBackup: () => void | Promise<void>;
}

export const BackupSettingsSection: React.FC<BackupSettingsSectionProps> = ({
  backupPath,
  onSelectBackup,
  onCreateZipBackup,
  onRestoreBackup,
}) => {
  return (
    <div className="settings-section-card">
      <div className="settings-section-header">
        <HardDrive size={18} className="settings-section-icon" />
        <h3 className="settings-section-title">Backups & Redundancy</h3>
      </div>
      <p className="settings-section-desc">
        Keep your encrypted inventory safe across external drives or cloud sync folders (e.g. Dropbox, OneDrive).
      </p>

      <div className="settings-path-picker-row">
        <div className={`settings-path-display ${backupPath ? 'active' : 'empty'}`}>
          {backupPath || 'No auto-backup folder configured.'}
        </div>
        <button
          type="button"
          className="btn-secondary settings-folder-btn"
          onClick={onSelectBackup}
        >
          <FolderOpen size={16} />
          <span>Choose Folder...</span>
        </button>
      </div>

      {backupPath && (
        <div className="settings-status-note success">
          <CheckCircle size={14} />
          <span>Auto-rotates up to 5 date-stamped encrypted vault backups in this folder.</span>
        </div>
      )}

      <div className="settings-action-grid bordered">
        <button
          type="button"
          className="btn-primary settings-btn-inner settings-btn-success"
          onClick={onCreateZipBackup}
        >
          <DownloadCloud size={16} />
          <span>Create Full .zip Archive</span>
        </button>
        <button
          type="button"
          className="btn-secondary settings-btn-inner settings-btn-accent-border"
          onClick={onRestoreBackup}
          title="Restore or import database from an encrypted vault (.enc), full archive (.zip), SQLite database (.sqlite, .db), or JSON export (.json)"
        >
          <UploadCloud size={16} />
          <span>Restore / Import Database (.enc, .zip, .sqlite, .json)</span>
        </button>
      </div>
    </div>
  );
};
