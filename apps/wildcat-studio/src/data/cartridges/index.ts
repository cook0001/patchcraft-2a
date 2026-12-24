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

import { CartridgeSpec } from '../../types/cartridge';
import { MILITARY_CARTRIDGES } from './military';
import { PRECISION_MATCH_CARTRIDGES } from './precisionMatch';
import { TACTICAL_AR_CARTRIDGES } from './tacticalAr';
import { HUNTING_CARTRIDGES } from './hunting';
import { MAGNUMS_ELR_CARTRIDGES } from './magnumsElr';
import { DANGEROUS_GAME_CARTRIDGES } from './dangerousGame';
import { STRAIGHT_WALL_LEVER_CARTRIDGES } from './straightWallLever';
import { HANDGUN_PISTOL_CARTRIDGES } from './handgunPistol';
import { WILDCATS_ACKLEY_CARTRIDGES } from './wildcatsAckley';
import { RIMFIRE_CARTRIDGES } from './rimfire';
import { CLASSIFIED_CARTRIDGES } from './classified';

export const CARTRIDGE_PRESETS: Record<string, CartridgeSpec> = {
  ...MILITARY_CARTRIDGES,
  ...PRECISION_MATCH_CARTRIDGES,
  ...TACTICAL_AR_CARTRIDGES,
  ...HUNTING_CARTRIDGES,
  ...MAGNUMS_ELR_CARTRIDGES,
  ...DANGEROUS_GAME_CARTRIDGES,
  ...STRAIGHT_WALL_LEVER_CARTRIDGES,
  ...HANDGUN_PISTOL_CARTRIDGES,
  ...WILDCATS_ACKLEY_CARTRIDGES,
  ...RIMFIRE_CARTRIDGES,
  ...CLASSIFIED_CARTRIDGES,
};

export const DEFAULT_CARTRIDGE_ID = '308_win';
