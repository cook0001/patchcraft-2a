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

import React, { useState } from 'react';
import { AlertTriangle, Scale, ShieldCheck } from 'lucide-react';

export const SAFETY_ACK_STORAGE_KEY = 'loadbench_safety_ack_version';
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
    // Ignore storage quota / private-mode write failures; user remains acknowledged for this session.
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
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="safety-ack-title">
      <div className="modal-content modal-md">
        <div className="modal-header">
          <div className="modal-title">
            <AlertTriangle size={16} className="status-danger-text" />
            <span id="safety-ack-title">Reloading Safety &amp; License Acknowledgment</span>
          </div>
        </div>

        <div className="modal-body">
          <div className="license-callout danger">
            <AlertTriangle size={16} className="status-danger-text shrink-0" />
            <div>
              <strong>Mandatory Safety Notice:</strong> LoadBench produces theoretical interior and exterior ballistics approximations only. It is not a substitute for certified laboratory pressure testing or published component manufacturer reloading manuals.
            </div>
          </div>

          <ul className="license-list">
            <li>Never assemble or fire ammunition based solely on simulated chamber pressure, velocity, or OBT values.</li>
            <li>Always cross-reference published reloading manuals and start at least 10% below maximum estimated charges while inspecting brass and primers for overpressure signs.</li>
            <li>Provided &ldquo;as is&rdquo; under the CPAL-1.0 License (with commercial dual-licensing at <code>patchcraft.dev/licensing/</code>), without warranty or liability for injury, death, or firearm damage.</li>
          </ul>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '12.5px', lineHeight: 1.5 }}>
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              style={{ marginTop: '3px', flexShrink: 0 }}
            />
            <span>
              I understand that LoadBench outputs are mathematical approximations only, agree to verify all loads against published reloading manuals, and assume full responsibility for safe handloading and compliance with the CPAL-1.0 license.
            </span>
          </label>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          {onOpenLicense ? (
            <button type="button" onClick={onOpenLicense} className="btn btn-secondary">
              <Scale size={13} />
              <span>View Full License &amp; Safety</span>
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!checked}
            className="btn btn-primary"
          >
            <ShieldCheck size={13} />
            <span>Acknowledge &amp; Continue</span>
          </button>
        </div>
      </div>
    </div>
  );
};
