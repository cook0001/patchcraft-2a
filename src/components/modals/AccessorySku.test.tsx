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
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AccessoryModal } from './AccessoryModal';

describe('AccessoryModal Custom SKU Integration', () => {
  beforeEach(() => {
    window.api = {
      ...window.api,
      getSkus: vi.fn().mockResolvedValue({
        'APX-EXT-100': {
          category: 'accessory',
          accessoryType: 'Other',
          manufacturer: 'Apex Tactical',
          model: 'Failure Resistant Extractor',
          caliber: '9mm / Glock Gen 5',
          value: 59.95,
          notes: 'Melonite finish',
        },
      }),
      lookupUPC: vi.fn(),
      getAccessories: vi.fn().mockResolvedValue([]),
      addAccessory: vi.fn().mockResolvedValue(1),
      updateAccessory: vi.fn().mockResolvedValue(1),
      saveSkus: vi.fn().mockResolvedValue(true),
    } as any;
  });

  test('auto-fills accessory details when custom SKU is looked up', async () => {
    render(
      <MemoryRouter>
        <AccessoryModal
          isOpen={true}
          onClose={() => {}}
          onSave={() => {}}
          editingId={null}
          firearms={[]}
        />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText('Scan or type UPC...');
    fireEvent.change(input, { target: { value: 'APX-EXT-100' } });

    const lookupBtn = screen.getByText('Lookup');
    fireEvent.click(lookupBtn);

    await waitFor(() => {
      expect(screen.getByDisplayValue('Apex Tactical')).toBeDefined();
      expect(screen.getByDisplayValue('Failure Resistant Extractor')).toBeDefined();
      expect(screen.getByDisplayValue('59.95')).toBeDefined();
      expect(screen.getByText(/Custom SKU "APX-EXT-100" matched and loaded!/i)).toBeDefined();
    });
  });

  test('unwraps lookupUPC items[0] responses and updates mounts without mutating initialData', async () => {
    const initialMounts = [{ firearmId: 1, quantity: 1 }];
    const initialData = {
      type: 'Optic' as const,
      manufacturer: 'Trijicon',
      model: 'RMR',
      quantity: 2,
      mounts: initialMounts,
    };

    (window.api.lookupUPC as any).mockResolvedValueOnce({
      items: [
        {
          title: 'Trijicon RMR Type 2 3.25 MOA Red Dot Sight',
          description: 'Ruggedized miniature reflex optic sight',
          lowest_recorded_price: 499.99,
        },
      ],
    });

    const { unmount } = render(
      <MemoryRouter>
        <AccessoryModal
          isOpen={true}
          onClose={() => {}}
          onSave={() => {}}
          editingId={5}
          initialData={initialData}
          firearms={[
            { id: 1, make: 'Glock', model: '19', caliber: '9mm' } as any,
            { id: 2, make: 'Sig', model: 'P320', caliber: '9mm' } as any,
          ]}
        />
      </MemoryRouter>
    );

    const qtyInput = screen.getByDisplayValue('1');
    fireEvent.change(qtyInput, { target: { value: '2' } });
    expect(initialMounts[0].quantity).toBe(1);
    unmount();

    render(
      <MemoryRouter>
        <AccessoryModal
          isOpen={true}
          onClose={() => {}}
          onSave={() => {}}
          editingId={null}
          firearms={[]}
        />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText('Scan or type UPC...');
    fireEvent.change(input, { target: { value: '719307614338' } });
    fireEvent.click(screen.getByText('Lookup'));

    await waitFor(() => {
      expect(screen.getByText(/Accessory identified and auto-populated/i)).toBeDefined();
    });
  });
});
