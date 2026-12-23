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
import { Gauge, Zap, Wind, Timer, Flame, Shield, Compass } from 'lucide-react';
import { SimulationResult } from '../../types/ballistics';
import { PressureUnit } from '../../types/settings';
import { StabilityResult } from '../../utils/stabilityEngine';
import {
  formatPressure,
  formatVelocity,
  formatEnergy,
  formatLength,
} from '../../utils/formatters';

interface DiagnosticsDeckProps {
  result: SimulationResult;
  mapPressureBar: number;
  isMetric: boolean;
  pressureUnit: PressureUnit;
  recoilEnergyFtLbs?: number;
  recoilVelocityFps?: number;
  stability?: StabilityResult;
  onOpenRecoil?: () => void;
  onOpenTrajectory?: () => void;
}

export const DiagnosticsDeck: React.FC<DiagnosticsDeckProps> = ({
  result,
  mapPressureBar,
  isMetric,
  pressureUnit,
  recoilEnergyFtLbs,
  recoilVelocityFps,
  stability,
  onOpenRecoil,
  onOpenTrajectory,
}) => {
  const statusClass =
    result.pressure_status === 'danger'
      ? 'status-danger'
      : result.pressure_status === 'caution'
        ? 'status-caution'
        : 'status-safe';

  const stabilityTone = !stability
    ? ''
    : stability.classification === 'optimal'
      ? 'status-safe-text'
      : stability.classification === 'over_stabilized'
        ? 'accent-text'
        : stability.classification === 'marginal'
          ? 'status-caution-text'
          : 'status-danger-text';

  const stabilityLabel = !stability
    ? 'Twist solver ready'
    : stability.classification === 'optimal'
      ? 'Optimal stability'
      : stability.classification === 'over_stabilized'
        ? 'Over-stabilized'
        : stability.classification === 'marginal'
          ? 'Marginal stability'
          : 'Unstable (Tumbling)';

  return (
    <div className="diagnostics-grid">
      <div className={`diag-card ${statusClass}`}>
        <div className="diag-header">
          <span className="diag-title">Peak Pressure (Pmax)</span>
          <Gauge size={14} />
        </div>
        <div className="diag-value diag-value-inherit">
          {formatPressure(result.max_pressure_bar, isMetric, pressureUnit)}
        </div>
        <div className="diag-sub">
          {result.pressure_margin_pct}% of MAP ({formatPressure(mapPressureBar, isMetric, pressureUnit)})
        </div>
      </div>

      <div className="diag-card">
        <div className="diag-header">
          <span className="diag-title">Muzzle Velocity (V0)</span>
          <Zap size={14} className="accent-icon" />
        </div>
        <div className="diag-value accent-text">
          {formatVelocity(result.muzzle_velocity_fps, isMetric)}
        </div>
        <div className="diag-sub">
          {isMetric ? `${result.muzzle_velocity_fps} fps` : `${result.muzzle_velocity_mps} m/s`}
        </div>
      </div>

      <div className="diag-card">
        <div className="diag-header">
          <span className="diag-title">Muzzle Energy (E0)</span>
          <Zap size={14} className="muted-icon" />
        </div>
        <div className="diag-value">{formatEnergy(result.muzzle_energy_ft_lbs, isMetric)}</div>
        <div className="diag-sub">
          Efficiency: <strong>{result.ballistic_efficiency_pct}%</strong>
        </div>
      </div>

      <div className="diag-card">
        <div className="diag-header">
          <span className="diag-title">Barrel Time</span>
          <Timer size={14} className="muted-icon" />
        </div>
        <div className="diag-value">{result.barrel_time_ms.toFixed(4)} ms</div>
        <div className="diag-sub">
          Peak: {result.max_pressure_time_ms.toFixed(3)} ms ({formatLength(result.max_pressure_travel_in, 2, isMetric)})
        </div>
      </div>

      <div className="diag-card">
        <div className="diag-header">
          <span className="diag-title">Powder Burned</span>
          <Flame size={14} className="muted-icon" />
        </div>
        <div className={`diag-value ${result.propellant_burnt_pct < 95 ? 'status-caution-text' : ''}`}>
          {result.propellant_burnt_pct}%
        </div>
        <div className="diag-sub">
          {result.propellant_burnt_pct < 95 ? 'Unburned powder flash' : 'Complete combustion'}
        </div>
      </div>

      <div className="diag-card">
        <div className="diag-header">
          <span className="diag-title">Muzzle Pressure</span>
          <Wind size={14} className="muted-icon" />
        </div>
        <div className="diag-value">
          {formatPressure(result.muzzle_pressure_bar, isMetric, pressureUnit)}
        </div>
        <div className="diag-sub">Exit port pressure</div>
      </div>

      <button
        type="button"
        className="diag-card diag-card-btn"
        onClick={onOpenRecoil}
        title="Open Free Recoil Calculator"
      >
        <div className="diag-header">
          <span className="diag-title">Free Recoil</span>
          <Shield size={14} className="muted-icon" />
        </div>
        <div className="diag-value">
          {recoilEnergyFtLbs !== undefined ? formatEnergy(recoilEnergyFtLbs, isMetric) : '--'}
        </div>
        <div className="diag-sub">
          {recoilVelocityFps !== undefined
            ? `Vel: ${formatVelocity(recoilVelocityFps, isMetric)}`
            : 'Recoil engine'}
        </div>
      </button>

      <button
        type="button"
        className="diag-card diag-card-btn"
        onClick={onOpenTrajectory}
        title="Open Downrange Trajectory Table"
      >
        <div className="diag-header">
          <span className="diag-title">Stability (Sg)</span>
          <Compass size={14} className={stabilityTone || 'muted-icon'} />
        </div>
        <div className={`diag-value ${stabilityTone}`}>
          {stability !== undefined ? `Sg ${stability.sg.toFixed(2)}` : '--'}
        </div>
        <div className={`diag-sub ${stabilityTone}`}>{stabilityLabel}</div>
      </button>
    </div>
  );
};
