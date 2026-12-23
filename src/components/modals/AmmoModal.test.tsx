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
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AmmoModal } from './AmmoModal';

describe('AmmoModal Regression Tests', () => {
  const storageLocations = [
    {
      id: 3,
      name: '9mm Ammo Can',
      type: 'AmmoCan' as const,
      firearmIds: [],
      accessoryIds: [],
      ammoIds: [42],
      componentIds: [],
    },
  ];

  beforeEach(() => {
    window.api = {
      ...window.api,
      getSkus: vi.fn().mockResolvedValue({}),
      lookupUPC: vi.fn(),
    } as any;
  });

  test('initializes count to 0 in isAddingStockMode and hydrates storageLocationId when editing', () => {
    const editingAmmo = {
      id: 42,
      type: 'factory' as const,
      caliber: '9mm Luger',
      manufacturer: 'Federal',
      count: 500,
    };

    render(
      <AmmoModal
        isOpen={true}
        onClose={() => {}}
        onSave={vi.fn()}
        editingAmmo={editingAmmo as any}
        isAddingStockMode={true}
        storageLocations={storageLocations}
        ammoList={[editingAmmo as any]}
      />
    );

    expect(screen.getByText('Rounds to Add *')).toBeDefined();
    const numInput = screen.getByPlaceholderText('e.g. 500') as HTMLInputElement;
    expect(numInput.value).toBe('0');
    const storageSelect = document.body.querySelector(
      'select[name="storageLocationId"]'
    ) as HTMLSelectElement;
    expect(storageSelect).not.toBeNull();
    expect(storageSelect.value).toBe('3');
  });

  test('accepts initialData when opening in add mode', () => {
    render(
      <AmmoModal
        isOpen={true}
        onClose={() => {}}
        onSave={vi.fn()}
        editingAmmo={null}
        initialData={{ caliber: '.308 Win', manufacturer: 'Hornady', count: 20 }}
        storageLocations={storageLocations}
        ammoList={[]}
      />
    );

    expect(screen.getByDisplayValue('.308 Win')).toBeDefined();
    expect(screen.getByDisplayValue('Hornady')).toBeDefined();
    expect(screen.getByDisplayValue('20')).toBeDefined();
  });

  test('closes on Escape key press', () => {
    const onClose = vi.fn();
    render(
      <AmmoModal
        isOpen={true}
        onClose={onClose}
        onSave={vi.fn()}
        editingAmmo={null}
        storageLocations={storageLocations}
        ammoList={[]}
      />
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
