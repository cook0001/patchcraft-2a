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

import { describe, it, expect } from 'vitest';
import { calculateDownrangeTrajectory } from '../trajectoryEngine';
import { calculateOBTNodes, calculateOBTTimeMs, findNearestOBTNode } from '../obtEngine';
import { calculateRecoilDynamics } from '../recoilEngine';
import { calculateGyroscopicStability } from '../stabilityEngine';
import { calculateCBTO } from '../cbtoEngine';
import { calculateFiredCaseWaterCapacity } from '../caseCapacityEngine';

describe('trajectoryEngine (BRL G1 and G7)', () => {
  it('agrees closely between G1 and G7 for a 140gr 6.5mm ELD-M at 2700 fps and converges 100yd zero', () => {
    const g1 = calculateDownrangeTrajectory({
      muzzleVelocityFps: 2700,
      bc: 0.646,
      dragModel: 'G1',
      bulletWeightGrains: 140,
      zeroRangeYards: 100,
      maxRangeYards: 1000,
      windSpeedMph: 10,
    });
    const g7 = calculateDownrangeTrajectory({
      muzzleVelocityFps: 2700,
      bc: 0.333,
      dragModel: 'G7',
      bulletWeightGrains: 140,
      zeroRangeYards: 100,
      maxRangeYards: 1000,
      windSpeedMph: 10,
    });

    const g1At100 = g1.steps.find((s) => s.rangeYards === 100)!;
    const g7At100 = g7.steps.find((s) => s.rangeYards === 100)!;
    expect(Math.abs(g1At100.dropInches)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(g7At100.dropInches)).toBeLessThanOrEqual(0.1);

    const g1At1000 = g1.steps.find((s) => s.rangeYards === 1000)!;
    const g7At1000 = g7.steps.find((s) => s.rangeYards === 1000)!;

    // Realistic 140gr ELD-M @ 2700 fps remains supersonic past 1000 yd with ~31-35 MOA drop
    expect(g1At1000.velocityFps).toBeGreaterThan(1250);
    expect(g1At1000.velocityFps).toBeLessThan(1600);
    expect(g7At1000.velocityFps).toBeGreaterThan(1250);
    expect(g7At1000.velocityFps).toBeLessThan(1600);

    expect(g1At1000.dropInches).toBeLessThan(-280);
    expect(g1At1000.dropInches).toBeGreaterThan(-400);
    expect(g7At1000.dropInches).toBeLessThan(-280);
    expect(g7At1000.dropInches).toBeGreaterThan(-400);
    expect(Math.abs(g1At1000.dropInches - g7At1000.dropInches)).toBeLessThan(45);
  });

  it('responds to ambient air density and guards against non-positive stepYards', () => {
    const seaLevel = calculateDownrangeTrajectory({
      muzzleVelocityFps: 2700,
      bc: 0.333,
      dragModel: 'G7',
      bulletWeightGrains: 140,
      ambientTempF: 59,
      ambientPressureInHg: 29.92,
    });
    const highAltHot = calculateDownrangeTrajectory({
      muzzleVelocityFps: 2700,
      bc: 0.333,
      dragModel: 'G7',
      bulletWeightGrains: 140,
      ambientTempF: 95,
      ambientPressureInHg: 24.5,
    });
    const vSea = seaLevel.steps.find((s) => s.rangeYards === 1000)!.velocityFps;
    const vAlt = highAltHot.steps.find((s) => s.rangeYards === 1000)!.velocityFps;
    expect(vAlt).toBeGreaterThan(vSea + 100);

    const safeStep = calculateDownrangeTrajectory({
      muzzleVelocityFps: 2700,
      bc: 0.5,
      bulletWeightGrains: 140,
      stepYards: 0,
      maxRangeYards: 300,
    });
    expect(safeStep.steps.length).toBeGreaterThan(2);
  });
});

describe('obtEngine (Chris Long published odd/even model)', () => {
  it('matches Chris Long 24-inch barrel node times ascending from Node 1 to Node 7', () => {
    const expected24 = [0.816, 0.8948, 1.0221, 1.1016, 1.2282, 1.3084, 1.4343];
    const nodes = calculateOBTNodes(24, 1.2282);
    expect(nodes).toHaveLength(7);
    for (let i = 0; i < 7; i++) {
      expect(nodes[i].target_time_ms).toBeCloseTo(expected24[i], 3);
      if (i > 0) {
        expect(nodes[i].target_time_ms).toBeGreaterThan(nodes[i - 1].target_time_ms);
      }
    }
    expect(calculateOBTTimeMs(26, 5)).toBeGreaterThan(calculateOBTTimeMs(24, 5));
    expect(findNearestOBTNode(nodes)?.node_number).toBe(5);
    expect(findNearestOBTNode([])).toBeNull();
  });
});

