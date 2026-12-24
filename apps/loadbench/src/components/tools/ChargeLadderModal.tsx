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
// The Original Code is LoadBench.
// The Initial Developer of the Original Code is Daniel Cook (cook0001).
// Commercial dual-licensing is available at https://patchcraft.dev/licensing/.

import React from 'react';
import { X, Table, ShieldCheck, AlertTriangle, ShieldAlert, Download } from 'lucide-react';
import { ChargeLadderStep } from '../../types/ballistics';
import { formatPressure, formatVelocity, formatWeight } from '../../utils/formatters';

interface ChargeLadderModalProps {
  isOpen: boolean;
  onClose: () => void;
  steps: ChargeLadderStep[];
  currentCharge: number;
  mapPressureBar: number;
  onSelectCharge: (charge: number) => void;
  isMetric: boolean;
}

export const ChargeLadderModal: React.FC<ChargeLadderModalProps> = ({
  isOpen,
  onClose,
  steps,
  currentCharge,
  mapPressureBar,
  onSelectCharge,
  isMetric,
}) => {
  if (!isOpen) return null;

  const handleExportCSV = () => {
    const headers = ['Charge_Weight_gr', 'Pmax_psi', 'Pmax_bar', 'Percent_of_MAP', 'Velocity_fps', 'Fill_Ratio_pct', 'Burned_pct', 'Barrel_Time_ms', 'Safety_Status'];
    const rows = steps.map(s => [
      s.charge_grains.toFixed(1),
      Math.round(s.max_pressure_bar * 14.5038),
      s.max_pressure_bar.toFixed(1),
      ((s.max_pressure_bar / mapPressureBar) * 100).toFixed(1),
      Math.round(s.muzzle_velocity_fps),
      s.fill_ratio_pct.toFixed(1),
      s.burn_pct.toFixed(1),
      s.barrel_time_ms.toFixed(4),
      s.status
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Charge_Ladder_${currentCharge}gr.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Table size={16} color="var(--accent-cyan)" />
            <span style={{ fontSize: '13px', fontWeight: 600 }}>Charge Stepping Ladder & Safety Window</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ maxHeight: '65vh' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            Incremental charge variation showing chamber pressure, muzzle velocity, filling ratio, and powder burn efficiency. Click any row to load that charge into the workbench.
          </div>

          <table className="ladder-table" style={{
            textAlign: 'right',
          }}>
            <thead>
              <tr style={{
                borderBottom: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-muted)',
              }}>
                <th style={{ padding: '8px', textAlign: 'left' }}>Charge Weight</th>
                <th style={{ padding: '8px' }}>Pmax</th>
                <th style={{ padding: '8px' }}>% of MAP</th>
                <th style={{ padding: '8px' }}>Velocity (V₀)</th>
                <th style={{ padding: '8px' }}>Fill Ratio</th>
                <th style={{ padding: '8px' }}>Burned %</th>
                <th style={{ padding: '8px' }}>Barrel Time</th>
                <th style={{ padding: '8px', textAlign: 'center' }}>Safety Status</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((s) => {
                const isCurrent = Math.abs(s.charge_grains - currentCharge) < 0.05;
                const margin = ((s.max_pressure_bar / mapPressureBar) * 100).toFixed(1);

                return (
                  <tr
                    key={s.charge_grains}
                    onClick={() => onSelectCharge(s.charge_grains)}
                    style={{
                      borderBottom: '1px solid var(--border-color)',
                      backgroundColor: isCurrent ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                      cursor: 'pointer',
                      transition: 'background-color 0.1s',
                    }}
                  >
                    <td style={{ padding: '8px', textAlign: 'left', fontWeight: isCurrent ? 700 : 500, color: isCurrent ? 'var(--accent-cyan)' : 'inherit' }}>
                      {formatWeight(s.charge_grains, 1, isMetric)} {isCurrent ? '◄ Active' : ''}
                    </td>
                    <td style={{ padding: '8px', color: s.status === 'danger' ? 'var(--status-danger)' : 'inherit' }}>
                      {formatPressure(s.max_pressure_bar, isMetric)}
                    </td>
                    <td style={{ padding: '8px', fontWeight: 600 }}>
                      {margin}%
                    </td>
                    <td style={{ padding: '8px', color: 'var(--accent-cyan)' }}>
                      {formatVelocity(s.muzzle_velocity_fps, isMetric)}
                    </td>
                    <td style={{ padding: '8px', color: s.fill_ratio_pct > 100 ? 'var(--status-caution)' : 'inherit' }}>
                      {s.fill_ratio_pct.toFixed(1)}%
                    </td>
                    <td style={{ padding: '8px' }}>
                      {s.burn_pct.toFixed(1)}%
                    </td>
                    <td style={{ padding: '8px' }}>
                      {s.barrel_time_ms.toFixed(4)} ms
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center' }}>
                      {s.status === 'safe' && (
                        <span style={{ color: 'var(--status-safe)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <ShieldCheck size={12} /> Safe
                        </span>
                      )}
                      {s.status === 'caution' && (
                        <span style={{ color: 'var(--status-caution)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <AlertTriangle size={12} /> Near Max
                        </span>
                      )}
                      {s.status === 'danger' && (
                        <span style={{ color: 'var(--status-danger)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                          <ShieldAlert size={12} /> Danger
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            onClick={handleExportCSV}
            className="btn-action"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', cursor: 'pointer' }}
          >
            <Download size={13} />
            <span>Export Ladder CSV</span>
          </button>
          <button onClick={onClose} className="btn-secondary" style={{ cursor: 'pointer' }}>Close</button>
        </div>
      </div>
    </div>
  );
};

