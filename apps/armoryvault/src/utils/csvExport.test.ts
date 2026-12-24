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
import { escapeCSV, exportToCSV } from './csvExport';
import type { Firearm } from '../types';

describe('CSV Exporter & Formula Injection Sanitization', () => {
  it('escapes standard text and quotes properly', () => {
    expect(escapeCSV('Colt')).toBe('"Colt"');
    expect(escapeCSV('Python "Custom"')).toBe('"Python ""Custom"""');
    expect(escapeCSV(null)).toBe('""');
    expect(escapeCSV(undefined)).toBe('""');
    expect(escapeCSV(123)).toBe('"123"');
  });

  it('mitigates CSV formula injection (CWE-1236) by prefixing dangerous characters with single quote', () => {
    expect(escapeCSV('=cmd|\' /C calc\'!A0')).toBe('"\'' + '=cmd|\' /C calc\'!A0"');
    expect(escapeCSV('+SUM(1,2)')).toBe('"\'' + '+SUM(1,2)"');
    expect(escapeCSV('-10+20')).toBe('"\'' + '-10+20"');
    expect(escapeCSV('@HYPERLINK("evil.com")')).toBe('"\'' + '@HYPERLINK(""evil.com"")"');
    expect(escapeCSV('\tmalicious')).toBe('"\'' + '\tmalicious"');
  });

  it('exports an array of firearms to RFC-compliant CSV format with header', () => {
    const mockFirearms: Firearm[] = [
      {
        id: 1,
        make: 'Glock',
        model: '19 Gen 5',
        serial_number: 'ABC1234',
        caliber: '9mm',
        barrel_length: '4.02 in',
        action_type: 'Semi-Auto',
        purchase_date: '2023-01-15',
        purchase_price: 549.99,
        condition: 'Excellent',
        is_sold: false,
        created_at: 1000,
        updated_at: 1000,
      } as any,
    ];

    const csv = exportToCSV(mockFirearms);
    expect(csv).toContain('ID,Make,Model,Serial Number,Caliber');
    expect(csv).toContain('1,"Glock","19 Gen 5","ABC1234","9mm"');
  });
});
