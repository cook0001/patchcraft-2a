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

export type GrainGeometry = 'tubular' | 'progressive_7perf' | 'spherical' | 'flake';
export type ChemicalBase = 'single_base' | 'double_base' | 'triple_base';

export interface ManufacturerReferenceLoad {
  cartridge_name: string;
  bullet_name: string;
  bullet_weight_grains: number;
  barrel_length_in: number;
  charge_grains: number;
  muzzle_velocity_fps: number;
  max_pressure_psi: number;
  coal_in?: number;
  source: string; // e.g. "Hodgdon Reloading Center", "Vihtavuori Load Data 2024", "Alliant Powder Guide"
}

export interface PropellantSpec {
  id: string;
  name: string;
  manufacturer: string;
  burn_rate_ba: number;           // 1 / (bar * s)
  heat_of_explosion_j_g: number;  // J / g (Qex)
  force_constant_j_g: number;     // J / g (f)
  ratio_specific_heats: number;   // γ (typically 1.22 - 1.25)
  co_volume_cm3_g: number;        // η (typically 0.85 - 1.05 cm³/g)
  solid_density_g_cm3: number;    // ρs (typically 1.55 - 1.62 g/cm³)
  bulk_density_g_cm3: number;     // ρbulk (typically 0.85 - 1.00 g/cm³)
  grain_geometry: GrainGeometry;
  progressivity_z0: number;       // initial form factor
  progressivity_z1: number;       // progressive limit
  pressure_exponent_alpha: number;// α in Vieille's law (typically 1.0)
  burn_chart_ranking?: number;    // relative burn speed ranking
  is_custom?: boolean;

  // Real-world manufacturer empirical data
  vmd_cc_gr?: number;             // Volumetric Measured Density (cc / grain) from manufacturer thrower chart
  chemical_base?: ChemicalBase;   // Single-base (NC) vs Double-base (NC + Nitroglycerin)
  ng_content_pct?: number;        // Nitroglycerin % from manufacturer Safety Data Sheet (SDS)
  reference_loads?: ManufacturerReferenceLoad[]; // Factory pressure-barrel lab points
}
