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

import React, { useState, useEffect, useMemo } from 'react';
import { X, Printer } from 'lucide-react';
import QRCode from 'qrcode';
import { CartridgeSpec } from '../../types/cartridge';
import { ProjectileSpec } from '../../types/projectile';
import { PropellantSpec } from '../../types/propellant';
import { PrimerSpec } from '../../types/primer';
import { SimulationResult } from '../../types/ballistics';
import { PressureUnit } from '../../types/settings';
import { calculateDownrangeTrajectory } from '../../utils/trajectoryEngine';
import {
  formatPressure,
  formatVelocity,
  formatEnergy,
  formatWeight,
  formatLength,
  fpsToMps,
  ftLbsToJoules,
  inchesToMm,
  formatBrandName,
} from '../../utils/formatters';

interface RangeCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartridge: CartridgeSpec;
  projectile: ProjectileSpec;
  propellant: PropellantSpec;
  chargeGrains: number;
  seatingDepthInches: number;
  primer: PrimerSpec;
  barrelLengthInches: number;
  result: SimulationResult;
  isMetric: boolean;
  pressureUnit?: PressureUnit;
  ambientTempF?: number;
  ambientPressureInHg?: number;
  defaultTargetRifle?: string;
  defaultLotPrefix?: string;
}

export const RangeCardModal: React.FC<RangeCardModalProps> = ({
  isOpen,
  onClose,
  cartridge,
  projectile,
  propellant,
  chargeGrains,
  seatingDepthInches,
  primer,
  barrelLengthInches,
  result,
  isMetric,
  pressureUnit,
  ambientTempF = 59,
  ambientPressureInHg = 29.92,
  defaultTargetRifle = '',
  defaultLotPrefix = 'LB-',
}) => {
  const [lotNumber, setLotNumber] = useState<string>(
    `${defaultLotPrefix}${Date.now().toString().slice(-6)}`
  );
  const [sessionDate, setSessionDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [firearmName, setFirearmName] = useState<string>(defaultTargetRifle || 'Precision Rifle');
  const [rangeName, setRangeName] = useState<string>('Range 1');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const trajectory = useMemo(() => {
    if (!isOpen) return null;
    return calculateDownrangeTrajectory({
      muzzleVelocityFps: result.muzzle_velocity_fps,
      bc: projectile.bc_g7 || projectile.bc_g1 || 0.4,
      dragModel: projectile.bc_g7 ? 'G7' : 'G1',
      sightHeightInches: 1.75,
      zeroRangeYards: 100,
      maxRangeYards: 500,
      stepYards: 100,
      bulletWeightGrains: projectile.weight_grains,
      windSpeedMph: 10,
      ambientTempF,
      ambientPressureInHg,
    });
  }, [isOpen, result.muzzle_velocity_fps, projectile, ambientTempF, ambientPressureInHg]);

  const trajectorySamples = useMemo(() => {
    if (!trajectory) return [];
    return [100, 200, 300, 400, 500].map((dist) => {
      const pt = trajectory.steps.find((t) => Math.abs(t.rangeYards - dist) < 15);
      return {
        dist,
        dropDisplay: pt
          ? isMetric
            ? `${(inchesToMm(pt.dropInches) / 10).toFixed(1)} cm`
            : `${pt.dropInches.toFixed(1)} in`
          : '-',
        dropMoa: pt ? pt.elevationMoa.toFixed(2) : '-',
        dropMil: pt ? pt.elevationMils.toFixed(2) : '-',
        windDisplay: pt
          ? isMetric
            ? `${(inchesToMm(pt.windDriftInches) / 10).toFixed(1)} cm`
            : `${pt.windDriftInches.toFixed(1)} in`
          : '-',
        windMoa: pt ? pt.windDriftMoa.toFixed(2) : '-',
        velocity: pt
          ? isMetric
            ? Math.round(fpsToMps(pt.velocityFps))
            : Math.round(pt.velocityFps)
          : '-',
        energy: pt
          ? isMetric
            ? Math.round(ftLbsToJoules(pt.energyFtLbs))
            : Math.round(pt.energyFtLbs)
          : '-',
      };
    });
  }, [trajectory, isMetric]);

  useEffect(() => {
    if (!isOpen) return;
    const qrPayload = JSON.stringify({
      source: 'LoadBench',
      type: 'handload',
      cal: cartridge.name,
      bullet: `${projectile.weight_grains}gr ${projectile.name}`,
      powder: `${propellant.name} ${chargeGrains}gr`,
      primer: primer.name,
      fps: Math.round(result.muzzle_velocity_fps),
      psi: Math.round(result.max_pressure_psi),
      lot: lotNumber,
      firearm: firearmName,
    });

    QRCode.toDataURL(qrPayload, { width: 130, margin: 1 })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [isOpen, cartridge, projectile, propellant, chargeGrains, primer, result, lotNumber, firearmName]);

  if (!isOpen) return null;

  const coal = cartridge.coal_in || cartridge.case_length_in + projectile.length_in - seatingDepthInches;

  return (
    <div className="modal-overlay print-overlay" onClick={onClose}>
      <div className="modal-content modal-xl print-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <div className="modal-title">
            <Printer size={16} className="accent-icon" />
            <span>Benchrest Range Card &amp; Chrono Sheet</span>
          </div>
          <div className="flex-row-gap-8">
            <button type="button" onClick={() => window.print()} className="btn btn-primary">
              <Printer size={13} />
              <span>Print / Save PDF</span>
            </button>
            <button type="button" onClick={onClose} className="btn-icon" aria-label="Close range card">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="modal-toolbar no-print">
          <div className="flex-row-gap-6">
            <span className="muted-caption">Lot:</span>
            <input
              type="text"
              className="input-control input-xs"
              value={lotNumber}
              onChange={(e) => setLotNumber(e.target.value)}
            />
          </div>
          <div className="flex-row-gap-6">
            <span className="muted-caption">Firearm:</span>
            <input
              type="text"
              className="input-control input-sm"
              value={firearmName}
              onChange={(e) => setFirearmName(e.target.value)}
            />
          </div>
          <div className="flex-row-gap-6">
            <span className="muted-caption">Range:</span>
            <input
              type="text"
              className="input-control input-sm"
              value={rangeName}
              onChange={(e) => setRangeName(e.target.value)}
            />
          </div>
          <div className="flex-row-gap-6">
            <span className="muted-caption">Date:</span>
            <input
              type="date"
              className="input-control input-date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
            />
          </div>
        </div>

        <div className="print-sheet-scroll">
          <div className="printable-sheet">
            <div className="print-sheet-header">
              <div>
                <div className="print-title">LOADBENCH RANGE CARD &amp; WORKUP SHEET</div>
                <div className="print-subtitle">
                  Firearm: <strong>{firearmName}</strong> ({formatLength(barrelLengthInches, 1, isMetric)} bbl) •
                  Range: <strong>{rangeName}</strong> • Date: <strong>{sessionDate}</strong>
                </div>
              </div>
              <div className="print-meta-right">
                <div className="print-lot">LOT #{lotNumber}</div>
                <div className="print-subtitle">Standard: {cartridge.standard}</div>
              </div>
            </div>

            <div className="print-card-summary">
              <div className="print-spec-list">
                <div><strong>Cartridge:</strong> {cartridge.name}</div>
                <div>
                  <strong>Projectile:</strong> {formatWeight(projectile.weight_grains, 1, isMetric)} {projectile.name}
                </div>
                <div>
                  <strong>Propellant:</strong> {formatBrandName(propellant.manufacturer, propellant.name)} •{' '}
                  <strong>{formatWeight(chargeGrains, 1, isMetric)}</strong>
                </div>
                <div>
                  <strong>Primer:</strong> {formatBrandName(primer.manufacturer, primer.name)} (Cup: {primer.cup_thickness_in}&quot;)
                </div>
                <div>
                  <strong>COAL:</strong> {formatLength(coal, 3, isMetric)} • <strong>Seat:</strong>{' '}
                  {formatLength(seatingDepthInches, 3, isMetric)}
                </div>
              </div>

              <div className="print-spec-list print-spec-divider">
                <div><strong>Muzzle Velocity:</strong> {formatVelocity(result.muzzle_velocity_fps, isMetric)}</div>
                <div><strong>Muzzle Energy:</strong> {formatEnergy(result.muzzle_energy_ft_lbs, isMetric)}</div>
                <div>
                  <strong>Peak Pressure:</strong> {formatPressure(result.max_pressure_bar, isMetric, pressureUnit)} (
                  {result.pressure_margin_pct}% MAP)
                </div>
                <div><strong>Burn Completion:</strong> {result.propellant_burnt_pct.toFixed(1)}%</div>
                <div><strong>Barrel Time:</strong> {result.barrel_time_ms.toFixed(3)} ms</div>
              </div>

              <div className="print-qr-col">
                {qrDataUrl && <img src={qrDataUrl} alt="Range Card QR" className="print-qr-img" />}
                <div className="print-qr-caption">LOADBENCH QR</div>
              </div>
            </div>

            <div className="print-section">
              <div className="print-section-title">
                Downrange Drop &amp; 10 mph Crosswind (100 yd Zero, {projectile.bc_g7 ? 'G7' : 'G1'})
              </div>
              <table className="print-table">
                <thead>
                  <tr>
                    <th>Distance</th>
                    <th>Vel ({isMetric ? 'm/s' : 'fps'})</th>
                    <th>Energy ({isMetric ? 'J' : 'ft-lbs'})</th>
                    <th>Drop</th>
                    <th>Drop (MOA)</th>
                    <th>Drop (MIL)</th>
                    <th>Wind</th>
                    <th>Wind (MOA)</th>
                  </tr>
                </thead>
                <tbody>
                  {trajectorySamples.map((s) => (
                    <tr key={s.dist}>
                      <td><strong>{s.dist} yd</strong></td>
                      <td>{s.velocity}</td>
                      <td>{s.energy}</td>
                      <td>{s.dropDisplay}</td>
                      <td><strong>{s.dropMoa}</strong></td>
                      <td><strong>{s.dropMil}</strong></td>
                      <td>{s.windDisplay}</td>
                      <td>{s.windMoa}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-section">
              <div className="print-section-title">10-Shot Chronograph &amp; Group Log</div>
              <table className="print-table print-table-left">
                <thead>
                  <tr>
                    <th>Shot #</th>
                    <th>Velocity ({isMetric ? 'm/s' : 'fps'})</th>
                    <th>Delta</th>
                    <th>Point of Impact / Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <tr key={num} className="print-log-row">
                      <td><strong>Shot {num}</strong></td>
                      <td />
                      <td />
                      <td />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-footer-grid">
              <div className="print-footer-box">
                <div className="print-section-title">Chronograph Summary</div>
                <div>Avg Velocity: _______________</div>
                <div>Extreme Spread (ES): ________</div>
                <div>Std Deviation (SD): _________</div>
              </div>
              <div className="print-footer-box">
                <div className="print-section-title">Group Precision</div>
                <div>Group Spread: ______________</div>
                <div>Calculated MOA: ____________</div>
                <div>Distance: __________________</div>
              </div>
              <div className="print-footer-box">
                <div className="print-section-title">Atmosphere</div>
                <div>Temp: _______ • RH: _____%</div>
                <div>Press: ______ inHg • Alt: ____</div>
                <div>Wind: _____ mph @ ____ o&apos;clock</div>
              </div>
            </div>
            <div style={{ marginTop: '10px', paddingTop: '6px', borderTop: '1px solid #cbd5e1', fontSize: '9.5px', color: '#475569' }}>
              SAFETY NOTICE (LoadBench / CPAL-1.0): Simulated pressure, velocity, and drop outputs are theoretical mathematical approximations only. Always cross-reference published reloading manuals, begin at least 10% below maximum estimates, and inspect fired cases for overpressure signs.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
