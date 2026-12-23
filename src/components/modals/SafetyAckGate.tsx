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
// The Original Code is Wildcat Studio.
// The Initial Developer of the Original Code is Daniel Cook (cook0001).
// Commercial dual-licensing is available at https://patchcraft.dev/licensing/.

import React, { useState } from 'react';
import { AlertTriangle, Scale, ShieldCheck } from 'lucide-react';

export const SAFETY_ACK_STORAGE_KEY = 'wildcat_studio_safety_ack_version';
export const SAFETY_ACK_VERSION = '2026-12-23';

export function hasAcceptedSafetyAck(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(SAFETY_ACK_STORAGE_KEY) === SAFETY_ACK_VERSION;
  } catch {
    return false;
  }
}

export function acceptSafetyAck(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SAFETY_ACK_STORAGE_KEY, SAFETY_ACK_VERSION);
    }
  } catch {
    // Ignore storage failures in restricted contexts; session state remains acknowledged.
  }
}

interface SafetyAckGateProps {
  onOpenLicense?: () => void;
}

export const SafetyAckGate: React.FC<SafetyAckGateProps> = ({ onOpenLicense }) => {
  const [accepted, setAccepted] = useState<boolean>(() => hasAcceptedSafetyAck());
  const [checked, setChecked] = useState<boolean>(false);

  if (accepted) return null;

  const handleConfirm = () => {
    if (!checked) return;
    acceptSafetyAck();
    setAccepted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wildcat-safety-ack-title"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 8, 14, 0.86)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1200,
        padding: '16px',
      }}
    >
      <div
        style={{
          background: '#0a0e17',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          borderRadius: '10px',
          width: '600px',
          maxWidth: '94vw',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.9)',
          overflow: 'hidden',
          color: '#e2e8f0',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <AlertTriangle size={18} color="#ef4444" />
          <h3 id="wildcat-safety-ack-title" style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#fff' }}>
            Toolroom, Chambering &amp; Reloading Safety Acknowledgment
          </h3>
        </div>

        <div style={{ padding: '18px 20px', fontSize: '12.5px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '6px',
              padding: '10px 12px',
              color: '#fecaca',
            }}
          >
            <strong>Theoretical Drafting Tool Only:</strong> Wildcat Studio dimensions, reamer prints, DXF/STL exports, and velocity/pressure estimates are theoretical approximations, not certified gunsmithing specifications or laboratory proof data.
          </div>

          <ul style={{ margin: 0, paddingLeft: '18px', color: 'var(--text-secondary, #cbd5e1)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <li>Never cut a chamber or manufacture tooling solely from software exports without verification by a qualified gunsmith or toolmaker.</li>
            <li>Always check finished chambers with calibrated GO / NO-GO headspace gauges prior to firing.</li>
            <li>Always cross-reference published reloading manuals and begin load development at least 10% below estimated maximum charges.</li>
            <li>Provided &ldquo;as is&rdquo; under CPAL-1.0 (commercial dual-licensing at <code>patchcraft.dev/licensing/</code>), without warranty or liability for bodily injury, death, or firearm destruction.</li>
          </ul>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', color: '#f8fafc', marginTop: '4px' }}>
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              style={{ marginTop: '3px', flexShrink: 0 }}
            />
            <span>
              I understand that Wildcat Studio outputs are unverified theoretical approximations, will verify chambers with calibrated headspace gauges and published load manuals, and assume full risk for any machining or ammunition assembly.
            </span>
          </label>
        </div>

        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          {onOpenLicense ? (
            <button
              type="button"
              onClick={onOpenLicense}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#e2e8f0',
                borderRadius: '5px',
                padding: '7px 12px',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Scale size={13} />
              <span>View License &amp; Disclaimers</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!checked}
            style={{
              background: checked ? 'var(--cad-cyan, #38bdf8)' : 'rgba(148, 163, 184, 0.2)',
              color: checked ? '#0a0e17' : '#94a3b8',
              border: 'none',
              borderRadius: '5px',
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: checked ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <ShieldCheck size={14} />
            <span>Acknowledge &amp; Continue</span>
          </button>
        </div>
      </div>
    </div>
  );
};
