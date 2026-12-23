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

import cpalLicenseRaw from '../../LICENSE?raw';

export interface LicenseSection {
  title: string;
  content: string;
}

export const LICENSE_METADATA = {
  appName: 'ArmoryVault',
  licenseName: 'CPAL-1.0 / Commercial Dual-License',
  copyright: 'Copyright (c) 2026 Daniel Cook (cook0001), d/b/a PatchCraft. All Rights Reserved.',
  summary:
    'ArmoryVault is dual-licensed under the Common Public Attribution License Version 1.0 (CPAL-1.0) and commercial licenses at patchcraft.dev/licensing/. Powered by ArmoryVault (PatchCraft). Your vault and attachments are encrypted locally on your device.',
};

export const LICENSE_SECTIONS: LicenseSection[] = [
  {
    title: 'Common Public Attribution License Version 1.0 (CPAL-1.0)',
    content: cpalLicenseRaw.trim(),
  },
  {
    title: 'Commercial Dual-Licensing & Attribution Notice',
    content:
      'ArmoryVault is available under CPAL-1.0 (requiring source disclosure for modifications and External Deployments plus Exhibit B attribution: "Powered by ArmoryVault (PatchCraft)" and https://github.com/cook0001/armoryvault-source) or under a Commercial License from Daniel Cook (d/b/a PatchCraft) at https://patchcraft.dev/licensing/ (support@patchcraft.dev). Copyright notices, SPDX headers, and CPAL-1.0 Exhibit A/B notices constitute Copyright Management Information protected under 17 U.S.C. § 1202.',
  },
  {
    title: 'Firearms, Reloading & Legal Compliance Notice',
    content:
      'ArmoryVault is a personal recordkeeping tool and does not constitute legal advice, a certified reloading manual, or an ATF-approved electronic Acquisition & Disposition (A&D) bound book under 27 CFR § 478.125(h) or ATF Ruling 2016-1 for licensed FFLs. Always verify reloading data against published manufacturer manuals and comply with all applicable federal, state, and local laws.',
  },
  {
    title: 'Local Privacy, Passphrase Responsibility & Optional Network Features',
    content:
      'Vault inventory, notes, photos, and documents are stored locally and encrypted with Argon2id and AES-256-GCM. PatchCraft operates no recovery server or key escrow; losing your master passphrase causes permanent unrecoverable data loss. No analytics or telemetry are sent. Outbound network connections occur only when you explicitly check for software updates via GitHub Releases or run a manual UPC barcode lookup.',
  },
];

// Kept for backward import compatibility within tests/settings.
export const EULA_METADATA = {
  appName: LICENSE_METADATA.appName,
  edition: 'Desktop Edition',
  licenseModel: LICENSE_METADATA.licenseName,
  copyright: LICENSE_METADATA.copyright,
  summary: LICENSE_METADATA.summary,
};

export const EULA_SECTIONS = LICENSE_SECTIONS;
