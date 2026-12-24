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

import { SlidersHorizontal, X } from 'lucide-react';
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ThresholdSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  dueSoonRounds: number;
  dueSoonDays: number;
  onSave: (rounds: number, days: number) => void;
}

export const ThresholdSettingsModal: React.FC<ThresholdSettingsModalProps> = ({
  isOpen,
  onClose,
  dueSoonRounds,
  dueSoonDays,
  onSave,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        style={{ maxWidth: '460px', width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-header"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--border-light)',
            paddingBottom: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <SlidersHorizontal size={20} color="#3b82f6" />
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>
              Maintenance Alert Preferences
            </h3>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const rounds = Number.parseInt(formData.get('due_rounds') as string, 10) || 200;
            const days = Number.parseInt(formData.get('due_days') as string, 10) || 14;
            onSave(rounds, days);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Configure when scheduled tasks are flagged with the amber &quot;Due Soon&quot; status prior
            to reaching their mandatory service interval.
          </p>

          <div>
            <label
              htmlFor="due_rounds"
              style={{
                display: 'block',
                marginBottom: '0.4rem',
                fontSize: '0.85rem',
                fontWeight: 500,
              }}
            >
              Round Count Warning Window
            </label>
            <input
              id="due_rounds"
              name="due_rounds"
              type="number"
              min="25"
              step="25"
              className="form-input"
              defaultValue={dueSoonRounds}
              required
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Flag as Due Soon when within this many rounds of target interval (default: 200 rds)
            </span>
          </div>

          <div>
            <label
              htmlFor="due_days"
              style={{
                display: 'block',
                marginBottom: '0.4rem',
                fontSize: '0.85rem',
                fontWeight: 500,
              }}
            >
              Days Warning Window
            </label>
            <input
              id="due_days"
              name="due_days"
              type="number"
              min="1"
              max="180"
              className="form-input"
              defaultValue={dueSoonDays}
              required
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Flag as Due Soon when within this many days of calendar interval (default: 14 days)
            </span>
          </div>

          <div
            className="modal-actions"
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-light)',
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
