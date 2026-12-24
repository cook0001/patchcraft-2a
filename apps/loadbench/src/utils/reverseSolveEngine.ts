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
import { PropellantSpec, ManufacturerReferenceLoad } from '../types/propellant';
import { PrimerSpec } from '../types/primer';
import { SolverOptions } from '../types/settings';
import { simulateInteriorBallistics } from './ballisticsEngine';
import { SimulationResult } from '../types/ballistics';

export interface CalibrationTarget {
  targetVelocityFps: number;
  targetPressurePsi?: number;
  chargeGrains: number;
  barrelLengthInches: number;
  seatingDepthInches: number;
  primer?: PrimerSpec;
  powderTemperatureF?: number;
  isTouchingLands?: boolean;
  solverOptions?: SolverOptions;
}

export interface CalibrationResult {
  originalBa: number;
  calibratedBa: number;
  baOffsetPct: number;
  simulatedVelocityFps: number;
  simulatedPressurePsi: number;
  velocityDeltaFps: number;
  pressureDeltaPsi?: number;
  iterations: number;
  simulationResult: SimulationResult;
}

export function reverseSolveBaFromTarget(
  cartridge: CartridgeSpec,
  projectile: ProjectileSpec,
  propellant: PropellantSpec,
  target: CalibrationTarget
): CalibrationResult {
  const {
    targetVelocityFps,
    chargeGrains,
    barrelLengthInches,
    seatingDepthInches,
    primer,
    powderTemperatureF,
    isTouchingLands,
    solverOptions,
  } = target;

  let lowOffset = -35.0;
  let highOffset = 35.0;
  let bestOffset = 0.0;
  let iterations = 0;
  const maxIterations = 14;
  const toleranceFps = 1.0;

  let finalResult: SimulationResult = simulateInteriorBallistics({
    cartridge,
    projectile,
    propellant,
    chargeGrains,
    barrelLengthInches,
    seatingDepthInches,
    shotStartPressureBar: projectile.shot_start_pressure_bar,
    baOffsetPct: 0,
    primer,
    powderTemperatureF,
    isTouchingLands,
    solverOptions,
  });

  while (iterations < maxIterations) {
    iterations++;
    const midOffset = (lowOffset + highOffset) / 2;

    const currentResult = simulateInteriorBallistics({
      cartridge,
      projectile,
      propellant,
      chargeGrains,
      barrelLengthInches,
      seatingDepthInches,
      shotStartPressureBar: projectile.shot_start_pressure_bar,
      baOffsetPct: midOffset,
      primer,
      powderTemperatureF,
      isTouchingLands,
      solverOptions,
    });

    const diff = currentResult.muzzle_velocity_fps - targetVelocityFps;

    if (Math.abs(diff) < toleranceFps) {
      bestOffset = midOffset;
      finalResult = currentResult;
      break;
    }

    if (diff < 0) {
      lowOffset = midOffset;
    } else {
      highOffset = midOffset;
    }

    bestOffset = midOffset;
    finalResult = currentResult;
  }

  const calibratedBa = Number((propellant.burn_rate_ba * (1 + bestOffset / 100)).toFixed(4));
  const simPressurePsi = Math.round(finalResult.max_pressure_bar * 14.503773773);
  const velocityDelta = Math.round(finalResult.muzzle_velocity_fps - targetVelocityFps);
  const pressureDelta = target.targetPressurePsi ? Math.round(simPressurePsi - target.targetPressurePsi) : undefined;

  return {
    originalBa: propellant.burn_rate_ba,
    calibratedBa,
    baOffsetPct: Number(bestOffset.toFixed(2)),
    simulatedVelocityFps: Math.round(finalResult.muzzle_velocity_fps),
    simulatedPressurePsi: simPressurePsi,
    velocityDeltaFps: velocityDelta,
    pressureDeltaPsi: pressureDelta,
    iterations,
    simulationResult: finalResult,
  };
}

export function matchManufacturerReferenceLoads(
  propellant: PropellantSpec,
  activeCartridge: CartridgeSpec
): ManufacturerReferenceLoad[] {
  if (!propellant.reference_loads || propellant.reference_loads.length === 0) {
    return [];
  }

  return propellant.reference_loads.filter((ref) => {
    return (
      ref.cartridge_name.toLowerCase().includes(activeCartridge.name.toLowerCase()) ||
      activeCartridge.name.toLowerCase().includes(ref.cartridge_name.toLowerCase())
    );
  });
}
