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

import type { StorageLocation } from '../types';
import type { StorageItemType } from './StorageSync';

export interface StorageIndex {
  firearmStorageMap: Map<number, StorageLocation>;
  accessoryStorageMap: Map<number, StorageLocation>;
  ammoStorageMap: Map<number, StorageLocation>;
  componentStorageMap: Map<number, StorageLocation>;
  getLocation: (type: StorageItemType, itemId: number | undefined) => StorageLocation | undefined;
}

/**
 * Builds O(1) constant-time lookup maps from an array of StorageLocations.
 * Eliminates O(locations * items) scans during card rendering and search filtering.
 */
export function buildStorageIndex(locations: StorageLocation[] = []): StorageIndex {
  const firearmStorageMap = new Map<number, StorageLocation>();
  const accessoryStorageMap = new Map<number, StorageLocation>();
  const ammoStorageMap = new Map<number, StorageLocation>();
  const componentStorageMap = new Map<number, StorageLocation>();

  for (const loc of locations) {
    if (loc.firearmIds) {
      for (const id of loc.firearmIds) {
        firearmStorageMap.set(id, loc);
      }
    }
    if (loc.accessoryIds) {
      for (const id of loc.accessoryIds) {
        accessoryStorageMap.set(id, loc);
      }
    }
    if (loc.ammoIds) {
      for (const id of loc.ammoIds) {
        ammoStorageMap.set(id, loc);
      }
    }
    if (loc.componentIds) {
      for (const id of loc.componentIds) {
        componentStorageMap.set(id, loc);
      }
    }
  }

  const getLocation = (
    type: StorageItemType,
    itemId: number | undefined
  ): StorageLocation | undefined => {
    if (!itemId) return undefined;
    switch (type) {
      case 'firearm':
        return firearmStorageMap.get(itemId);
      case 'accessory':
        return accessoryStorageMap.get(itemId);
      case 'ammo':
        return ammoStorageMap.get(itemId);
      case 'component':
        return componentStorageMap.get(itemId);
      default:
        return undefined;
    }
  };

  return {
    firearmStorageMap,
    accessoryStorageMap,
    ammoStorageMap,
    componentStorageMap,
    getLocation,
  };
}
