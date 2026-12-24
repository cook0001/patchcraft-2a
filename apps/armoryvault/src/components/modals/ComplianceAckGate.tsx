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

import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

export const COMPLIANCE_ACK_STORAGE_KEY = 'armoryvault_compliance_ack_version';
export const COMPLIANCE_ACK_VERSION = '2026-12-23';

export function hasAcceptedComplianceAck(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      window.localStorage.getItem(COMPLIANCE_ACK_STORAGE_KEY) === COMPLIANCE_ACK_VERSION
    );
  } catch {
    return false;
  }
}

export function acceptComplianceAck(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(COMPLIANCE_ACK_STORAGE_KEY, COMPLIANCE_ACK_VERSION);
    }
  } catch {
    // Ignore storage write errors in restricted contexts; session remains acknowledged.
  }
}

export const ComplianceAckGate: React.FC = () => {
  const [accepted, setAccepted] = useState<boolean>(() => hasAcceptedComplianceAck());
  const [checked, setChecked] = useState<boolean>(false);

  if (accepted) return null;

  const handleConfirm = () => {
    if (!checked) return;
    acceptComplianceAck();
    setAccepted(true);
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="armoryvault-compliance-ack-title"
      style={{ zIndex: 2000 }}
    >
      <div className="modal modal-license-dialog" style={{ maxWidth: '580px' }}>
        <div className="settings-modal-header">
          <div className="settings-modal-title-wrap">
            <AlertTriangle className="settings-modal-icon" size={20} color="#ef4444" />
            <div>
              <h2 id="armoryvault-compliance-ack-title" className="settings-modal-heading">
                Compliance, Encryption &amp; License Notice
              </h2>
              <div className="settings-modal-subheading">
                CPAL-1.0 / Commercial Dual-License &bull; Powered by ArmoryVault (PatchCraft)
              </div>
            </div>
          </div>
        </div>

        <div className="license-body-scroll" style={{ padding: '16px 20px', fontSize: '0.875rem', lineHeight: 1.6 }}>
          <ul style={{ margin: '0 0 14px 0', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>
              <strong>Not an ATF-Approved FFL Bound Book:</strong> ArmoryVault is for private personal recordkeeping only. It is not legal advice and is not certified under 27 CFR &sect; 478.125(h) or ATF Ruling 2016-1 for licensed FFLs.
            </li>
            <li>
              <strong>Zero Key Recovery:</strong> Vault files are encrypted locally with Argon2id + AES-256-GCM. PatchCraft operates no cloud backup or key escrow; losing your master passphrase means permanent unrecoverable data loss.
            </li>
            <li>
              <strong>Reloading &amp; Legal Responsibility:</strong> Always cross-check published manufacturer load manuals and comply with applicable federal, state, and local firearms laws. Provided &ldquo;as is&rdquo; under CPAL-1.0 (commercial licensing at <code>patchcraft.dev/licensing/</code>).
            </li>
          </ul>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              style={{ marginTop: '3px', flexShrink: 0 }}
            />
            <span>
              I understand that ArmoryVault is a personal recordkeeping tool (not an ATF-certified FFL bound book), that losing my master passphrase causes permanent data loss, and that I assume sole responsibility for backups, reloading safety, and legal compliance.
            </span>
          </label>
        </div>

        <div className="modal-actions license-footer-actions" style={{ justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn-primary"
            disabled={!checked}
            onClick={handleConfirm}
          >
            <ShieldCheck size={15} />
            <span>Acknowledge &amp; Continue</span>
          </button>
        </div>
      </div>
    </div>
  );
};
