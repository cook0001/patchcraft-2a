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

import { Undo2, X } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';

interface UndoToastItem {
  id: string;
  message: string;
  onUndo: () => void;
  durationMs?: number;
}

interface UndoToastContextType {
  showUndo: (message: string, onUndo: () => void, durationMs?: number) => void;
}

const UndoToastContext = React.createContext<UndoToastContextType | null>(null);

export const useUndoToast = (): UndoToastContextType => {
  const ctx = React.useContext(UndoToastContext);
  if (!ctx) {
    return {
      showUndo: () => {},
    };
  }
  return ctx;
};

/**
 * UndoToastProvider renders a timed toast with an "Undo" button.
 * When a deletion is soft-executed, the caller provides:
 *  - A message to display (e.g., "Firearm deleted")
 *  - An onUndo callback that restores the deleted entity
 *  - An optional duration (default: 10 seconds)
 *
 * After the timer expires the toast dismisses and the deletion is permanent.
 */
export const UndoToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<UndoToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const showUndo = useCallback((message: string, onUndo: () => void, durationMs = 10000) => {
    const id = `undo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const item: UndoToastItem = { id, message, onUndo, durationMs };

    setToasts((prev) => [...prev, item]);

    // Auto-dismiss after duration
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      timersRef.current.delete(id);
    }, durationMs);

    timersRef.current.set(id, timer);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  const handleUndo = (toast: UndoToastItem) => {
    toast.onUndo();
    dismiss(toast.id);
  };

  return (
    <UndoToastContext.Provider value={{ showUndo }}>
      {children}

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="undo-toast-stack">
          {toasts.map((toast) => (
            <div key={toast.id} className="undo-toast">
              <span className="undo-toast-message">{toast.message}</span>
              <button className="undo-toast-btn" onClick={() => handleUndo(toast)}>
                <Undo2 size={14} />
                Undo
              </button>
              <button
                className="undo-toast-close"
                onClick={() => dismiss(toast.id)}
                title="Dismiss"
              >
                <X size={14} />
              </button>
              <div
                className="undo-toast-progress"
                style={{
                  animationDuration: `${toast.durationMs || 10000}ms`,
                }}
              />
            </div>
          ))}
        </div>
      )}
    </UndoToastContext.Provider>
  );
};
