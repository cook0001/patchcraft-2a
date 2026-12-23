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

export interface CaseWaterInput {
  dryWeightGrains: number;
  waterFilledWeightGrains: number;
  waterTemperatureF?: number;
  nominalCapacityGrainsH2O?: number;
}

export interface CaseWaterResult {
  overflowCapacityGrainsH2O: number;
  overflowCapacityCm3: number;
  netWaterWeightGrains: number;
  deltaFromNominalGrains: number;
  deltaFromNominalPct: number;
  densityCorrectionFactor: number;
}

/**
 * Computes temperature-compensated case water capacity using Kell (1975) water density
 * normalized to the 20C (68F) reference density (0.998203 g/cm^3).
 */
export function calculateFiredCaseWaterCapacity(input: CaseWaterInput): CaseWaterResult {
  const {
    dryWeightGrains,
    waterFilledWeightGrains,
    waterTemperatureF = 68,
    nominalCapacityGrainsH2O = 0,
  } = input;

  const rawWaterWeight = Math.max(0, waterFilledWeightGrains - dryWeightGrains);
  const t = Math.min(95, Math.max(0, (waterTemperatureF - 32) * (5 / 9)));

  const rhoWaterKgM3 =
    (999.83952 +
      16.945176 * t -
      7.9870401e-3 * t * t -
      46.170461e-6 * t * t * t +
      105.56302e-9 * Math.pow(t, 4) -
      280.54253e-12 * Math.pow(t, 5)) /
    (1 + 16.87985e-3 * t);
  const rhoWaterGCm3 = rhoWaterKgM3 / 1000;

  const refDensity = 0.998203;
  const densityFactor = refDensity / Math.max(0.95, rhoWaterGCm3);

  const overflowCapacityGrainsH2O = Number((rawWaterWeight * densityFactor).toFixed(2));
  const overflowCapacityCm3 = Number(((overflowCapacityGrainsH2O * 0.06479891) / refDensity).toFixed(3));

  const deltaGrains =
    nominalCapacityGrainsH2O > 0
      ? Number((overflowCapacityGrainsH2O - nominalCapacityGrainsH2O).toFixed(2))
      : 0;
  const deltaPct =
    nominalCapacityGrainsH2O > 0 ? Number(((deltaGrains / nominalCapacityGrainsH2O) * 100).toFixed(1)) : 0;

  return {
    overflowCapacityGrainsH2O,
    overflowCapacityCm3,
    netWaterWeightGrains: Number(rawWaterWeight.toFixed(2)),
    deltaFromNominalGrains: deltaGrains,
    deltaFromNominalPct: deltaPct,
    densityCorrectionFactor: Number(densityFactor.toFixed(4)),
  };
}
