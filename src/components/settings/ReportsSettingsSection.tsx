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

import { BookOpen, Download, UploadCloud } from 'lucide-react';
import React from 'react';
import { exportToCSV } from '@/utils/csvExport';

interface ReportsSettingsSectionProps {
  onOpenCsvImport: () => void;
}

export const ReportsSettingsSection: React.FC<ReportsSettingsSectionProps> = ({
  onOpenCsvImport,
}) => {
  const handleGenerateReport = async () => {
    if (window.api && window.api.generateInsuranceReport) {
      try {
        const firearms = await window.api.getFirearms();
        const accessories = await window.api.getAccessories();
        const ammo = window.api.getAmmo ? await window.api.getAmmo() : [];
        const activeFirearms = firearms.filter((f) => !f.is_sold);
        const nfaItems = [
          ...activeFirearms
            .filter((f) => f.is_nfa)
            .map((f) => ({
              name: `${f.make} ${f.model}`,
              serial: f.serial_number,
              type: f.nfa_type || 'NFA Registered',
              value: Number(f.purchase_price) || 0,
              image_path: f.image_path || f.photos?.[0] || '',
            })),
          ...accessories
            .filter((a) => a.is_nfa)
            .map((a) => ({
              name: `${a.manufacturer} ${a.model}`.trim(),
              serial: a.serialNumber || '',
              type: a.nfa_type || a.type || 'NFA Accessory',
              value: Number(a.value) || 0,
              image_path: a.photo || a.photos?.[0] || '',
            })),
        ];
        const totalValue =
          activeFirearms.reduce((sum, f) => sum + (Number(f.purchase_price) || 0), 0) +
          accessories.reduce(
            (sum, a) => sum + (Number(a.value) || 0) * (Number(a.quantity) || 1),
            0
          );

        const reportPath = await window.api.generateInsuranceReport({
          firearms: activeFirearms,
          accessories,
          ammo,
          nfa_items: nfaItems,
          totalValue,
        });

        if (reportPath) {
          alert(`Report generated successfully at:\n${reportPath}`);
        }
      } catch (e) {
        console.error('Failed to generate report', e);
        alert('An error occurred while generating the report.');
      }
    }
  };

  const handleExportCSV = async () => {
    if (window.api && window.api.getFirearms && window.api.exportData) {
      try {
        const firearms = await window.api.getFirearms();
        const csvString = exportToCSV(firearms);
        await window.api.exportData(csvString, 'firearms_inventory.csv');
      } catch (e) {
        console.error('Failed to export CSV', e);
        alert('An error occurred while exporting CSV.');
      }
    }
  };

  return (
    <div className="settings-section-card">
      <div className="settings-section-header">
        <BookOpen size={18} className="settings-section-icon" />
        <h3 className="settings-section-title">Insurance & Reports</h3>
      </div>
      <p className="settings-section-desc">
        Generate detailed documentation of your firearms and accessories for insurance or recordkeeping.
      </p>
      <div className="settings-action-grid">
        <button
          type="button"
          className="btn-secondary settings-btn-inner"
          onClick={handleGenerateReport}
        >
          <BookOpen size={16} />
          <span>Insurance Report (PDF)</span>
        </button>
        <button
          type="button"
          className="btn-secondary settings-btn-inner"
          onClick={handleExportCSV}
        >
          <Download size={16} />
          <span>Export Firearms (CSV)</span>
        </button>
        <button
          type="button"
          className="btn-primary settings-btn-inner"
          onClick={onOpenCsvImport}
        >
          <UploadCloud size={16} />
          <span>Import Data (CSV)</span>
        </button>
      </div>
    </div>
  );
};
