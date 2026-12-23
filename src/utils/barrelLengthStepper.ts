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

import { CartridgeSpec } from '../types/cartridge';
import { ProjectileSpec } from '../types/projectile';
import { PropellantSpec } from '../types/propellant';
import { PrimerSpec } from '../types/primer';
import { SolverOptions } from '../types/settings';
import { simulateInteriorBallistics } from './ballisticsEngine';

export interface BarrelLengthStep {
  lengthInches: number;
  muzzleVelocityFps: number;
  velocityDeltaFps: number;
  velocityPerInchFps: number;
  maxPressureBar: number;
  muzzlePressureBar: number;
  propellantBurntPct: number;
  ballisticEfficiencyPct: number;
  isBaseline: boolean;
}

export function generateBarrelLengthSteps(
  cartridge: CartridgeSpec,
  projectile: ProjectileSpec,
  propellant: PropellantSpec,
  chargeGrains: number,
  baselineBarrelLengthInches: number,
  seatingDepthInches: number,
  primer?: PrimerSpec,
  powderTemperatureF: number = 70,
  isTouchingLands: boolean = false,
  baOffsetPct: number = 0,
  solverOptions?: SolverOptions
): BarrelLengthStep[] {
  const isHandgun =
    cartridge.category?.toLowerCase().includes('handgun') ||
    cartridge.category?.toLowerCase().includes('pistol') ||
    cartridge.case_length_in < 1.2;

  const minLen = isHandgun ? 3.0 : 16.0;
  const maxLen = isHandgun ? 8.0 : 30.0;
  const step = isHandgun ? 0.5 : 2.0;

  const lengths: number[] = [];
  for (let l = minLen; l <= maxLen; l += step) {
    lengths.push(Number(l.toFixed(1)));
  }

  const roundedBaseline = Number(baselineBarrelLengthInches.toFixed(1));
  if (!lengths.includes(roundedBaseline)) {
    lengths.push(roundedBaseline);
    lengths.sort((a, b) => a - b);
  }

  const baselineSim = simulateInteriorBallistics({
    cartridge,
    projectile,
    propellant,
    chargeGrains,
    barrelLengthInches: baselineBarrelLengthInches,
    seatingDepthInches,
    shotStartPressureBar: projectile.shot_start_pressure_bar,
    primer,
    powderTemperatureF,
    isTouchingLands,
    baOffsetPct,
    solverOptions,
  });

  const baselineVelocity = baselineSim.muzzle_velocity_fps;
  const results: BarrelLengthStep[] = [];

  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i];
    const isBase = Math.abs(len - baselineBarrelLengthInches) < 0.1;

    const sim = isBase
      ? baselineSim
      : simulateInteriorBallistics({
          cartridge,
          projectile,
          propellant,
          chargeGrains,
          barrelLengthInches: len,
          seatingDepthInches,
          shotStartPressureBar: projectile.shot_start_pressure_bar,
          primer,
          powderTemperatureF,
          isTouchingLands,
          baOffsetPct,
          solverOptions,
        });

    let dVdL = 0;
    if (i > 0) {
      const prevStep = results[i - 1];
      const deltaL = len - prevStep.lengthInches;
      if (deltaL > 0) {
        dVdL = Number(((sim.muzzle_velocity_fps - prevStep.muzzleVelocityFps) / deltaL).toFixed(1));
      }
    }

    results.push({
      lengthInches: len,
      muzzleVelocityFps: Math.round(sim.muzzle_velocity_fps),
      velocityDeltaFps: Math.round(sim.muzzle_velocity_fps - baselineVelocity),
      velocityPerInchFps: dVdL,
      maxPressureBar: Math.round(sim.max_pressure_bar),
      muzzlePressureBar: Math.round(sim.muzzle_pressure_bar),
      propellantBurntPct: Number(sim.propellant_burnt_pct.toFixed(1)),
      ballisticEfficiencyPct: Number(sim.ballistic_efficiency_pct.toFixed(1)),
      isBaseline: isBase,
    });
  }

  if (results.length > 1) {
    results[0].velocityPerInchFps = results[1].velocityPerInchFps;
  }

  return results;
}
