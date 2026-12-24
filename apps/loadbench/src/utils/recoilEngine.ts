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

export interface RecoilInput {
  bulletWeightGrains: number;
  powderChargeGrains: number;
  muzzleVelocityFps: number;
  rifleWeightLbs: number;
  muzzleBrakeEfficiencyPct?: number;
}

export interface RecoilResult {
  recoilEnergyFtLbs: number;
  recoilEnergyJoules: number;
  recoilVelocityFps: number;
  recoilVelocityMps: number;
  recoilImpulseLbSec: number;
  recoilImpulseNs: number;
  perceivedCategory: 'Mild / Varmint' | 'Moderate / Standard' | 'Heavy / Magnum' | 'Severe / Dangerous Game';
  effectiveReductionFtLbs: number;
}

/**
 * Momentum-conserving free recoil calculator.
 * A muzzle brake redirects only propellant gas ejecta momentum (not bullet momentum),
 * keeping recoil velocity, impulse, and kinetic energy physically consistent.
 */
export function calculateRecoilDynamics(input: RecoilInput): RecoilResult {
  const {
    bulletWeightGrains,
    powderChargeGrains,
    muzzleVelocityFps,
    rifleWeightLbs,
    muzzleBrakeEfficiencyPct = 0,
  } = input;

  const rifleMass = Math.max(1.0, Number.isFinite(rifleWeightLbs) ? rifleWeightLbs : 9.0);
  const bulletGr = Math.max(1, Number.isFinite(bulletWeightGrains) ? bulletWeightGrains : 140);
  const chargeGr = Math.max(0, Number.isFinite(powderChargeGrains) ? powderChargeGrains : 0);
  const mv = Math.max(0, Number.isFinite(muzzleVelocityFps) ? muzzleVelocityFps : 0);
  const brakeEff = Math.max(0, Math.min(0.85, (muzzleBrakeEfficiencyPct || 0) / 100));

  let vGas = 4700;
  if (mv < 1800) {
    vGas = Math.max(1200, mv * 1.5);
  } else if (mv < 2500) {
    vGas = 4000;
  }

  const bulletMomentumGrFps = bulletGr * mv;
  const gasMomentumGrFps = chargeGr * vGas;

  const bareMomentumGrFps = bulletMomentumGrFps + gasMomentumGrFps;
  const netMomentumGrFps = bulletMomentumGrFps + gasMomentumGrFps * (1 - brakeEff);

  const bareVelocityFps = bareMomentumGrFps / (rifleMass * 7000);
  const netVelocityFps = netMomentumGrFps / (rifleMass * 7000);

  const rawRecoilEnergyFtLbs = (rifleMass * bareVelocityFps * bareVelocityFps) / (2 * 32.17405);
  const netRecoilEnergyFtLbs = (rifleMass * netVelocityFps * netVelocityFps) / (2 * 32.17405);
  const reductionFtLbs = Math.max(0, rawRecoilEnergyFtLbs - netRecoilEnergyFtLbs);

  const netImpulseLbSec = netMomentumGrFps / (7000 * 32.17405);
  const recoilEnergyJoules = netRecoilEnergyFtLbs * 1.3558179483;
  const recoilVelocityMps = netVelocityFps * 0.3048;
  const recoilImpulseNs = netImpulseLbSec * 4.4482216;

  let perceivedCategory: RecoilResult['perceivedCategory'] = 'Moderate / Standard';
  if (netRecoilEnergyFtLbs < 10) {
    perceivedCategory = 'Mild / Varmint';
  } else if (netRecoilEnergyFtLbs < 25) {
    perceivedCategory = 'Moderate / Standard';
  } else if (netRecoilEnergyFtLbs < 45) {
    perceivedCategory = 'Heavy / Magnum';
  } else {
    perceivedCategory = 'Severe / Dangerous Game';
  }

  return {
    recoilEnergyFtLbs: Number(netRecoilEnergyFtLbs.toFixed(1)),
    recoilEnergyJoules: Number(recoilEnergyJoules.toFixed(1)),
    recoilVelocityFps: Number(netVelocityFps.toFixed(1)),
    recoilVelocityMps: Number(recoilVelocityMps.toFixed(2)),
    recoilImpulseLbSec: Number(netImpulseLbSec.toFixed(2)),
    recoilImpulseNs: Number(recoilImpulseNs.toFixed(2)),
    perceivedCategory,
    effectiveReductionFtLbs: Number(reductionFtLbs.toFixed(1)),
  };
}
