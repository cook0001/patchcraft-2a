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

import React, { useEffect } from 'react';
import { useVaultStore } from '../store/vaultStore';
import type { Accessory, Ammo, Firearm, ReloadingComponent, StorageLocation } from '../types';

export interface VaultDataContextType {
  firearms: Firearm[];
  ammoList: Ammo[];
  accessories: Accessory[];
  components: ReloadingComponent[];
  storageLocations: StorageLocation[];
  isLoading: boolean;
  isLoaded: boolean;
  refreshData: (force?: boolean) => Promise<void>;
  setFirearms: (firearms: Firearm[] | ((prev: Firearm[]) => Firearm[])) => void;
  setAmmoList: (ammoList: Ammo[] | ((prev: Ammo[]) => Ammo[])) => void;
  setAccessories: (accessories: Accessory[] | ((prev: Accessory[]) => Accessory[])) => void;
  setComponents: (components: ReloadingComponent[] | ((prev: ReloadingComponent[]) => ReloadingComponent[])) => void;
  setStorageLocations: (locs: StorageLocation[] | ((prev: StorageLocation[]) => StorageLocation[])) => void;
}

export const useVaultData = (): VaultDataContextType => {
  const firearms = useVaultStore((s) => s.firearms);
  const ammoList = useVaultStore((s) => s.ammoList);
  const accessories = useVaultStore((s) => s.accessories);
  const components = useVaultStore((s) => s.components);
  const storageLocations = useVaultStore((s) => s.storageLocations);
  const isLoading = useVaultStore((s) => s.isLoading);
  const isLoaded = useVaultStore((s) => s.isLoaded);
  const refreshData = useVaultStore((s) => s.refreshData);
  const setFirearms = useVaultStore((s) => s.setFirearms);
  const setAmmoList = useVaultStore((s) => s.setAmmoList);
  const setAccessories = useVaultStore((s) => s.setAccessories);
  const setComponents = useVaultStore((s) => s.setComponents);
  const setStorageLocations = useVaultStore((s) => s.setStorageLocations);

  return {
    firearms,
    ammoList,
    accessories,
    components,
    storageLocations,
    isLoading,
    isLoaded,
    refreshData,
    setFirearms,
    setAmmoList,
    setAccessories,
    setComponents,
    setStorageLocations,
  };
};

export const VaultDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const refreshData = useVaultStore((s) => s.refreshData);

  useEffect(() => {
    refreshData();

    const handleReload = () => {
      refreshData(true);
    };

    window.addEventListener('armoryvault-reload', handleReload);

    return () => {
      window.removeEventListener('armoryvault-reload', handleReload);
    };
  }, [refreshData]);

  return <>{children}</>;
};
