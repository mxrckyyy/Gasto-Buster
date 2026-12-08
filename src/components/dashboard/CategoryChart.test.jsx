/**
 * Gasto Buster — CategoryChart accessible summary tests.
 *
 * Covers GB-UI-005: chart data must be understandable without hover/tooltips,
 * using the same category totals and formatting as the chart.
 */

import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CategoryChart from './CategoryChart.jsx';
import useExpenseContext from '../../hooks/useExpenseContext.js';

vi.mock('../../hooks/useExpenseContext.js', () => ({
  default: vi.fn(),
}));

// Recharts depends on layout measurement; mock the visual primitives so the
// accessible text alternative (the real subject of GB-UI-005) is testable.
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  PieChart: ({ children }) => <div data-testid="pie-chart">{children}</div>,
  Pie: ({ children }) => <div data-testid="pie">{children}</div>,
  Cell: () => <div />,
  Tooltip: () => null,
}));

const settings = { currency: 'PHP', locale: 'en-PH', dailyAllowance: 0 };

function renderChart(categoryTotals) {
  useExpenseContext.mockReturnValue({
    categoryTotals: {},
    settings,
  });
  return render(<CategoryChart categoryTotals={categoryTotals} />);
}

describe('CategoryChart — accessible data alternative (GB-UI-005)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exposes an accessible name and description for the chart data', () => {
    renderChart({ food: 300, transportation: 100 });

    const section = screen.getByRole('region', { name: /spending by category/i });
    expect(section).toBeInTheDocument();
    expect(section).toHaveAccessibleDescription(/total spent/i);
    expect(section).toHaveAccessibleDescription(/₱400\.00/);
    expect(section).toHaveAccessibleDescription(/2 categories/i);
  });

  it('provides meaningful category values without hover via a semantic breakdown list', () => {
    renderChart({ food: 300, transportation: 100 });

    const list = screen.getByRole('list', { name: /spending by category breakdown/i });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);

    // Sorted by value desc (food 300, transportation 100) — same as chart data.
    expect(items[0]).toHaveTextContent('Food');
    expect(items[0]).toHaveTextContent('₱300.00');
    expect(items[0]).toHaveTextContent('75%');

    expect(items[1]).toHaveTextContent('Transportation');
    expect(items[1]).toHaveTextContent('₱100.00');
    expect(items[1]).toHaveTextContent('25%');
  });

  it('updates the accessible breakdown when chart data changes', () => {
    useExpenseContext.mockReturnValue({ categoryTotals: {}, settings });
    const { rerender } = render(<CategoryChart categoryTotals={{ food: 500 }} />);

    let list = screen.getByRole('list', { name: /spending by category breakdown/i });
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    expect(list).toHaveTextContent('Food');
    expect(list).toHaveTextContent('₱500.00');
    expect(
      screen.getByRole('region', { name: /spending by category/i })
    ).toHaveAccessibleDescription(/₱500\.00/);

    rerender(<CategoryChart categoryTotals={{ food: 200, shopping: 200 }} />);

    list = screen.getByRole('list', { name: /spending by category breakdown/i });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('₱200.00');
    expect(items[1]).toHaveTextContent('₱200.00');
    expect(screen.getByText('Shopping')).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /spending by category/i })
    ).toHaveAccessibleDescription(/2 categories/i);
  });

  it('shows a clear empty state when there is no chart data', () => {
    renderChart({});

    expect(screen.getByText(/no expense data yet/i)).toBeInTheDocument();
    expect(
      screen.getByText(/add your first expense and the donut will break down/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('list', { name: /spending by category breakdown/i })
    ).toBeNull();
  });
});
