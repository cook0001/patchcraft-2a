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

import { Firearm } from '../types';

/**
 * Escapes a CSV field per RFC 4180 and protects against CSV/formula injection (CWE-1236).
 * Wraps in quotes, doubles any internal quotes, and prefixes dangerous formula
 * operators (=, +, -, @, \t, \r) with a single-quote escape.
 */
export const escapeCSV = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  return '"' + str.replace(/"/g, '""') + '"';
};

export const exportToCSV = (firearms: Firearm[]): string => {
  if (!firearms || firearms.length === 0) return '';

  const headers = [
    'ID', 'Make', 'Model', 'Serial Number', 'Caliber', 
    'Barrel Length', 'Action Type', 'Purchase Date', 
    'Purchase Price', 'Condition', 'Status', 
    'Sold To', 'Sale Date', 'Sale Price'
  ];

  const rows = firearms.map(f => [
    f.id,
    escapeCSV(f.make),
    escapeCSV(f.model),
    escapeCSV(f.serial_number),
    escapeCSV(f.caliber),
    escapeCSV(f.barrel_length),
    escapeCSV(f.action_type),
    escapeCSV(f.purchase_date),
    f.purchase_price ?? '',
    escapeCSV(f.condition),
    f.is_sold ? 'Sold' : 'Available',
    escapeCSV(f.sold_to_name),
    escapeCSV(f.sold_date),
    f.sold_price ?? ''
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n');

  return csvContent;
};