describe('recoilEngine, stabilityEngine, cbtoEngine, and caseCapacityEngine', () => {
  it('conserves bullet momentum and attenuates velocity, impulse, and energy consistently with a brake', () => {
    const bare = calculateRecoilDynamics({
      bulletWeightGrains: 140,
      powderChargeGrains: 41.5,
      muzzleVelocityFps: 2710,
      rifleWeightLbs: 9.5,
      muzzleBrakeEfficiencyPct: 0,
    });
    const braked = calculateRecoilDynamics({
      bulletWeightGrains: 140,
      powderChargeGrains: 41.5,
      muzzleVelocityFps: 2710,
      rifleWeightLbs: 9.5,
      muzzleBrakeEfficiencyPct: 50,
    });

    expect(braked.recoilEnergyFtLbs).toBeLessThan(bare.recoilEnergyFtLbs);
    expect(braked.recoilVelocityFps).toBeLessThan(bare.recoilVelocityFps);
    expect(braked.recoilImpulseLbSec).toBeLessThan(bare.recoilImpulseLbSec);
    // Pure bullet momentum floor prevents physically impossible zero recoil
    const bulletOnlyVel = (140 * 2710) / (9.5 * 7000);
    expect(braked.recoilVelocityFps).toBeGreaterThan(bulletOnlyVel);
  });

  it('computes exact Don Miller stability without double-penalizing monolithics and raises optimal Sg threshold to 1.5 for copper', () => {
    // Classic reference: .308 175gr SMK (L=1.24") in 1:10" at 2600 fps -> Miller Sg = 2.40
    const smk175 = calculateGyroscopicStability({
      bulletWeightGrains: 175,
      bulletLengthInches: 1.24,
      bulletDiameterInches: 0.308,
      barrelTwistInches: 10,
      muzzleVelocityFps: 2600,
    });
    expect(smk175.sg).toBeCloseTo(2.4, 1);
    expect(smk175.classification).toBe('over_stabilized');

    // Longer monolithic bullet of equal weight has lower Sg through length l and stricter 1.5 optimal threshold
    const lead140 = calculateGyroscopicStability({
      bulletWeightGrains: 140,
      bulletLengthInches: 1.38,
      bulletDiameterInches: 0.264,
      barrelTwistInches: 8,
      muzzleVelocityFps: 2700,
      isMonolithic: false,
    });
    const monoSameDims = calculateGyroscopicStability({
      bulletWeightGrains: 140,
      bulletLengthInches: 1.38,
      bulletDiameterInches: 0.264,
      barrelTwistInches: 8,
      muzzleVelocityFps: 2700,
      isMonolithic: true,
    });
    expect(monoSameDims.sg).toBe(lead140.sg);
    expect(monoSameDims.minTwistInches).toBeLessThan(lead140.minTwistInches);
  });

  it('updates bullet jump when seating depth changes relative to default seating depth', () => {
    const shallow = calculateCBTO({
      caseLengthInches: 1.92,
      bulletLengthInches: 1.38,
      bulletDiameterInches: 0.264,
      seatingDepthInches: 0.34,
      defaultSeatingDepthInches: 0.36,
    });
    const deep = calculateCBTO({
      caseLengthInches: 1.92,
      bulletLengthInches: 1.38,
      bulletDiameterInches: 0.264,
      seatingDepthInches: 0.38,
      defaultSeatingDepthInches: 0.36,
    });
    expect(deep.jumpToLandsInches).toBeGreaterThan(shallow.jumpToLandsInches);
  });

  it('computes Kell water density normalization accurately at 68F (20C)', () => {
    const res = calculateFiredCaseWaterCapacity({
      dryWeightGrains: 165,
      waterFilledWeightGrains: 217.5,
      waterTemperatureF: 68,
      nominalCapacityGrainsH2O: 52.5,
    });
    expect(res.densityCorrectionFactor).toBeCloseTo(1.0, 3);
    expect(res.overflowCapacityGrainsH2O).toBeCloseTo(52.5, 1);
  });
});
