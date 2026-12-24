#!/usr/bin/env node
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

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Deterministically builds Tauri v2's `latest.json` updater manifest from a release-assets directory
 * containing signed bundles and `.sig` files, avoiding parallel CI matrix read-modify-write races.
 */
export function buildUpdaterManifest({ assetsDir, repo, tagName, notes }) {
  const files = new Set(readdirSync(assetsDir));
  const platforms = {};

  const attach = (key, filename) => {
    if (!filename) return;
    const sigName = `${filename}.sig`;
    if (!files.has(sigName)) return;
    const signature = readFileSync(join(assetsDir, sigName), 'utf8').trim();
    if (!signature) return;
    platforms[key] = {
      signature,
      url: `https://github.com/${repo}/releases/download/${encodeURIComponent(tagName)}/${encodeURIComponent(filename)}`,
    };
  };

  const findSignedAsset = (pattern) => {
    for (const f of files) {
      if (!f.endsWith('.sig') && pattern.test(f) && files.has(`${f}.sig`)) {
        return f;
      }
    }
    return null;
  };

  // macOS Universal (covers both Apple Silicon and Intel Macs)
  const macUniversalTar = findSignedAsset(/_universal\.app\.tar\.gz$/);
  for (const key of [
    'darwin-aarch64',
    'darwin-x86_64',
    'darwin-universal',
    'darwin-aarch64-app',
    'darwin-x86_64-app',
    'darwin-universal-app',
  ]) {
    attach(key, macUniversalTar);
  }

  // Windows x64
  const winX64Nsis = findSignedAsset(/_x64-setup\.exe$/);
  const winX64Msi = findSignedAsset(/_x64.*\.msi$/);
  attach('windows-x86_64', winX64Nsis || winX64Msi);
  attach('windows-x86_64-nsis', winX64Nsis);
  attach('windows-x86_64-msi', winX64Msi);

  // Windows ARM64
  const winArm64Nsis = findSignedAsset(/(?:_arm64|_aarch64)-setup\.exe$/);
  const winArm64Msi = findSignedAsset(/(?:_arm64|_aarch64).*\.msi$/);
  attach('windows-aarch64', winArm64Nsis || winArm64Msi);
  attach('windows-aarch64-nsis', winArm64Nsis);
  attach('windows-aarch64-msi', winArm64Msi);

  // Linux x86_64
  const linuxX64AppImage = findSignedAsset(/(?:_amd64|_x86_64)\.AppImage$/);
  const linuxX64Deb = findSignedAsset(/_amd64\.deb$/);
  const linuxX64Rpm = findSignedAsset(/\.x86_64\.rpm$/);
  attach('linux-x86_64', linuxX64AppImage || linuxX64Deb || linuxX64Rpm);
  attach('linux-x86_64-appimage', linuxX64AppImage);
  attach('linux-x86_64-deb', linuxX64Deb);
  attach('linux-x86_64-rpm', linuxX64Rpm);

  // Linux ARM64
  const linuxArm64AppImage = findSignedAsset(/(?:_aarch64|_arm64)\.AppImage$/);
  const linuxArm64Deb = findSignedAsset(/(?:_arm64|_aarch64)\.deb$/);
  const linuxArm64Rpm = findSignedAsset(/\.aarch64\.rpm$/);
  attach('linux-aarch64', linuxArm64AppImage || linuxArm64Deb || linuxArm64Rpm);
  attach('linux-aarch64-appimage', linuxArm64AppImage);
  attach('linux-aarch64-deb', linuxArm64Deb);
  attach('linux-aarch64-rpm', linuxArm64Rpm);

  return {
    version: tagName.replace(/^(?:wildcat-studio-)?v/, ''),
    notes: notes?.trim() || 'Wildcat Studio desktop release.',
    pub_date: new Date().toISOString(),
    platforms,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [, , assetsDir = 'release-assets', repo, tagName, notesPath, outPath = join(assetsDir, 'latest.json')] = process.argv;
  if (!repo || !tagName) {
    console.error('Usage: generate-updater-manifest.mjs <assetsDir> <owner/repo> <tagName> [notesPath] [outPath]');
    process.exit(1);
  }
  const notes = notesPath && existsSync(notesPath) ? readFileSync(notesPath, 'utf8') : '';
  const manifest = buildUpdaterManifest({ assetsDir, repo, tagName, notes });
  const platformCount = Object.keys(manifest.platforms).length;
  if (platformCount === 0) {
    console.error(`No signed updater assets found in ${assetsDir}`);
    process.exit(1);
  }
  writeFileSync(outPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`Generated ${outPath} with ${platformCount} platform mappings:`, Object.keys(manifest.platforms).join(', '));
}
