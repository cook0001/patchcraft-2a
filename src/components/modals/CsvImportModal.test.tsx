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
import { CsvImportModal } from './CsvImportModal';

describe('CsvImportModal Component', () => {
  beforeEach(() => {
    window.api = {
      ...window.api,
      getFirearms: vi.fn().mockResolvedValue([]),
      getAmmo: vi.fn().mockResolvedValue([]),
      getComponents: vi.fn().mockResolvedValue([]),
      getAccessories: vi.fn().mockResolvedValue([]),
      importFirearmsBatch: vi.fn().mockResolvedValue({ insertedCount: 1, updatedCount: 0 }),
      importAmmoBatch: vi.fn().mockResolvedValue({ insertedCount: 1, updatedCount: 0 }),
      importComponentsBatch: vi.fn().mockResolvedValue({ insertedCount: 1 }),
      importAccessoriesBatch: vi.fn().mockResolvedValue({ insertedCount: 1 }),
      selectCSVFile: vi.fn().mockResolvedValue({
        name: 'test_guns.csv',
        path: '/mock/test_guns.csv',
        content: 'Manufacturer,Model,Serial,Caliber,Cost\nBeretta,92FS,BER12345,9mm,$650.00',
      }),
    } as any;
  });

  test('renders step 1 when open and triggers native file picker on browse', async () => {
    const onClose = vi.fn();
    render(<CsvImportModal isOpen={true} onClose={onClose} />);

    expect(screen.getByText('Import Inventory from CSV')).toBeInTheDocument();
    expect(screen.getByText('Drop your CSV or TSV file here')).toBeInTheDocument();

    const browseBtn = screen.getByText('Browse File...');
    fireEvent.click(browseBtn);

    await waitFor(() => {
      expect(window.api.selectCSVFile).toHaveBeenCalled();
    });

    // Should transition to step 2
    await waitFor(() => {
      expect(
        screen.getByText('Column Mapping (CSV Header → ArmoryVault Field)')
      ).toBeInTheDocument();
      expect(screen.getByText('Beretta')).toBeInTheDocument();
      expect(screen.getByText('92FS')).toBeInTheDocument();
      expect(screen.getByText('BER12345')).toBeInTheDocument();
    });
  });

  test('executes batch import and transitions to complete step', async () => {
    const onClose = vi.fn();
    const onComplete = vi.fn();

    render(<CsvImportModal isOpen={true} onClose={onClose} onImportComplete={onComplete} />);

    fireEvent.click(screen.getByText('Browse File...'));

    await waitFor(() => {
      expect(screen.getByText('Import 1 Records')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Import 1 Records'));

    await waitFor(() => {
      expect(window.api.importFirearmsBatch).toHaveBeenCalled();
      expect(screen.getByText('Import Completed Successfully!')).toBeInTheDocument();
    });

    const doneBtn = screen.getByText('Done');
    fireEvent.click(doneBtn);
    expect(onClose).toHaveBeenCalled();
  });
});
