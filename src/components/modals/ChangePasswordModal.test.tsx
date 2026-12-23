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
import React from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { ChangePasswordModal } from './ChangePasswordModal';

describe('ChangePasswordModal Component', () => {
  beforeEach(() => {
    window.api = {
      ...window.api,
      changePassword: vi.fn().mockResolvedValue({ success: true, message: 'Password changed!' }),
      getRecoveryCode: vi
        .fn()
        .mockResolvedValue('test-recovery-code-64-characters-long-example-1234567890abcdef'),
    } as any;
  });

  test('renders modal when open', async () => {
    render(<ChangePasswordModal isOpen={true} onClose={() => {}} />);
    await waitFor(() => {
      expect(screen.getByText('Change Master Password')).toBeDefined();
      expect(screen.getByPlaceholderText('Enter current password')).toBeDefined();
      expect(screen.getByPlaceholderText('At least 8 characters')).toBeDefined();
      expect(screen.getByPlaceholderText('Re-enter new password')).toBeDefined();
    });
  });

  test('validates minimum password length and matching passwords', async () => {
    render(<ChangePasswordModal isOpen={true} onClose={() => {}} />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter current password')).toBeDefined();
    });

    const currentInput = screen.getByPlaceholderText('Enter current password');
    const newInput = screen.getByPlaceholderText('At least 8 characters');
    const confirmInput = screen.getByPlaceholderText('Re-enter new password');
    const submitBtn = screen.getByRole('button', { name: /update password/i });

    // Short password (< 8 chars)
    fireEvent.change(currentInput, { target: { value: 'oldPass123' } });
    fireEvent.change(newInput, { target: { value: 'short' } });
    fireEvent.change(confirmInput, { target: { value: 'short' } });
    expect(submitBtn).toBeDisabled();

    // Mismatched passwords
    fireEvent.change(newInput, { target: { value: 'ValidPass123' } });
    fireEvent.change(confirmInput, { target: { value: 'DifferentPass123' } });
    expect(submitBtn).toBeDisabled();
    expect(screen.getByText('Passwords do not match')).toBeDefined();

    // Matching valid passwords (>= 8 chars)
    fireEvent.change(confirmInput, { target: { value: 'ValidPass123' } });
    expect(submitBtn).not.toBeDisabled();
    expect(screen.getByText('Passwords match')).toBeDefined();
  });

  test('submits password change and triggers API', async () => {
    render(<ChangePasswordModal isOpen={true} onClose={() => {}} />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter current password')).toBeDefined();
    });

    fireEvent.change(screen.getByPlaceholderText('Enter current password'), {
      target: { value: 'currentPass123' },
    });
    fireEvent.change(screen.getByPlaceholderText('At least 8 characters'), {
      target: { value: 'newSecurePass456' },
    });
    fireEvent.change(screen.getByPlaceholderText('Re-enter new password'), {
      target: { value: 'newSecurePass456' },
    });

    const submitBtn = screen.getByRole('button', { name: /update password/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(window.api.changePassword).toHaveBeenCalledWith(
        'currentPass123',
        'newSecurePass456',
        false
      );
    });
  });

  test('displays error message if changePassword fails', async () => {
    window.api.changePassword = vi
      .fn()
      .mockResolvedValue({ success: false, error: 'Current password is incorrect.' });

    render(<ChangePasswordModal isOpen={true} onClose={() => {}} />);

    fireEvent.change(screen.getByPlaceholderText('Enter current password'), {
      target: { value: 'wrongOldPass' },
    });
    fireEvent.change(screen.getByPlaceholderText('At least 8 characters'), {
      target: { value: 'newSecurePass456' },
    });
    fireEvent.change(screen.getByPlaceholderText('Re-enter new password'), {
      target: { value: 'newSecurePass456' },
    });

    const submitBtn = screen.getByRole('button', { name: /update password/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Current password is incorrect.')).toBeDefined();
    });
  });

  test('submits with regenerateKey option and displays new recovery key screen', async () => {
    window.api.changePassword = vi.fn().mockResolvedValue({
      success: true,
      newRecoveryCode: 'brand-new-64-character-recovery-code-1234567890abcdef1234567890abcdef',
    });

    render(<ChangePasswordModal isOpen={true} onClose={() => {}} />);

    fireEvent.change(screen.getByPlaceholderText('Enter current password'), {
      target: { value: 'currentPass123' },
    });
    fireEvent.change(screen.getByPlaceholderText('At least 8 characters'), {
      target: { value: 'newSecurePass456' },
    });
    fireEvent.change(screen.getByPlaceholderText('Re-enter new password'), {
      target: { value: 'newSecurePass456' },
    });

    // Check regenerate key box
    const checkbox = screen.getByLabelText(/also generate a new recovery key/i);
    fireEvent.click(checkbox);

    const submitBtn = screen.getByRole('button', { name: /update & re-key/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(window.api.changePassword).toHaveBeenCalledWith(
        'currentPass123',
        'newSecurePass456',
        true
      );
      expect(screen.getByText('Password Updated & Vault Re-Keyed!')).toBeDefined();
      expect(
        screen.getByText('brand-new-64-character-recovery-code-1234567890abcdef1234567890abcdef')
      ).toBeDefined();
    });
  });
});
