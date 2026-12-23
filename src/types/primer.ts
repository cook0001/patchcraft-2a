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

export type PrimerPocketSize =
  | 'small_rifle'
  | 'large_rifle'
  | 'small_pistol'
  | 'large_pistol'
  | 'bmg_50';

export type PrimerCategory =
  | 'standard'
  | 'magnum'
  | 'match_standard'
  | 'match_magnum';

export interface PrimerSpec {
  id: string;
  name: string;
  manufacturer: string;
  pocket_size: PrimerPocketSize;
  category: PrimerCategory;
  is_magnum: boolean;
  brisance_rating: number;
  initial_pressure_bar: number;
  cup_thickness_in: number;
  gas_volume_cm3: number;
  flash_temp_k: number;
  description: string;
}
