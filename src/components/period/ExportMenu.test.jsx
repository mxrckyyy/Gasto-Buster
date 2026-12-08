/**
 * Gasto Buster — ExportMenu empty-scope safeguard tests (GB-UI-007).
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ExportMenu from './ExportMenu.jsx';
import useExpenseContext from '../../hooks/useExpenseContext.js';
import { saveCsvExport } from '../../lib/export.js';

vi.mock('../../hooks/useExpenseContext.js', () => ({
  default: vi.fn(),
}));

vi.mock('../../lib/export.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    saveCsvExport: vi.fn(),
  };
});

const settings = { currency: 'PHP', locale: 'en-PH', dailyAllowance: 0 };

const periodRange = {
  start: new Date(2026, 5, 1),
  end: new Date(2026, 5, 30),
};

const expense = {
  id: 'tx-1',
  title: 'Lunch',
  amount: 150,
  type: 'expense',
  category: 'food',
  date: '2026-06-10',
  note: '',
};

function renderMenu(props = {}) {
  useExpenseContext.mockReturnValue({ expenses: [], settings });
  return render(
    <ExportMenu
      periodExpenses={[]}
      periodRange={periodRange}
      allExpenses={[]}
      {...props}
    />
  );
}

async function openMenu(user) {
  await user.click(screen.getByRole('button', { name: /export csv/i }));
  expect(screen.getByRole('dialog', { name: /export options/i })).toBeInTheDocument();
}

describe('ExportMenu — empty export safeguards (GB-UI-007)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    saveCsvExport.mockResolvedValue({
      ok: true,
      filename: 'gasto-buster_test.csv',
      destination: 'your device Downloads folder',
      shared: false,
    });
  });

  it('disables period export and shows explanation when selected period is empty', async () => {
    const user = userEvent.setup();
    renderMenu({ periodExpenses: [], allExpenses: [expense] });

    await openMenu(user);

    const periodButton = screen.getByRole('button', { name: /export this period \(csv\)/i });
    expect(periodButton).toBeDisabled();
    expect(
      screen.getByText(/no transactions in this period to export/i)
    ).toBeInTheDocument();
  });

  it('disables both actions and shows explanations when there is no data at all', async () => {
    const user = userEvent.setup();
    renderMenu({ periodExpenses: [], allExpenses: [] });

    await openMenu(user);

    expect(screen.getByRole('button', { name: /export this period \(csv\)/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /export all data \(csv\)/i })).toBeDisabled();
    expect(screen.getByText(/no transactions in this period to export/i)).toBeInTheDocument();
    expect(screen.getByText(/no transactions to export/i)).toBeInTheDocument();
  });

  it('keeps all-data export enabled when period is empty but other data exists', async () => {
    const user = userEvent.setup();
    renderMenu({ periodExpenses: [], allExpenses: [expense] });

    await openMenu(user);

    expect(screen.getByRole('button', { name: /export this period \(csv\)/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /export all data \(csv\)/i })).toBeEnabled();
  });

  it('enables both actions when period and all-data have transactions', async () => {
    const user = userEvent.setup();
    renderMenu({ periodExpenses: [expense], allExpenses: [expense] });

    await openMenu(user);

    expect(screen.getByRole('button', { name: /export this period \(csv\)/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /export all data \(csv\)/i })).toBeEnabled();
  });

  it('does not call saveCsvExport for an empty scope even if invoked', async () => {
    const user = userEvent.setup();
    renderMenu({ periodExpenses: [], allExpenses: [] });

    await openMenu(user);

    fireEvent.click(screen.getByRole('button', { name: /export this period \(csv\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /export all data \(csv\)/i }));

    expect(saveCsvExport).not.toHaveBeenCalled();
  });

  it('exports a non-empty period with the existing filename and CSV content', async () => {
    const user = userEvent.setup();
    saveCsvExport.mockResolvedValue({
      ok: true,
      filename: 'gasto-buster_2026-06-01_2026-06-30.csv',
      destination: 'your device Downloads folder',
      shared: false,
    });

    renderMenu({ periodExpenses: [expense], allExpenses: [expense] });
    await openMenu(user);
    await user.click(screen.getByRole('button', { name: /export this period \(csv\)/i }));

    await waitFor(() => expect(saveCsvExport).toHaveBeenCalledTimes(1));
    const [filename, csv] = saveCsvExport.mock.calls[0];
    expect(filename).toBe('gasto-buster_2026-06-01_2026-06-30.csv');
    expect(csv).toContain('Date,Category,Description,Amount,Currency,Week,Month');
    expect(csv).toContain('Lunch');
    expect(csv).toContain('Food');
  });

  it('exports non-empty all data with the existing filename behavior', async () => {
    const user = userEvent.setup();
    saveCsvExport.mockResolvedValue({
      ok: true,
      filename: 'gasto-buster_all_2026-12-08.csv',
      destination: 'your device Downloads folder',
      shared: false,
    });

    renderMenu({ periodExpenses: [expense], allExpenses: [expense] });
    await openMenu(user);
    await user.click(screen.getByRole('button', { name: /export all data \(csv\)/i }));

    await waitFor(() => expect(saveCsvExport).toHaveBeenCalledTimes(1));
    const [filename, csv] = saveCsvExport.mock.calls[0];
    expect(filename).toMatch(/^gasto-buster_all_\d{4}-\d{2}-\d{2}\.csv$/);
    expect(csv).toContain('Lunch');
  });

  it('prevents duplicate exports while an export is in progress', async () => {
    const user = userEvent.setup();
    let resolveExport;
    saveCsvExport.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveExport = resolve;
        })
    );

    renderMenu({ periodExpenses: [expense], allExpenses: [expense] });
    await openMenu(user);

    await user.click(screen.getByRole('button', { name: /export this period \(csv\)/i }));
    expect(saveCsvExport).toHaveBeenCalledTimes(1);

    // While pending the menu remains open; actions are disabled and guarded.
    expect(screen.getByRole('button', { name: /export this period \(csv\)/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /export all data \(csv\)/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /export all data \(csv\)/i }));
    expect(saveCsvExport).toHaveBeenCalledTimes(1);

    resolveExport({
      ok: true,
      filename: 'gasto-buster_2026-06-01_2026-06-30.csv',
      destination: 'your device Downloads folder',
      shared: false,
    });

    await waitFor(() => expect(saveCsvExport).toHaveBeenCalledTimes(1));
  });
});
