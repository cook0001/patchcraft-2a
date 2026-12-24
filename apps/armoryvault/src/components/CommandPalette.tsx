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

import { Search, X } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface CommandItem {
  id: string;
  label: string;
  sublabel?: string;
  action: () => void;
  keywords?: string[];
}

export const CommandPalette: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setSelectedIndex(0);
  }, []);

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: 'nav-dashboard',
        label: 'Go to Dashboard',
        sublabel: 'Firearms inventory overview',
        action: () => navigate('/'),
        keywords: ['home', 'overview', 'main', 'firearms'],
      },
      {
        id: 'nav-add-firearm',
        label: 'Add New Firearm',
        sublabel: 'Create a new inventory entry',
        action: () => navigate('/add'),
        keywords: ['new', 'create', 'gun', 'rifle', 'pistol'],
      },
      {
        id: 'nav-ammo',
        label: 'Go to Ammo & Reloading',
        sublabel: 'Ammunition stock and handloads',
        action: () => navigate('/ammo'),
        keywords: ['ammunition', 'rounds', 'cartridges', 'bullets'],
      },
      {
        id: 'nav-accessories',
        label: 'Go to Accessories',
        sublabel: 'Optics, suppressors, lights, mounts, magazines',
        action: () => navigate('/accessories'),
        keywords: ['optics', 'scopes', 'suppressors', 'lights', 'holsters'],
      },
      {
        id: 'nav-storage',
        label: 'Go to Storage Organizer',
        sublabel: 'Safes, cases, and ammo cans',
        action: () => navigate('/storage'),
        keywords: ['safe', 'case', 'organize', 'location', 'container'],
      },
      {
        id: 'nav-components',
        label: 'Go to Reloading Components',
        sublabel: 'Powder, primers, brass, bullets',
        action: () => navigate('/components'),
        keywords: ['powder', 'primers', 'brass', 'handload'],
      },
      {
        id: 'nav-maintenance',
        label: 'Go to Maintenance',
        sublabel: 'Cleaning, parts ledger, and service schedules',
        action: () => navigate('/maintenance'),
        keywords: ['cleaning', 'service', 'repair', 'schedule'],
      },
      {
        id: 'nav-bound-book',
        label: 'Go to Bound Book',
        sublabel: 'Acquisition & Disposition records',
        action: () => navigate('/bound-book'),
        keywords: ['a&d', 'records', 'ffl', 'ledger'],
      },
      {
        id: 'nav-nfa',
        label: 'Go to NFA Tracker',
        sublabel: 'Form 1, Form 4, SBR, suppressor tax stamps',
        action: () => navigate('/nfa-tracker'),
        keywords: ['nfa', 'form4', 'sbr', 'stamp', 'tax'],
      },
      {
        id: 'nav-labels',
        label: 'Go to Label Studio',
        sublabel: 'Batch QR and storage label printing',
        action: () => navigate('/labels'),
        keywords: ['labels', 'qr', 'print', 'barcode'],
      },
      {
        id: 'action-activity-log',
        label: 'View Activity Log',
        sublabel: 'Timeline of vault events and changes',
        action: () => window.dispatchEvent(new Event('armoryvault-open-activity-log')),
        keywords: ['audit', 'history', 'timeline', 'log', 'activity'],
      },
    ],
    [navigate]
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    const lower = query.toLowerCase();
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(lower) ||
        (cmd.sublabel && cmd.sublabel.toLowerCase().includes(lower)) ||
        (cmd.keywords && cmd.keywords.some((k) => k.includes(lower)))
    );
  }, [commands, query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, close]);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [filtered.length]);

  useEffect(() => {
    const selectedEl = listRef.current?.children[selectedIndex] as HTMLElement | undefined;
    if (selectedEl && typeof selectedEl.scrollIntoView === 'function') {
      selectedEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].action();
      close();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="command-palette-overlay" onClick={close}>
      <div
        className="command-palette"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Command Palette"
      >
        <div className="command-palette-input-wrap">
          <Search size={18} className="command-palette-search-icon" />
          <input
            ref={inputRef}
            type="text"
            className="command-palette-input"
            placeholder="Jump to view or action..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
          />
          <button type="button" className="command-palette-close" onClick={close} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div ref={listRef} className="command-palette-results">
          {filtered.length === 0 ? (
            <div className="command-palette-empty">No matching commands</div>
          ) : (
            filtered.map((cmd, idx) => (
              <button
                key={cmd.id}
                type="button"
                className={`command-palette-item ${idx === selectedIndex ? 'selected' : ''}`}
                onClick={() => {
                  cmd.action();
                  close();
                }}
                onMouseEnter={() => setSelectedIndex(idx)}
              >
                <span className="command-palette-item-label">{cmd.label}</span>
                {cmd.sublabel && <span className="command-palette-item-sublabel">{cmd.sublabel}</span>}
              </button>
            ))
          )}
        </div>

        <div className="command-palette-footer">
          <span>Arrows to navigate</span>
          <span>Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
