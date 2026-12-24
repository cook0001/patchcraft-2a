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
// The Original Code is ArmoryVault.
// The Initial Developer of the Original Code is Daniel Cook (cook0001).
// Commercial dual-licensing is available at https://patchcraft.dev/licensing/.

import { describe, expect, it } from 'vitest';
import {
  calcCostPerGrain,
  calcTheoreticalYield,
  formatPowderMultiUnit,
  toGrains,
  toOunces,
  toPounds,
} from './powderUnits';

describe('Powder Units Helper & Conversions', () => {
  it('converts 1 pound correctly to 7000 grains and 16 ounces', () => {
    expect(toGrains(1, 'lbs')).toBe(7000);
    expect(toOunces(1, 'lbs')).toBe(16);
    expect(toPounds(1, 'lbs')).toBe(1);
  });

  it('converts 8 ounces correctly to 0.5 pounds and 3500 grains', () => {
    expect(toGrains(8, 'oz')).toBe(3500);
    expect(toPounds(8, 'oz')).toBe(0.5);
    expect(toOunces(8, 'oz')).toBe(8);
  });

  it('converts 3500 grains correctly to 0.5 pounds and 8 ounces', () => {
    expect(toGrains(3500, 'grains')).toBe(3500);
    expect(toPounds(3500, 'grains')).toBe(0.5);
    expect(toOunces(3500, 'grains')).toBe(8);
  });

  it('formats multi-unit compound strings accurately', () => {
    const res = formatPowderMultiUnit(1.5, 'lbs');
    expect(res.grains).toBe(10500);
    expect(res.oz).toBe(24);
    expect(res.compound).toContain('1 lb 8 oz');
    expect(res.compound).toContain('10,500 gr');
  });

  it('calculates cost per grain correctly', () => {
    // 1 lb ($42.00) => $42.00 / 7000 grains = $0.006 per grain
    const costPerGr = calcCostPerGrain(42.0, 1, 'lbs');
    expect(costPerGr).toBeCloseTo(0.006, 4);
  });

  it('calculates theoretical yield for common handloading calibers', () => {
    // 1 lb (7000 grains) with 41.5 gr (.308 Win charge) = ~168 rounds
    const yield308 = calcTheoreticalYield(1, 'lbs', 41.5);
    expect(yield308).toBe(168);

    // 1 lb (7000 grains) with 4.5 gr (9mm Luger charge) = ~1555 rounds
    const yield9mm = calcTheoreticalYield(1, 'lbs', 4.5);
    expect(yield9mm).toBe(1555);
  });

  it('carries remOz >= 16 into whole pounds in compound format', () => {
    const nearTwoLbs = formatPowderMultiUnit(13999, 'grains');
    expect(nearTwoLbs.compound).not.toContain('16 oz');
    expect(nearTwoLbs.compound).toContain('2 lbs');
  });
});
