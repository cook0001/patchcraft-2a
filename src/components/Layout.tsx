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

import {
  Barcode,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  PlusCircle,
  Printer,
  Settings,
  Shield,
  Target,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import packageJson from '../../package.json';
import { useScrollRestoration } from '../utils/scrollRestoration';
import {
  applyTheme,
  getStoredTheme,
  saveTheme,
  type ThemeConfig,
} from '../utils/themeEngine';
import {
  AccessoriesNavIcon,
  BoundBookNavIcon,
  CartridgesIcon,
  MaintenanceNavIcon,
  NfaTrackerNavIcon,
  SafeIcon,
} from './CustomIcons';

const SettingsModal = React.lazy(() =>
  import('./modals/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const SkuManagerModal = React.lazy(() =>
  import('./modals/SkuManagerModal').then((m) => ({ default: m.SkuManagerModal }))
);
const ActivityLogModal = React.lazy(() =>
  import('./modals/ActivityLogModal').then((m) => ({ default: m.ActivityLogModal }))
);
const RangeSessionModal = React.lazy(() =>
  import('./modals/RangeSessionModal').then((m) => ({ default: m.RangeSessionModal }))
);
const ChangePasswordModal = React.lazy(() =>
  import('./modals/ChangePasswordModal').then((m) => ({ default: m.ChangePasswordModal }))
);
const RecoveryKeyModal = React.lazy(() =>
  import('./modals/RecoveryKeyModal').then((m) => ({ default: m.RecoveryKeyModal }))
);

interface LayoutNavItem {
  path: string;
  icon: React.ReactNode;
  label: string;
  activePaths?: string[];
}

export const Layout = ({ onLockVault }: { onLockVault?: () => void }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const mainContentRef = useRef<HTMLElement | null>(null);

  useScrollRestoration(mainContentRef);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRangeModalOpen, setIsRangeModalOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isRecoveryKeyModalOpen, setIsRecoveryKeyModalOpen] = useState(false);
  const [isSkuManagerOpen, setIsSkuManagerOpen] = useState(false);
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeConfig>(() => getStoredTheme());

  useEffect(() => {
    const initialTheme = getStoredTheme();
    applyTheme(initialTheme);
    setTheme(initialTheme);

    // Sync saved theme preferences from encrypted vault if present.
    if (window.api?.getConfig) {
      window.api
        .getConfig('theme_config')
        .then((saved) => {
          if (saved && typeof saved === 'object') {
            const applied = applyTheme(saved);
            setTheme(applied);
            try {
              localStorage.setItem('armoryvault_theme_config', JSON.stringify(applied));
            } catch {}
          }
        })
        .catch(() => {});
    }

    if (
      location.pathname === '/' &&
      initialTheme.startupRoute &&
      initialTheme.startupRoute !== '/'
    ) {
      navigate(initialTheme.startupRoute, { replace: true });
    }

    const handleOpenActivityLog = () => setIsActivityLogOpen(true);
    const handleThemeEvent = (e: Event) => {
      const detail = (e as CustomEvent<ThemeConfig>).detail;
      if (detail) setTheme(detail);
    };

    window.addEventListener('armoryvault-open-activity-log', handleOpenActivityLog);
    window.addEventListener('armoryvault-theme-change', handleThemeEvent);

    return () => {
      window.removeEventListener('armoryvault-open-activity-log', handleOpenActivityLog);
      window.removeEventListener('armoryvault-theme-change', handleThemeEvent);
    };
  }, []);

  useEffect(() => {
    setIsSettingsOpen(false);
    setIsRangeModalOpen(false);
    setIsSkuManagerOpen(false);
    setIsActivityLogOpen(false);
    setIsChangePasswordOpen(false);
    setIsRecoveryKeyModalOpen(false);
  }, [location.pathname]);

  const handleTogglePrivacy = async () => {
    const next = !theme.privacyMode;
    setTheme((prev) => ({ ...prev, privacyMode: next }));
    await saveTheme({ privacyMode: next });
  };

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return '';
    if (path !== '/' && location.pathname.startsWith(path)) return 'active';
    if (path === '/' && location.pathname === '/') return 'active';
    return '';
  };

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('av_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try {
      localStorage.setItem('av_sidebar_collapsed', String(next));
    } catch {}
  };

  const vaultNavItems = useMemo<LayoutNavItem[]>(
    () => [
      { path: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
      {
        path: '/ammo',
        icon: <CartridgesIcon size={18} />,
        label: 'Ammo & Reloading',
        activePaths: ['/ammo', '/components'],
      },
      {
        path: '/accessories',
        icon: <AccessoriesNavIcon size={18} />,
        label: 'Accessories',
      },
      {
        path: '/storage',
        icon: <SafeIcon size={18} />,
        label: 'Storage',
      },
    ],
    []
  );

  const ledgerNavItems = useMemo<LayoutNavItem[]>(
    () => [
      {
        path: '/maintenance',
        icon: <MaintenanceNavIcon size={18} />,
        label: 'Maintenance',
      },
      {
        path: '/bound-book',
        icon: <BoundBookNavIcon size={18} />,
        label: 'Bound Book',
      },
      {
        path: '/nfa-tracker',
        icon: <NfaTrackerNavIcon size={18} />,
        label: 'NFA Tracker',
      },
      {
        path: '/labels',
        icon: <Printer size={18} />,
        label: 'Label Studio',
      },
    ],
    []
  );

  return (
    <div className={`app-layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <aside className={`app-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand" onClick={() => navigate('/')}>
          <div className="topbar-brand-icon">
            <Shield size={18} className="text-accent-color" />
          </div>
          {!sidebarCollapsed && (
            <div className="sidebar-brand-text">
              <span>ArmoryVault</span>
              <span className="topbar-version-tag">v{packageJson.version}</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-nav-group">
            {!sidebarCollapsed && <div className="sidebar-group-label">Inventory</div>}
            {vaultNavItems.map((item) => (
              <button
                key={item.path}
                type="button"
                className={`sidebar-nav-link ${
                  item.activePaths
                    ? item.activePaths.some((p) => isActive(p))
                      ? 'active'
                      : ''
                    : isActive(item.path)
                }`}
                onClick={() => navigate(item.path)}
                title={sidebarCollapsed ? item.label : undefined}
              >
                {item.icon}
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            ))}
          </div>

          {ledgerNavItems.length > 0 && (
            <>
              <div className="sidebar-nav-divider" />
              <div className="sidebar-nav-group">
                {!sidebarCollapsed && <div className="sidebar-group-label">Ledgers & Tools</div>}
                {ledgerNavItems.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    className={`sidebar-nav-link ${isActive(item.path)}`}
                    onClick={() => navigate(item.path)}
                    title={sidebarCollapsed ? item.label : undefined}
                  >
                    {item.icon}
                    {!sidebarCollapsed && <span>{item.label}</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-nav-link"
            onClick={() => setIsSkuManagerOpen(true)}
            title={sidebarCollapsed ? 'SKUs & Barcodes' : undefined}
          >
            <Barcode size={18} />
            {!sidebarCollapsed && <span>SKUs & Barcodes</span>}
          </button>
          <button
            type="button"
            className="sidebar-nav-link"
            onClick={() => setIsSettingsOpen(true)}
            title={sidebarCollapsed ? 'Settings' : undefined}
          >
            <Settings size={18} />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={toggleSidebar}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </aside>

      <div className="app-main-area">
        <header className="app-topbar">
          <div className="topbar-actions topbar-actions-right">
            <button
              type="button"
              className={`btn-secondary btn-topbar-privacy ${theme.privacyMode ? 'privacy-active-badge' : ''}`}
              onClick={handleTogglePrivacy}
              title={
                theme.privacyMode
                  ? 'Privacy mode active: serial numbers, valuations, and storage names are masked.'
                  : 'Mask serial numbers, storage names, and valuations.'
              }
            >
              {theme.privacyMode ? (
                <EyeOff size={16} className="text-danger-color" />
              ) : (
                <Eye size={16} className="text-muted-color" />
              )}
              <span>{theme.privacyMode ? 'Privacy ON' : 'Privacy'}</span>
            </button>

            <button
              type="button"
              className="btn-secondary btn-topbar-action"
              onClick={() => setIsRangeModalOpen(true)}
              title="Log rounds fired and deduct ammunition stock"
            >
              <Target size={16} className="text-accent-color" />
              <span>Log Range Trip</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/add')}
              className="btn-primary btn-topbar-primary"
            >
              <PlusCircle size={16} />
              <span>Add Firearm</span>
            </button>

            {onLockVault && (
              <button
                type="button"
                className="btn-icon text-warning-color"
                onClick={onLockVault}
                title="Lock Vault"
              >
                <Lock size={18} />
              </button>
            )}
          </div>
        </header>

        <main className="main-content" ref={mainContentRef}>
          <Outlet />
        </main>
      </div>

      <React.Suspense fallback={null}>
        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            onLockVault={onLockVault}
            onOpenChangePassword={() => setIsChangePasswordOpen(true)}
            onOpenRecoveryKey={() => setIsRecoveryKeyModalOpen(true)}
            onOpenActivityLog={() => setIsActivityLogOpen(true)}
            onSettingsSaved={() => {
              window.dispatchEvent(new Event('armoryvault-reload'));
            }}
          />
        )}

        {isSkuManagerOpen && (
          <SkuManagerModal isOpen={isSkuManagerOpen} onClose={() => setIsSkuManagerOpen(false)} />
        )}

        {isActivityLogOpen && (
          <ActivityLogModal
            isOpen={isActivityLogOpen}
            onClose={() => setIsActivityLogOpen(false)}
          />
        )}

        {isRangeModalOpen && (
          <RangeSessionModal
            isOpen={isRangeModalOpen}
            onClose={() => setIsRangeModalOpen(false)}
            onSaved={() => {
              window.dispatchEvent(new Event('armoryvault-reload'));
            }}
          />
        )}

        {isChangePasswordOpen && (
          <ChangePasswordModal
            isOpen={isChangePasswordOpen}
            onClose={() => setIsChangePasswordOpen(false)}
          />
        )}

        {isRecoveryKeyModalOpen && (
          <RecoveryKeyModal
            isOpen={isRecoveryKeyModalOpen}
            onClose={() => setIsRecoveryKeyModalOpen(false)}
          />
        )}
      </React.Suspense>
    </div>
  );
};
