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

function isWindowsRuntime(): boolean {
  if (typeof window !== 'undefined' && typeof window.api?.getPlatform === 'function') {
    const plat = window.api.getPlatform();
    if (plat === 'win32' || plat === 'windows') return true;
    if (plat === 'darwin' || plat === 'linux') return false;
  }
  if (typeof navigator !== 'undefined') {
    const ua = `${navigator.platform || ''} ${navigator.userAgent || ''}`.toLowerCase();
    return ua.includes('win');
  }
  return false;
}

/**
 * Formats image paths into local-file:// (or http://local-file.localhost on Windows WebView2)
 * URIs with optional thumbnail query parameters.
 * When isThumb is true, requests ?thumb=1 so the Rust protocol handler serves the
 * encrypted thumbnail instead of decrypting the full-resolution image.
 */
export const getLocalImageUrl = (path?: string | null, isThumb = false): string => {
  if (!path) return '';
  let url = path.trim();

  // If already a remote URL or data/blob URI, return as-is
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url;
  }

  // Strip redundant local-file:// and file:// prefixes and normalize backslashes
  url = url.replace(/^local-file:\/\/localhost\/?/i, '');
  url = url.replace(/^local-file:\/+/i, '');
  url = url.replace(/^file:\/\/localhost\/?/i, '');
  url = url.replace(/^file:\/+/i, '');
  url = url.replace(/\\/g, '/');

  // Ensure leading slash for Unix paths, preserve Windows drive prefix (e.g. C:/...)
  if (!url.startsWith('/') && !/^[a-zA-Z]:\//.test(url)) {
    url = `/${url}`;
  }

  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  const encodedPath = normalizedPath
    .split('/')
    .map((seg, idx) => (idx === 1 && /^[a-zA-Z]:$/.test(seg) ? seg : encodeURIComponent(seg)))
    .join('/');

  const origin = isWindowsRuntime()
    ? 'http://local-file.localhost'
    : 'local-file://localhost';
  const base = `${origin}${encodedPath}`;
  return isThumb ? `${base}?thumb=1` : base;
};
