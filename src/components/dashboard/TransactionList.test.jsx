/**
 * Gasto Buster — TransactionList deletion confirmation tests.
 *
 * Covers GB-UI-003: deletion confirmation must use explicit, consequence-clear
 * labels and only delete when the destructive action is chosen.
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TransactionList from './TransactionList.jsx';
import useExpenseContext from '../../hooks/useExpenseContext.js';

vi.mock('../../hooks/useExpenseContext.js', () => ({
  default: vi.fn(),
}));

const deleteExpense = vi.fn();

const sampleExpense = {
  id: 'tx-1',
  title: 'Coffee',
  amount: 150,
  type: 'expense',
  category: 'food',
  date: '2026-06-10',
  note: '',
};

function renderList(overrides = {}) {
  useExpenseContext.mockReturnValue({
    expenses: [sampleExpense],
    settings: { currency: 'PHP', locale: 'en-PH', dailyAllowance: 0 },
    deleteExpense,
    ...overrides,
  });

  return render(<TransactionList onEdit={vi.fn()} />);
}

describe('TransactionList — deletion confirmation (GB-UI-003)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows an explicit confirmation before deleting a transaction', async () => {
    const user = userEvent.setup();
    renderList();

    await user.click(screen.getByRole('button', { name: /delete coffee/i }));

    expect(
      screen.getByText(/delete this transaction\?/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /delete transaction coffee/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /keep transaction coffee/i })
    ).toBeInTheDocument();
    expect(deleteExpense).not.toHaveBeenCalled();
  });

  it('deletes only when the explicit destructive action is chosen', async () => {
    const user = userEvent.setup();
    renderList();

    await user.click(screen.getByRole('button', { name: /delete coffee/i }));
    await user.click(
      screen.getByRole('button', { name: /delete transaction coffee/i })
    );

    expect(deleteExpense).toHaveBeenCalledTimes(1);
    expect(deleteExpense).toHaveBeenCalledWith('tx-1');
  });

  it('does not delete when the user keeps the transaction', async () => {
    const user = userEvent.setup();
    renderList();

    await user.click(screen.getByRole('button', { name: /delete coffee/i }));
    await user.click(
      screen.getByRole('button', { name: /keep transaction coffee/i })
    );

    expect(deleteExpense).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('button', { name: /keep transaction coffee/i })
    ).toBeNull();
    expect(
      screen.getByRole('button', { name: /delete coffee/i })
    ).toBeInTheDocument();
  });

  it('does not delete when the confirmation is dismissed by choosing keep (no accidental delete)', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    useExpenseContext.mockReturnValue({
      expenses: [sampleExpense],
      settings: { currency: 'PHP', locale: 'en-PH', dailyAllowance: 0 },
      deleteExpense,
    });
    render(<TransactionList onEdit={onEdit} />);

    await user.click(screen.getByRole('button', { name: /delete coffee/i }));
    // dismiss via keep
    await user.click(
      screen.getByRole('button', { name: /keep transaction coffee/i })
    );

    expect(deleteExpense).not.toHaveBeenCalled();
    expect(onEdit).not.toHaveBeenCalled();
  });
});
