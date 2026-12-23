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

import { Check, Copy, FileText, X } from 'lucide-react';
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { LICENSE_METADATA, LICENSE_SECTIONS } from '@/constants/eula';

interface LicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LicenseModal: React.FC<LicenseModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyLicense = () => {
    const fullText = [
      `ArmoryVault — ${LICENSE_METADATA.licenseName}`,
      LICENSE_METADATA.copyright,
      '',
      ...LICENSE_SECTIONS.map((s) => `${s.title}\n${s.content}\n`),
    ].join('\n');

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal modal-license-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="license-dialog-title"
      >
        <div className="settings-modal-header">
          <div className="settings-modal-title-wrap">
            <FileText className="settings-modal-icon text-accent" size={20} />
            <div>
              <h2 id="license-dialog-title" className="settings-modal-heading">
                License &amp; Safety Notices
              </h2>
              <div className="settings-modal-subheading">
                {LICENSE_METADATA.licenseName} &bull; {LICENSE_METADATA.copyright}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon settings-close-btn"
            onClick={onClose}
            aria-label="Close License Dialog"
          >
            <X size={20} />
          </button>
        </div>

        <div className="license-body-scroll">
          <div className="license-sections-container">
            {LICENSE_SECTIONS.map((sec) => (
              <div key={sec.title} className="license-section-block">
                <h4 className="license-section-heading">{sec.title}</h4>
                <p className="license-section-text">{sec.content}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-actions license-footer-actions">
          <button
            type="button"
            className="btn-secondary license-copy-btn"
            onClick={handleCopyLicense}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? 'Copied License' : 'Copy License Text'}</span>
          </button>
          <button type="button" className="btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
