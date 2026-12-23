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

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { CommandPalette } from './components/CommandPalette';
import { ComplianceAckGate } from './components/modals/ComplianceAckGate';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { UndoToastProvider } from './components/UndoToast';
import { VaultDataProvider } from './context/VaultDataContext';
import { VaultLogin } from './pages/VaultLogin';
import { useVaultStore } from './store/vaultStore';

const Dashboard = React.lazy(() =>
  import('./pages/Dashboard').then((m) => ({ default: m.Dashboard }))
);
const AmmoDashboard = React.lazy(() =>
  import('./pages/AmmoDashboard').then((m) => ({ default: m.AmmoDashboard }))
);
const FirearmDetails = React.lazy(() =>
  import('./pages/FirearmDetails').then((m) => ({ default: m.FirearmDetails }))
);
const Accessories = React.lazy(() =>
  import('./pages/Accessories').then((m) => ({ default: m.Accessories }))
);
const BoundBook = React.lazy(() =>
  import('./pages/BoundBook').then((m) => ({ default: m.BoundBook }))
);
const FirearmForm = React.lazy(() =>
  import('./pages/FirearmForm').then((m) => ({ default: m.FirearmForm }))
);
const MaintenanceDashboard = React.lazy(() =>
  import('./pages/MaintenanceDashboard').then((m) => ({ default: m.MaintenanceDashboard }))
);
const NfaTracker = React.lazy(() =>
  import('./pages/NfaTracker').then((m) => ({ default: m.NfaTracker }))
);
const ReloadingComponents = React.lazy(() =>
  import('./pages/ReloadingComponents').then((m) => ({ default: m.ReloadingComponents }))
);
const StorageOrganizer = React.lazy(() =>
  import('./pages/StorageOrganizer').then((m) => ({ default: m.StorageOrganizer }))
);
const BatchLabelStudio = React.lazy(() =>
  import('./pages/BatchLabelStudio').then((m) => ({ default: m.BatchLabelStudio }))
);

const PageLoader = () => (
  <div className="page-loader">
    <div className="vault-spinner" />
    <span>Loading view...</span>
  </div>
);

interface AppRoutesProps {
  lockVault: () => Promise<void>;
}

const AppRoutes: React.FC<AppRoutesProps> = ({ lockVault }) => (
  <Routes>
    <Route path="/" element={<Layout onLockVault={lockVault} />}>
      <Route index element={<Dashboard />} />
      <Route path="add" element={<FirearmForm />} />
      <Route path="edit/:id" element={<FirearmForm />} />
      <Route path="details/:id" element={<FirearmDetails />} />
      <Route path="firearms/:id" element={<FirearmDetails />} />
      <Route path="ammo" element={<AmmoDashboard />} />
      <Route path="components" element={<ReloadingComponents />} />
      <Route path="accessories" element={<Accessories />} />
      <Route path="storage" element={<StorageOrganizer />} />
      <Route path="maintenance" element={<MaintenanceDashboard />} />
      <Route path="bound-book" element={<BoundBook />} />
      <Route path="nfa-tracker" element={<NfaTracker />} />
      <Route path="labels" element={<BatchLabelStudio />} />
    </Route>
  </Routes>
);

const AUTO_LOCK_MS = 15 * 60 * 1000;

function App() {
  const [isLocked, setIsLocked] = useState(true);
  const [isSetup, setIsSetup] = useState(false);
  const [hasLegacyVault, setHasLegacyVault] = useState(false);
  const [loading, setLoading] = useState(true);
  const autoLockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const checkVault = async () => {
      try {
        if (window.api?.isVaultSetup) {
          const setup = await window.api.isVaultSetup();
          setIsSetup(setup);
          if (!setup && window.api.hasLegacyVault) {
            const legacy = await window.api.hasLegacyVault();
            setHasLegacyVault(legacy);
          }
          const locked = await window.api.isVaultLocked();
          setIsLocked(locked);
        } else {
          setIsSetup(true);
          setIsLocked(false);
        }
      } catch (e) {
        console.error('Error checking vault state:', e);
      }
      setLoading(false);
    };
    checkVault();
  }, []);

  const lockVault = useCallback(async () => {
    if (autoLockTimer.current) {
      clearTimeout(autoLockTimer.current);
      autoLockTimer.current = null;
    }
    lastActivityRef.current = 0;
    useVaultStore.getState().clearStore();
    if (window.api?.lockVault) {
      await window.api.lockVault();
    }
    setIsLocked(true);
  }, []);

  const lastActivityRef = useRef<number>(0);

  const resetAutoLock = useCallback(() => {
    const now = Date.now();
    if (now - lastActivityRef.current < 5000 && autoLockTimer.current) return;
    lastActivityRef.current = now;

    if (autoLockTimer.current) {
      clearTimeout(autoLockTimer.current);
      autoLockTimer.current = null;
    }
    if (!isLocked) {
      autoLockTimer.current = setTimeout(() => {
        autoLockTimer.current = null;
        lockVault();
      }, AUTO_LOCK_MS);
    }
  }, [isLocked, lockVault]);

  useEffect(() => {
    if (isLocked) return;

    resetAutoLock();
    const passiveEvents = ['mousemove', 'touchstart', 'scroll'];
    const nonPassiveEvents = ['mousedown', 'keydown'];
    passiveEvents.forEach((e) => window.addEventListener(e, resetAutoLock, { passive: true }));
    nonPassiveEvents.forEach((e) => window.addEventListener(e, resetAutoLock));

    return () => {
      passiveEvents.forEach((e) => window.removeEventListener(e, resetAutoLock));
      nonPassiveEvents.forEach((e) => window.removeEventListener(e, resetAutoLock));
      if (autoLockTimer.current) {
        clearTimeout(autoLockTimer.current);
        autoLockTimer.current = null;
      }
    };
  }, [isLocked, resetAutoLock]);

  if (loading) {
    return <div className="vault-loading-screen">Loading encrypted vault...</div>;
  }

  if (isLocked) {
    return (
      <>
        <VaultLogin
          isSetup={isSetup}
          hasLegacyVault={hasLegacyVault}
          onUnlocked={() => {
            setIsSetup(true);
            setHasLegacyVault(false);
            setIsLocked(false);
          }}
        />
        <ComplianceAckGate />
      </>
    );
  }

  return (
    <VaultDataProvider>
      <HashRouter>
        <ErrorBoundary>
          <UndoToastProvider>
            <CommandPalette />
            <Suspense fallback={<PageLoader />}>
              <AppRoutes lockVault={lockVault} />
            </Suspense>
            <ComplianceAckGate />
          </UndoToastProvider>
        </ErrorBoundary>
      </HashRouter>
    </VaultDataProvider>
  );
}

export default App;
