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

import { PrimerPocketSize } from './primer';

export interface CartridgeSpec {
  id: string;
  name: string;
  standard: 'SAAMI' | 'CIP' | 'Wildcat';
  category?: string;
  max_pressure_bar: number;
  max_pressure_psi: number;
  case_length_in: number;
  coal_in: number;
  bullet_diameter_in: number;
  bore_diameter_in: number;
  groove_diameter_in: number;
  bore_area_sq_in: number;
  overflow_capacity_gr_h2o: number;
  default_barrel_length_in: number;
  rim_diameter_in?: number;
  base_diameter_in?: number;
  default_primer_pocket?: PrimerPocketSize;
  supported_primer_pockets?: PrimerPocketSize[];
  default_primer_id?: string;
  is_custom?: boolean;
}

