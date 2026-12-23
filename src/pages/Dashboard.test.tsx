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
import { describe, expect, test } from 'vitest';
import { Dashboard } from './Dashboard';

describe('Dashboard Component', () => {
  test('renders dashboard heading', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('Inventory Dashboard')).toBeDefined();
    });
  });

  test('loads and displays firearms from mock API', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    // Wait for the mock data to appear
    await waitFor(() => {
      expect(screen.getByText('Glock')).toBeDefined();
      expect(screen.getByText('19 Gen 5')).toBeDefined();
      expect(screen.getByText('GLK12345')).toBeDefined();
    });
  });

  test('renders Storage & Physical Security Overview and container badge on firearm card', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Storage & Physical Security Overview')).toBeDefined();
      expect(screen.getAllByText('Liberty Safe').length).toBeGreaterThan(0);
      expect(screen.getByText('Valuations Visible')).toBeDefined();
    });
  });

  test('does not tag modern NRA-graded firearms as C&R, but tags explicit C&R firearm types', async () => {
    window.api.getFirearms = async () => [
      {
        id: 10,
        make: 'Ruger',
        model: 'Super Blackhawk',
        serial_number: '88-12345',
        caliber: '.44 Magnum',
        firearm_type: 'Revolver',
        condition: 'NRA Excellent (98-100%)',
        is_sold: false,
      } as any,
      {
        id: 11,
        make: 'Springfield',
        model: 'M1 Garand',
        serial_number: '1234567',
        caliber: '.30-06 Springfield',
        firearm_type: 'Curio & Relic (C&R) Rifle',
        condition: 'CMP Service Grade',
        is_sold: false,
      } as any,
    ];

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Super Blackhawk')).toBeDefined();
      expect(screen.getByText('M1 Garand')).toBeDefined();
    });

    // Exactly one C&R card badge (on M1 Garand, NOT on Ruger Super Blackhawk)
    const crBadges = document.querySelectorAll('.status-badge');
    const crTexts = Array.from(crBadges)
      .map((el) => el.textContent?.trim())
      .filter((t) => t === 'C&R');
    expect(crTexts).toHaveLength(1);
  });
});
