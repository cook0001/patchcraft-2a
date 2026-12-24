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
/**
 * Unified currency formatting & numeric parsing helpers.
 * Prevents string concatenation bugs when adding or displaying valuations across the application.
 */

/**
 * Safely parses any value (string with symbols, raw number, null, undefined)
 * into a valid finite number.
 */
export function parseCurrency(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : 0;
  }
  if (typeof val === 'string') {
    if (!val.trim()) return 0;
    // Strip leading '$', commas, whitespace
    const cleaned = val.replace(/[^0-9.-]/g, '');
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
}

/**
 * Safely parses any value into a finite number or null if empty/invalid.
 */
export function parseCurrencyOrNull(val: any): number | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : null;
  }
  if (typeof val === 'string') {
    if (!val.trim()) return null;
    const cleaned = val.replace(/[^0-9.-]/g, '');
    if (!/[0-9]/.test(cleaned)) return null;
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : null;
  }
  return null;
}

export interface FormatCurrencyOptions {
  hideZero?: boolean;
  zeroLabel?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}

/**
 * Formats any value as a standard US dollar currency string (e.g. "$1,200.00").
 * Guarantees no raw string concatenation (e.g. "$037522500") can ever leak into the UI.
 */
export function formatCurrency(val: any, options?: FormatCurrencyOptions): string {
  if (val === null || val === undefined || val === '') {
    if (options?.zeroLabel) return options.zeroLabel;
    if (options?.hideZero) return '-';
    return '$0.00';
  }

  const num = parseCurrency(val);
  if (num === 0 && options?.hideZero) {
    return options?.zeroLabel || '-';
  }

  return num.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: options?.minimumFractionDigits ?? 2,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
  });
}
