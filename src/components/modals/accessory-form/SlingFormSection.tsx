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

import React from 'react';
import { TacticalSlingIcon } from '@/components/CustomIcons';
import { Accessory } from '@/types';

interface SlingFormSectionProps {
  formData: Partial<Accessory>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Accessory>>>;
}

export const SlingFormSection: React.FC<SlingFormSectionProps> = ({
  formData,
  setFormData,
}) => {
  return (
    <div className="form-section-card">
      <div className="form-section-header">
        <div className="form-section-title-wrap">
          <TacticalSlingIcon size={18} color="var(--accent)" />
          <h4 className="form-section-title">Tactical Sling & Carry Hardware</h4>
        </div>
        <span className="form-section-desc">Attachment swivels, configuration & padding</span>
      </div>

      <div className="form-grid-3col">
        <div className="form-group">
          <label>Sling Configuration</label>
          <select
            className="form-input"
            value={formData.slingPoints || '2-Point'}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                slingPoints: e.target.value as '1-Point' | '2-Point' | '1-to-2 Point Convertible' | '3-Point',
              }))
            }
          >
            <option value="2-Point">2-Point Quick Adjust (Vickers / Slingster / MS1)</option>
            <option value="1-to-2 Point Convertible">1-to-2 Point Convertible (Magpul MS3/MS4)</option>
            <option value="1-Point">1-Point Bungee Sling</option>
            <option value="3-Point">3-Point Tactical Sling</option>
            <option value="Traditional Hunter Carry">Traditional Hunter Carry Strap</option>
          </select>
        </div>

        <div className="form-group">
          <label>Attachment Hardware</label>
          <select
            className="form-input"
            value={formData.attachmentHardware || ''}
            onChange={(e) => setFormData((prev) => ({ ...prev, attachmentHardware: e.target.value }))}
          >
            <option value="">Select Hardware...</option>
            <option value="Heavy-Duty Push-Button QD Swivels (Flush Cup)">
              Push-Button QD Swivels (Flush Cup)
            </option>
            <option value="Magpul Paraclip / QDM Swivels">Magpul Paraclip / QDM</option>
            <option value="HK Snap Hooks / Clash Hooks">HK Snap Hooks / Clash Hooks</option>
            <option value="Traditional Uncle Mike's Swivel Studs (1-1/4 in)">
              Traditional Swivel Studs
            </option>
            <option value="Direct Webbing Loop Threading">Direct Webbing Loop Threading</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-checkbox-row">
            <input
              type="checkbox"
              checked={!!formData.isPadded}
              onChange={(e) => setFormData((prev) => ({ ...prev, isPadded: e.target.checked }))}
            />
            <span>Padded Shoulder Section</span>
          </label>
        </div>
      </div>
    </div>
  );
};
