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

import { OBTNode } from '../types/ballistics';

/**
 * Chris Long's Optimal Barrel Time (OBT) acoustic stress-wave reflection model.
 * Computes target muzzle-exit times (ms) for barrel length L (inches) and nodes 1..7:
 *   OBT = (A * N + B) * L + C * N + D
 * using Chris Long's odd/even node coefficients (24" nodes: 0.8160 ms .. 1.4343 ms).
 */
export function calculateOBTTimeMs(barrelLengthInches: number, nodeNumber: number): number {
  const L = Math.max(4, Number.isFinite(barrelLengthInches) ? barrelLengthInches : 24);
  const N = Math.max(1, Math.round(nodeNumber));
  const isOdd = N % 2 === 1;

  const A = isOdd ? 4.42642857e-3 : 4.40803571e-3;
  const B = isOdd ? 2.84942857e-2 : 2.68380952e-2;
  const C = isOdd ? -3.18785714e-3 : -2.4014881e-3;
  const D = isOdd ? 2.91180952e-2 : 4.39015873e-2;

  return (A * N + B) * L + C * N + D;
}

export function calculateOBTNodes(barrelLengthInches: number, currentBarrelTimeMs: number): OBTNode[] {
  const nodes: OBTNode[] = [];

  for (let n = 1; n <= 7; n++) {
    const targetTime = Number(calculateOBTTimeMs(barrelLengthInches, n).toFixed(4));
    const delta = Number((currentBarrelTimeMs - targetTime).toFixed(4));
    const absDelta = Math.abs(delta);

    let status: 'exact' | 'near' | 'off' = 'off';
    if (absDelta <= 0.015) {
      status = 'exact';
    } else if (absDelta <= 0.04) {
      status = 'near';
    }

    nodes.push({
      node_number: n,
      target_time_ms: targetTime,
      delta_ms: delta,
      status,
    });
  }

  return nodes;
}

export function findNearestOBTNode(nodes: OBTNode[]): OBTNode | null {
  if (nodes.length === 0) return null;
  return nodes.reduce((prev, curr) =>
    Math.abs(curr.delta_ms) < Math.abs(prev.delta_ms) ? curr : prev
  );
}
