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
/**
 * @vitest-environment jsdom
 */

import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { ReloadingComponent } from '../types';
import { ReloadingComponents } from './ReloadingComponents';

describe('ReloadingComponents Powder Multi-Unit Telemetry', () => {
  const mockComponents: ReloadingComponent[] = [
    {
      id: 1,
      type: 'Powder',
      manufacturer: 'Hodgdon',
      name: 'Varget',
      quantity: 1.5,
      weightUnit: 'lbs',
      cost: 65.0,
      usageTags: ['Rifle'],
    },
    {
      id: 2,
      type: 'Powder',
      manufacturer: 'Alliant',
      name: 'Sport Pistol',
      quantity: 8,
      weightUnit: 'oz',
      cost: 28.0,
      usageTags: ['Pistol'],
    },
  ];

  beforeEach(() => {
    window.api = {
      ...window.api,
      getComponents: vi.fn().mockResolvedValue(mockComponents),
      deleteComponent: vi.fn().mockResolvedValue(true),
    } as any;
  });

  test('displays multi-unit weight breakdown on powder cards', async () => {
    render(
      <MemoryRouter>
        <ReloadingComponents />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Reloading Supplies')).toBeDefined();
      expect(screen.getByText(/Hodgdon Varget/i)).toBeDefined();
    });

    // 1.5 lbs = 24 oz = 10,500 gr
    expect(screen.getByText(/1.5 lbs • 24 oz • 10,500 gr/i)).toBeDefined();

    // 8 oz = 0.5 lbs = 3,500 gr
    expect(screen.getByText(/0.5 lbs • 8 oz • 3,500 gr/i)).toBeDefined();

    // Header total powder: 1.5 lbs + 0.5 lbs = 2.0 lbs (32 oz / 14,000 gr)
    expect(screen.getByText('Total Powder in Stock')).toBeDefined();
    expect(screen.getByText(/2 lbs/i)).toBeDefined();
    expect(screen.getByText(/32 oz \/ 14,000 gr/i)).toBeDefined();
  });
});
