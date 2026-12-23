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
// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    #[cfg(target_os = "linux")]
    {
        // WebKitGTK 2.42+ on Linux can encounter heap corruption / DMA-BUF crashes with certain GPUs/drivers.
        // Disabling the DMA-BUF renderer prevents WebKitWebProcess crashes ("free(): corrupted unsorted chunks").
        if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none() {
            // SAFETY: Called at the very start of main before any secondary threads are spawned.
            unsafe {
                std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
            }
        }
    }

    armoryvault_desktop_tauri_lib::run()
}
