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

import { create } from 'zustand';
import type { Accessory, Ammo, Firearm, ReloadingComponent, StorageLocation } from '../types';

export interface VaultStoreState {
  firearms: Firearm[];
  ammoList: Ammo[];
  accessories: Accessory[];
  components: ReloadingComponent[];
  storageLocations: StorageLocation[];
  isLoading: boolean;
  isLoaded: boolean;

  setFirearms: (firearms: Firearm[] | ((prev: Firearm[]) => Firearm[])) => void;
  setAmmoList: (ammoList: Ammo[] | ((prev: Ammo[]) => Ammo[])) => void;
  setAccessories: (accessories: Accessory[] | ((prev: Accessory[]) => Accessory[])) => void;
  setComponents: (components: ReloadingComponent[] | ((prev: ReloadingComponent[]) => ReloadingComponent[])) => void;
  setStorageLocations: (locs: StorageLocation[] | ((prev: StorageLocation[]) => StorageLocation[])) => void;

  refreshData: (force?: boolean) => Promise<void>;
  clearStore: () => void;
}

let refreshSeq = 0;

export const useVaultStore = create<VaultStoreState>((set) => ({
  firearms: [],
  ammoList: [],
  accessories: [],
  components: [],
  storageLocations: [],
  isLoading: true,
  isLoaded: false,

  clearStore: () => {
    refreshSeq += 1;
    set({
      firearms: [],
      ammoList: [],
      accessories: [],
      components: [],
      storageLocations: [],
      isLoading: false,
      isLoaded: false,
    });
  },

  setFirearms: (updater) =>
    set((state) => ({
      firearms: typeof updater === 'function' ? updater(state.firearms) : updater,
    })),

  setAmmoList: (updater) =>
    set((state) => ({
      ammoList: typeof updater === 'function' ? updater(state.ammoList) : updater,
    })),

  setAccessories: (updater) =>
    set((state) => ({
      accessories: typeof updater === 'function' ? updater(state.accessories) : updater,
    })),

  setComponents: (updater) =>
    set((state) => ({
      components: typeof updater === 'function' ? updater(state.components) : updater,
    })),

  setStorageLocations: (updater) =>
    set((state) => ({
      storageLocations: typeof updater === 'function' ? updater(state.storageLocations) : updater,
    })),

  refreshData: async (_force = false) => {
    const seq = ++refreshSeq;
    if (typeof window === 'undefined' || !window.api) {
      set({ isLoading: false });
      return;
    }

    try {
      const isLocked = await window.api.isVaultLocked();
      if (seq !== refreshSeq) return;
      if (isLocked) {
        set({
          firearms: [],
          ammoList: [],
          accessories: [],
          components: [],
          storageLocations: [],
          isLoading: false,
          isLoaded: true,
        });
        return;
      }

      set({ isLoading: true });

      const [fList, aList, accList, compList, locList] = await Promise.all([
        window.api.getFirearms(),
        window.api.getAmmo(),
        window.api.getAccessories(),
        window.api.getComponents(),
        window.api.getStorageLocations ? window.api.getStorageLocations() : Promise.resolve([]),
      ]);
      if (seq !== refreshSeq) return;

      set({
        firearms: Array.isArray(fList) ? fList : [],
        ammoList: Array.isArray(aList) ? aList : [],
        accessories: Array.isArray(accList) ? accList : [],
        components: Array.isArray(compList) ? compList : [],
        storageLocations: Array.isArray(locList) ? locList : [],
        isLoading: false,
        isLoaded: true,
      });
    } catch (err) {
      console.error('[useVaultStore] Failed to fetch inventory:', err);
      if (seq === refreshSeq) {
        set({ isLoading: false });
      }
    }
  },
}));
