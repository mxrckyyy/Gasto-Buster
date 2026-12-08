/**
 * Gasto Buster — PeriodSummary comparison semantics tests.
 *
 * Locks in GB-UI-001: spending deltas must not present an increase as a
 * positive/success state, and wording/sign/color must agree.
 */

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PeriodSummary from './PeriodSummary.jsx';

const money = { currency: 'PHP', locale: 'en-PH' };

function renderSummary({ spent, delta, type = 'week' }) {
  return render(<PeriodSummary spent={spent} delta={delta} type={type} {...money} />);
}

describe('PeriodSummary — spending comparison semantics', () => {
  it('shows an increase in spending as unfavorable (not success)', () => {
    renderSummary({ spent: 300, delta: { absolute: 100, percent: 0.5 } });

    const comparison = screen.getByText(/Up .* vs previous week/i);
    expect(comparison).toBeInTheDocument();
    expect(comparison).toHaveClass('text-danger');
    expect(comparison).not.toHaveClass('text-success');
    expect(comparison).toHaveTextContent('(+50%)');
  });

  it('shows a decrease in spending as favorable', () => {
    renderSummary({ spent: 80, delta: { absolute: -20, percent: -0.2 } });

    const comparison = screen.getByText(/Down .* vs previous week/i);
    expect(comparison).toBeInTheDocument();
    expect(comparison).toHaveClass('text-success');
    expect(comparison).toHaveTextContent('(-20%)');
  });

  it('shows no change as neutral', () => {
    renderSummary({ spent: 100, delta: { absolute: 0, percent: 0 } });

    const comparison = screen.getByText('No change vs previous week');
    expect(comparison).toBeInTheDocument();
    expect(comparison).toHaveClass('text-gray-500');
    expect(comparison).not.toHaveClass('text-success');
    expect(comparison).not.toHaveClass('text-danger');
  });

  it('uses an honest label when previous spending is zero (no fabricated percent)', () => {
    renderSummary({ spent: 150, delta: { absolute: 150, percent: null } });

    const comparison = screen.getByText(/Up .* vs previous week/i);
    expect(comparison).toHaveClass('text-danger');
    expect(comparison).toHaveTextContent('no previous comparison');
    expect(comparison).not.toHaveTextContent('%');
    expect(comparison).not.toHaveTextContent('NaN');
  });

  it('handles both periods at zero with no fabricated percent', () => {
    renderSummary({ spent: 0, delta: { absolute: 0, percent: null } });

    const comparison = screen.getByText('No change vs previous week');
    expect(comparison).toHaveClass('text-gray-500');
    expect(comparison).not.toHaveTextContent('%');
  });

  it('uses the selected period noun', () => {
    renderSummary({ spent: 200, delta: { absolute: 50, percent: 0.25 }, type: 'month' });

    expect(screen.getByText(/vs previous month/i)).toBeInTheDocument();
  });

  it('treats a drop to zero spending as a favorable decrease', () => {
    renderSummary({ spent: 0, delta: { absolute: -100, percent: -1 } });

    const comparison = screen.getByText(/Down .* vs previous week/i);
    expect(comparison).toHaveClass('text-success');
    expect(comparison).toHaveTextContent('(-100%)');
  });
});
