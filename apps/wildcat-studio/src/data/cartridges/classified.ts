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

export const CLASSIFIED_CARTRIDGES: Record<string, CartridgeSpec> = {
  "little_boy_ordnance": {
      "id": "little_boy_ordnance",
      "name": "Little Boy (Mk I Gun-Type)",
      "category": "Classified",
      "standard": "Wildcat",
      "units": "imperial",
      "rim_type": "rimmed",
      "rim_diameter": 3.2,
      "rim_thickness": 0.18,
      "extractor_diameter": 2.8,
      "extractor_width": 0,
      "extractor_angle": 45,
      "base_diameter": 2.8,
      "shoulder_start_diameter": 2.6,
      "body_length": 9.5,
      "shoulder_length": 0.8,
      "shoulder_angle": 20,
      "neck_diameter_base": 2.4,
      "neck_diameter_mouth": 2.4,
      "case_length": 12,
      "web_thickness": 0.5,
      "base_wall_thickness": 0.08,
      "neck_wall_thickness": 0.04,
      "primer_pocket_dia": 0.35,
      "primer_pocket_depth": 0.2,
      "flash_hole_dia": 0.12,
      "bullet_diameter": 2.4,
      "bullet_length": 7,
      "bullet_weight_grains": 75000,
      "coal": 17.5,
      "seating_depth": 2.5,
      "max_pressure_bar": 14000
  },
};
