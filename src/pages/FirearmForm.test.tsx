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
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test } from 'vitest';
import { FirearmForm } from './FirearmForm';

describe('FirearmForm Component', () => {
  test('renders form fields', async () => {
    render(
      <MemoryRouter>
        <FirearmForm />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Make')).toBeDefined();
      expect(screen.getByLabelText('Model')).toBeDefined();
      expect(screen.getAllByRole('button', { name: /save firearm/i }).length).toBeGreaterThan(0);
    });
  });

  test('submits form with correct data', async () => {
    render(
      <MemoryRouter>
        <FirearmForm />
      </MemoryRouter>
    );

    const makeInput = screen.getByLabelText('Make');
    const modelInput = screen.getByLabelText('Model');

    await userEvent.type(makeInput, 'Smith & Wesson');
    await userEvent.type(modelInput, 'M&P 9');

    const submitBtns = screen.getAllByRole('button', { name: /save firearm/i });
    fireEvent.click(submitBtns[0]);

    await waitFor(() => {
      expect(window.api.addFirearm).toHaveBeenCalledWith(
        expect.objectContaining({
          make: 'Smith & Wesson',
          model: 'M&P 9',
        })
      );
    });
  });

  test('submits vintage and collectible firearm with C&R type and condition', async () => {
    render(
      <MemoryRouter>
        <FirearmForm />
      </MemoryRouter>
    );

    const makeInput = screen.getByLabelText('Make');
    const modelInput = screen.getByLabelText('Model');
    const caliberInput = screen.getByLabelText('Caliber');
    const typeInput = screen.getByLabelText('Type');
    const conditionInput = screen.getByLabelText('Condition');

    fireEvent.change(makeInput, { target: { value: 'Winchester' } });
    fireEvent.change(modelInput, { target: { value: 'Model 1895' } });
    fireEvent.change(caliberInput, { target: { value: '.30-06 Springfield' } });
    fireEvent.change(typeInput, { target: { value: 'Curio & Relic (C&R) Rifle' } });
    fireEvent.change(conditionInput, { target: { value: 'NRA Fine (90-95%)' } });

    const submitBtns = screen.getAllByRole('button', { name: /save firearm/i });
    fireEvent.click(submitBtns[0]);

    await waitFor(() => {
      expect(window.api.addFirearm).toHaveBeenCalledWith(
        expect.objectContaining({
          make: 'Winchester',
          model: 'Model 1895',
          caliber: '.30-06 Springfield',
          firearm_type: 'Curio & Relic (C&R) Rifle',
          condition: 'NRA Fine (90-95%)',
        })
      );
    });
  }, 15000);
});
