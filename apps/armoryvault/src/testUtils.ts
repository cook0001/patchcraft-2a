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

import { vi } from 'vitest';
import { Firearm } from './types';

export const mockWindowApi = () => {
  const mockFirearms: Firearm[] = [
    {
      id: 1,
      make: 'Glock',
      model: '19 Gen 5',
      serial_number: 'GLK12345',
      caliber: '9mm',
      barrel_length: '4.02"',
      action_type: 'Striker Fired',
      notes: '',
      purchase_price: 550,
      purchase_date: '2023-01-15',
      condition: 'Excellent',
      image_path: '',
      is_sold: false,
      sold_to_name: '',
      sold_date: '',
      sold_price: null,
      sale_notes: '',
    },
  ];

  window.api = {
    getFirearms: vi.fn().mockResolvedValue(mockFirearms),
    isVaultSetup: vi.fn().mockResolvedValue(true),
    hasLegacyVault: vi.fn().mockResolvedValue(false),
    isVaultLocked: vi.fn().mockResolvedValue(false),
    setupVault: vi.fn().mockResolvedValue('a'.repeat(64)),
    migrateLegacyVault: vi.fn().mockResolvedValue('b'.repeat(64)),
    unlockVault: vi.fn().mockResolvedValue(true),
    unlockWithRecoveryCode: vi.fn().mockResolvedValue(true),
    lockVault: vi.fn().mockResolvedValue(undefined),
    addFirearm: vi.fn().mockResolvedValue(2),
    updateFirearm: vi.fn().mockResolvedValue(1),
    deleteFirearm: vi.fn().mockResolvedValue(1),
    logRangeSession: vi
      .fn()
      .mockResolvedValue({ success: true, firearm_rounds: 50, ammo_remaining: 150 }),
    completeMaintenanceTask: vi.fn().mockResolvedValue(true),
    getAmmo: vi.fn().mockResolvedValue([]),
    getAccessories: vi.fn().mockResolvedValue([]),
    getComponents: vi.fn().mockResolvedValue([]),
    getStorageLocations: vi.fn().mockResolvedValue([
      {
        id: 1,
        name: 'Liberty Safe',
        type: 'Safe',
        capacity: 24,
        firearmIds: [1],
        accessoryIds: [],
        ammoIds: [],
        componentIds: [],
      },
      {
        id: 2,
        name: 'Ammo Can Alpha',
        type: 'AmmoCan',
        capacity: 10,
        firearmIds: [],
        accessoryIds: [],
        ammoIds: [],
        componentIds: [],
      },
    ]),
    addStorageLocation: vi.fn().mockResolvedValue(3),
    updateStorageLocation: vi.fn().mockResolvedValue(1),
    deleteStorageLocation: vi.fn().mockResolvedValue(1),
    getSkus: vi.fn().mockResolvedValue({}),
    getConfig: vi.fn().mockResolvedValue(null),
    setConfig: vi.fn().mockResolvedValue(undefined),
    getBackupFolder: vi.fn().mockResolvedValue(null),
    restoreBackup: vi.fn().mockResolvedValue({ success: true }),
    getPlatform: vi.fn().mockReturnValue('darwin'),
    selectAndSavePhoto: vi.fn().mockResolvedValue(null),
    selectCSVFile: vi.fn().mockResolvedValue(null),
    exportData: vi.fn().mockResolvedValue('test.csv'),
    importFirearmsBatch: vi.fn().mockResolvedValue({ insertedCount: 1, updatedCount: 0 }),
    importAmmoBatch: vi.fn().mockResolvedValue({ insertedCount: 1, updatedCount: 0 }),
    importAccessoriesBatch: vi.fn().mockResolvedValue({ insertedCount: 1 }),
    importComponentsBatch: vi.fn().mockResolvedValue({ insertedCount: 1 }),
  } as any;
};
