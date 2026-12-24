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

import { PressureUnit, TemperatureUnit } from '../types/settings';

export const PSI_PER_BAR = 14.503773773;
export const MPA_PER_BAR = 0.1;
export const GRAINS_PER_GRAM = 15.4323584;
export const MM_PER_INCH = 25.4;
export const FPS_PER_MPS = 3.2808399;
export const JOULES_PER_FT_LB = 1.3558179483;

export function barToPsi(bar: number): number {
  return bar * PSI_PER_BAR;
}

export function psiToBar(psi: number): number {
  return psi / PSI_PER_BAR;
}

export function barToMpa(bar: number): number {
  return bar * MPA_PER_BAR;
}

export function mpaToBar(mpa: number): number {
  return mpa / MPA_PER_BAR;
}

export function grainsToGrams(grains: number): number {
  return grains / GRAINS_PER_GRAM;
}

export function gramsToGrains(grams: number): number {
  return grams * GRAINS_PER_GRAM;
}

export function inchesToMm(inches: number): number {
  return inches * MM_PER_INCH;
}

export function mmToInches(mm: number): number {
  return mm / MM_PER_INCH;
}

export function mpsToFps(mps: number): number {
  return mps * FPS_PER_MPS;
}

export function fpsToMps(fps: number): number {
  return fps / FPS_PER_MPS;
}

export function ftLbsToJoules(ftLbs: number): number {
  return ftLbs * JOULES_PER_FT_LB;
}

export function joulesToFtLbs(joules: number): number {
  return joules / JOULES_PER_FT_LB;
}

export function fahrenheitToCelsius(tempF: number): number {
  return (tempF - 32) * (5 / 9);
}

export function celsiusToFahrenheit(tempC: number): number {
  return tempC * (9 / 5) + 32;
}

export function resolvePressureUnit(isMetric = false, pressureUnit?: PressureUnit): PressureUnit {
  if (pressureUnit) return pressureUnit;
  return isMetric ? 'bar' : 'psi';
}

export function barToDisplayPressure(bar: number, isMetric = false, pressureUnit?: PressureUnit): number {
  const unit = resolvePressureUnit(isMetric, pressureUnit);
  if (unit === 'mpa') return Number(barToMpa(bar).toFixed(1));
  if (unit === 'bar') return Math.round(bar);
  return Math.round(barToPsi(bar));
}

export function displayPressureToBar(val: number, isMetric = false, pressureUnit?: PressureUnit): number {
  const unit = resolvePressureUnit(isMetric, pressureUnit);
  if (unit === 'mpa') return mpaToBar(val);
  if (unit === 'bar') return val;
  return psiToBar(val);
}

export function pressureUnitLabel(isMetric = false, pressureUnit?: PressureUnit): string {
  const unit = resolvePressureUnit(isMetric, pressureUnit);
  if (unit === 'mpa') return 'MPa';
  if (unit === 'bar') return 'bar';
  return 'psi';
}

export function formatPressure(bar: number, isMetric = false, pressureUnit?: PressureUnit): string {
  if (!Number.isFinite(bar)) return '--';
  const unit = resolvePressureUnit(isMetric, pressureUnit);
  if (unit === 'mpa') {
    return `${barToMpa(bar).toFixed(1)} MPa`;
  }
  if (unit === 'bar') {
    return `${Math.round(bar).toLocaleString()} bar`;
  }
  return `${Math.round(barToPsi(bar)).toLocaleString()} psi`;
}

export function formatVelocity(fps: number, isMetric = false): string {
  if (!Number.isFinite(fps)) return '--';
  if (isMetric) {
    return `${Math.round(fpsToMps(fps)).toLocaleString()} m/s`;
  }
  return `${Math.round(fps).toLocaleString()} fps`;
}

export function formatEnergy(ftLbs: number, isMetric = false): string {
  if (!Number.isFinite(ftLbs)) return '--';
  if (isMetric) {
    return `${Math.round(ftLbsToJoules(ftLbs)).toLocaleString()} J`;
  }
  return `${Math.round(ftLbs).toLocaleString()} ft-lbs`;
}

export function formatLength(inches: number, decimals = 3, isMetric = false): string {
  if (!Number.isFinite(inches)) return '--';
  if (isMetric) {
    return `${inchesToMm(inches).toFixed(Math.max(1, decimals - 1))} mm`;
  }
  return `${inches.toFixed(decimals)}"`;
}

export function formatWeight(grains: number, decimals = 1, isMetric = false): string {
  if (!Number.isFinite(grains)) return '--';
  if (isMetric) {
    return `${grainsToGrams(grains).toFixed(decimals + 1)} g`;
  }
  return `${grains.toFixed(decimals)} gr`;
}

export function formatTemperature(tempF: number, temperatureUnit: TemperatureUnit = 'f'): string {
  if (!Number.isFinite(tempF)) return '--';
  if (temperatureUnit === 'c') {
    return `${Math.round(fahrenheitToCelsius(tempF))}°C`;
  }
  return `${Math.round(tempF)}°F`;
}

export function formatBrandName(manufacturer: string | undefined, name: string): string {
  const cleanName = (name || '').trim();
  const cleanBrand = (manufacturer || '').trim();
  if (!cleanBrand) return cleanName;
  if (!cleanName) return cleanBrand;
  if (cleanName.toLowerCase().startsWith(cleanBrand.toLowerCase())) {
    return cleanName;
  }
  return `${cleanBrand} ${cleanName}`;
}
