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
// The Original Code is Wildcat Studio.
// The Initial Developer of the Original Code is Daniel Cook (cook0001).
// Commercial dual-licensing is available at https://patchcraft.dev/licensing/.

export {
  CALIBER_BORE_TABLE,
  CARTRIDGE_STANDARDS,
  lookupCaliberBoreStandard,
  getCartridgeStandardRef,
  resolveBoreAndGroove,
  computeRifledBoreArea,
  type CaliberBoreStandard,
  type CartridgeStandardRef,
} from './standards';

export {
  resolveBulletProfile,
  getBulletRadiusAt,
  computeBulletDisplacementCuIn,
  getOgiveDistanceFromBaseAtDia,
  effectiveSeatingDepth,
  estimateBulletBC,
} from './bullet';

export {
  CU_IN_TO_CM3,
  CM3_TO_GRAINS_H2O,
  CU_IN_TO_GRAINS_H2O,
  BRASS_DENSITY_G_CM3,
  GRAINS_PER_GRAM,
  BRASS_GRAINS_PER_CU_IN,
  isStraightWall,
  effectiveShoulderLength,
  getBeltEndZ,
  getExtractorBevelStartZ,
  getOuterRadiusAt,
  getCaseOuterSampleZ,
  getChamberBodyRadiusAt,
  getInnerRadiusAt,
  calculateBrassCaseWeight,
  calculateVolumetrics,
} from './caseGeometry';

export {
  resolveChamberSpec,
  getChamberRadiusAt,
  calculateDatumHeadspace,
  calculateHeadspaceGauges,
  calculateCIPDeltaL,
  analyzeChamberCollision,
  analyzeSetback,
  analyzeCaseForming,
} from './chamber';

export { calculateMillerStability } from './stability';

export {
  exportQuickloadVol,
  exportQuickloadBul,
  exportGrtLoadXml,
  parseGrtLoadXml,
  exportUniversalQDF,
  exportWildcatSpec,
  parseWildcatSpec,
  exportLoadBenchRecipe,
  exportRangeStudioBallistics,
  generateDxf,
} from './interchange';
