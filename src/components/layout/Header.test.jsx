/**
 * Gasto Buster — Header layout tests.
 *
 * Guards GB-UI-004: the always-visible Header must not expose a direct
 * destructive "Reset All Data" action.
 */

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Header from './Header.jsx';
import useExpenseContext from '../../hooks/useExpenseContext.js';

vi.mock('../../hooks/useExpenseContext.js', () => ({
  default: vi.fn(),
}));

describe('Header', () => {
  it('renders the settings action without a direct reset-all-data action', () => {
    useExpenseContext.mockReturnValue({
      todaySpent: 0,
      isOverDailyLimit: false,
      settings: { currency: 'PHP', locale: 'en-PH', dailyAllowance: 0 },
    });

    render(<Header onOpenSettings={vi.fn()} onOpenNav={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: /open settings/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /reset all data/i })
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: /confirm reset/i })
    ).toBeNull();
  });
});
