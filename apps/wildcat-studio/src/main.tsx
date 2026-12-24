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

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// Production Security Lockdown: Prevent inspecting, viewing source, and DevTools
if (import.meta.env.PROD) {
  // Disable right-click context menu (blocks "Inspect Element")
  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
  });

  // Block DevTools keyboard shortcuts (F12, Cmd+Option+I/J/C, Ctrl+Shift+I/J/C, Cmd/Ctrl+U)
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "F12" ||
      ((e.ctrlKey || e.metaKey) && e.shiftKey && ["I", "J", "C", "i", "j", "c"].includes(e.key)) ||
      ((e.ctrlKey || e.metaKey) && (e.key === "u" || e.key === "U"))
    ) {
      e.preventDefault();
      e.stopPropagation();
    }
  });
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
