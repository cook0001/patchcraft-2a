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
import { RecoveryKeyModal } from './RecoveryKeyModal';

describe('RecoveryKeyModal Component', () => {
  beforeEach(() => {
    window.api = {
      ...window.api,
      getRecoveryCode: vi
        .fn()
        .mockResolvedValue('test-64-character-recovery-code-abcdef1234567890abcdef1234567890'),
      regenerateRecoveryKey: vi.fn().mockResolvedValue({
        success: true,
        newRecoveryCode: 'new-regenerated-64-character-recovery-code-9876543210fedcba9876543210',
      }),
    } as any;
  });

  test('renders recovery key when open', async () => {
    render(<RecoveryKeyModal isOpen={true} onClose={() => {}} />);
    expect(screen.getByText('Emergency Recovery Key')).toBeDefined();

    await waitFor(() => {
      expect(
        screen.getByText('test-64-character-recovery-code-abcdef1234567890abcdef1234567890')
      ).toBeDefined();
    });

    expect(screen.getByText('Copy Recovery Key')).toBeDefined();
    expect(screen.getByText('Download .txt Backup')).toBeDefined();
  });

  test('opens regenerate confirmation and submits current password to re-key', async () => {
    render(<RecoveryKeyModal isOpen={true} onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Regenerate Key')).toBeDefined();
    });

    fireEvent.click(screen.getByText('Regenerate Key'));

    expect(screen.getByText('Confirm Vault Re-Keying')).toBeDefined();
    const passInput = screen.getByPlaceholderText('Master Password');
    fireEvent.change(passInput, { target: { value: 'myPassword123' } });

    const confirmBtn = screen.getByText('Confirm & Re-Key');
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(window.api.regenerateRecoveryKey).toHaveBeenCalledWith('myPassword123');
      expect(screen.getByText('Vault Re-Keyed Successfully!')).toBeDefined();
      expect(
        screen.getByText('new-regenerated-64-character-recovery-code-9876543210fedcba9876543210')
      ).toBeDefined();
    });
  });
});
