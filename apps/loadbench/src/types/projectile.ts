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

export type ProjectileBaseType = 'boat_tail' | 'flat_base' | 'round_nose';

export interface ProjectileSpec {
  id: string;
  name: string;
  manufacturer: string;
  caliber_in: number;
  weight_grains: number;
  length_in: number;
  base_type: ProjectileBaseType;
  boat_tail_length_in?: number;
  shank_length_in?: number;
  default_seating_depth_in: number;
  shot_start_pressure_bar: number; // P0, typically 250 bar (3625 psi) for standard jacketed
  bc_g1?: number;
  bc_g7?: number;
  caliber_designation?: string;
  category?: string;
  notes?: string;
  is_custom?: boolean;
}
