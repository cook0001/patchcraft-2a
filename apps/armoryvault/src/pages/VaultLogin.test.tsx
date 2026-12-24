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

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockWindowApi } from '../testUtils';
import { VaultLogin } from './VaultLogin';

describe('VaultLogin v4 Authentication and Legacy Migration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockWindowApi();
  });

  it('validates password length and confirmation during new v4 vault setup', async () => {
    const onUnlocked = vi.fn();
    render(<VaultLogin isSetup={false} onUnlocked={onUnlocked} />);

    fireEvent.change(screen.getByPlaceholderText('Minimum 8 characters'), {
      target: { value: 'short' },
    });
    fireEvent.change(screen.getByPlaceholderText('Confirm master password'), {
      target: { value: 'short' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Encrypted Vault/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/at least 8 characters/i);
    expect(window.api.setupVault).not.toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText('Minimum 8 characters'), {
      target: { value: 'StrongPass123!' },
    });
    fireEvent.change(screen.getByPlaceholderText('Confirm master password'), {
      target: { value: 'MismatchPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Encrypted Vault/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/do not match/i);
    expect(window.api.setupVault).not.toHaveBeenCalled();
  });

  it('creates a v4 vault, reveals recovery key, and proceeds on continue', async () => {
    const recoveryHex = 'a'.repeat(64);
    window.api.setupVault = vi.fn().mockResolvedValue(recoveryHex);
    const onUnlocked = vi.fn();

    render(<VaultLogin isSetup={false} onUnlocked={onUnlocked} />);

    fireEvent.change(screen.getByPlaceholderText('Minimum 8 characters'), {
      target: { value: 'StrongPass123!' },
    });
    fireEvent.change(screen.getByPlaceholderText('Confirm master password'), {
      target: { value: 'StrongPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Encrypted Vault/i }));

    await waitFor(() => {
      expect(window.api.setupVault).toHaveBeenCalledWith('StrongPass123!');
    });

    expect(await screen.findByText(/Save Your Recovery Key/i)).toBeInTheDocument();
    expect(screen.queryByText(recoveryHex)).not.toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Reveal recovery key'));
    expect(screen.getByText(recoveryHex)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Continue to Vault/i }));
    expect(onUnlocked).toHaveBeenCalledTimes(1);
  });

  it('offers one-way legacy v2/v3 migration when a legacy vault is detected', async () => {
    const recoveryHex = 'b'.repeat(64);
    window.api.migrateLegacyVault = vi.fn().mockResolvedValue(recoveryHex);
    const onUnlocked = vi.fn();

    render(<VaultLogin isSetup={false} hasLegacyVault={true} onUnlocked={onUnlocked} />);

    expect(screen.getByText(/Legacy v2\/v3 vault detected/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Migrate Legacy Vault/i }));

    fireEvent.change(screen.getByPlaceholderText('Legacy password'), {
      target: { value: 'OldV3Password!' },
    });
    fireEvent.change(screen.getByPlaceholderText('Choose a strong password'), {
      target: { value: 'NewV4StrongPass!' },
    });
    fireEvent.change(screen.getByPlaceholderText('Re-enter password'), {
      target: { value: 'NewV4StrongPass!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Migrate & Upgrade to v4/i }));

    await waitFor(() => {
      expect(window.api.migrateLegacyVault).toHaveBeenCalledWith(
        'OldV3Password!',
        false,
        'NewV4StrongPass!'
      );
    });

    expect(await screen.findByText(/Save Your Recovery Key/i)).toBeInTheDocument();
  });

  it('handles unlock failure and supports switching to recovery key unlock', async () => {
    window.api.unlockVault = vi.fn().mockResolvedValue(false);
    window.api.unlockWithRecoveryCode = vi.fn().mockResolvedValue(true);
    const onUnlocked = vi.fn();

    render(<VaultLogin isSetup={true} onUnlocked={onUnlocked} />);

    fireEvent.change(screen.getByPlaceholderText('Enter master password'), {
      target: { value: 'WrongPassword' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Unlock Vault/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Incorrect master password/i);
    expect(onUnlocked).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Unlock with Recovery Key/i }));
    fireEvent.change(screen.getByPlaceholderText('64-character hex recovery key'), {
      target: { value: 'c'.repeat(64) },
    });
    fireEvent.click(screen.getByRole('button', { name: /Unlock Vault/i }));

    await waitFor(() => {
      expect(window.api.unlockWithRecoveryCode).toHaveBeenCalledWith('c'.repeat(64));
      expect(onUnlocked).toHaveBeenCalledTimes(1);
    });
  });
});
