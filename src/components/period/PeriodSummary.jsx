/**
 * Gasto Buster — PeriodSummary.
 *
 * Card with the period's total spend and the comparison to the previous
 * equivalent period.
 *
 * Delta semantics (spending): up = spent more (unfavorable, danger),
 * down = spent less (favorable, success), equal = no change (neutral).
 * A null percent (previous period had nothing to compare against) renders
 * an honest "no previous comparison" label instead of a fabricated percent.
 */

import Card from '../ui/Card.jsx';
import { formatCurrency, formatPercent } from '../../utils/formatters.js';
import { cn } from '../../utils/cn.js';

/**
 * @param {{
 *   spent: number,
 *   delta: { absolute: number, percent: number | null },
 *   type: 'week' | 'month',
 *   currency?: string,
 *   locale?: string,
 * }} props
 */
export default function PeriodSummary({ spent, delta, type, currency, locale }) {
  const moneyOptions = { currency, locale };
  const noun = type === 'month' ? 'month' : 'week';
  const { absolute, percent } = delta;

  const direction = absolute > 0 ? 'up' : absolute < 0 ? 'down' : 'same';
  const toneClass =
    direction === 'up'
      ? 'text-danger'
      : direction === 'down'
        ? 'text-success'
        : 'text-gray-500';

  const amount = formatCurrency(Math.abs(absolute), moneyOptions);
  const percentLabel =
    percent === null
      ? null
      : `${percent > 0 ? '+' : ''}${formatPercent(percent, { locale })}`;

  let comparisonText;
  if (direction === 'same') {
    comparisonText = `No change vs previous ${noun}`;
  } else {
    const verb = direction === 'up' ? 'Up' : 'Down';
    const detail = percentLabel ? ` (${percentLabel})` : ' (no previous comparison)';
    comparisonText = `${verb} ${amount}${detail} vs previous ${noun}`;
  }

  return (
    <Card as="section" pad={4}>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        Total spent
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-gray-100">
        {formatCurrency(spent, moneyOptions)}
      </p>
      <p className={cn('mt-1 text-sm font-medium tabular-nums', toneClass)}>
        {comparisonText}
      </p>
    </Card>
  );
}
