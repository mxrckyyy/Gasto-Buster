/**
 * Gasto Buster — TransactionList component.
 *
 * Filterable, sortable transaction history: search by title, filter by
 * category, toggle sort order (newest first / highest amount), and delete
 * with an inline confirmation step. Full-bleed card; rows use a
 * minmax(0, 1fr) grid so the title column expands with the viewport
 * instead of clustering at the left edge.
 */

import { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  Pencil,
  Trash2,
  Receipt,
  Download,
} from 'lucide-react';
import useExpenseContext from '../../hooks/useExpenseContext.js';
import { ALL_CATEGORIES, CATEGORY_MAP } from '../../constants/categories.js';
import { FOCUS_RING_CLASSES } from '../../constants/ui.js';
import {
  formatSignedCurrency,
  formatFriendlyDate,
} from '../../utils/formatters.js';
import { buildCsv, CSV_FILENAME } from '../../utils/exportCsv.js';
import { saveCsvExport } from '../../lib/export.js';
import CategoryIcon from '../common/CategoryIcon.jsx';
import Card from '../ui/Card.jsx';
import Chip from '../ui/Chip.jsx';
import Button from '../ui/Button.jsx';
import Input, { FIELD_CLASSES } from '../ui/Input.jsx';
import { cn } from '../../utils/cn.js';

/**
 * @param {{
 *   onEdit: (expense: object) => void,
 *   expenses?: object[],
 *   showExport?: boolean,
 * }} props
 *   `expenses` overrides the context list (the period view passes its
 *   period slice); `showExport` hides the legacy all-data export button
 *   on screens that ship their own Export menu (dashboard keeps it).
 */
export default function TransactionList({
  onEdit,
  expenses: expensesOverride,
  showExport = true,
}) {
  const {
    expenses: contextExpenses,
    deleteExpense,
    settings,
  } = useExpenseContext();
  const expenses = expensesOverride ?? contextExpenses;

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'highest'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [exportFeedback, setExportFeedback] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const result = expenses.filter((expense) => {
      const matchesSearch = !query || expense.title.toLowerCase().includes(query);
      const matchesCategory =
        categoryFilter === 'all' || expense.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });

    result.sort((a, b) => {
      if (sortOrder === 'highest') return b.amount - a.amount;
      const aTime = a.createdAt ? Date.parse(a.createdAt) : 0;
      const bTime = b.createdAt ? Date.parse(b.createdAt) : 0;
      if (aTime !== bTime) return bTime - aTime;
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    });

    return result;
  }, [expenses, searchQuery, categoryFilter, sortOrder]);

  const handleDelete = (id) => {
    deleteExpense(id);
    setConfirmDeleteId(null);
  };

  const handleExport = async () => {
    if (isExporting || expenses.length === 0) return;
    setIsExporting(true);
    setExportFeedback(null);

    const csv = `\uFEFF${buildCsv(expenses)}`;
    const result = await saveCsvExport(
      CSV_FILENAME,
      csv,
      'text/csv;charset=utf-8;'
    );
    setIsExporting(false);

    if (result.ok) {
      const location = result.shared
        ? `Share sheet completed for ${result.filename}. If you chose Save to Files or Downloads, confirm the file in that location.`
        : `Saved to ${result.destination}. Check your Downloads/Files app for ${result.filename}.`;
      setExportFeedback({ type: 'success', message: `Exported ${result.filename}. ${location}` });
      return;
    }

    if (result.cancelled) {
      setExportFeedback({
        type: 'info',
        message: `Export cancelled. ${result.filename} was not saved.`,
      });
      return;
    }

    setExportFeedback({
      type: 'error',
      message: `CSV export failed for ${result.filename}. ${result.error || 'Please try again.'}`,
    });
  };

  const currencyOpts = { currency: settings.currency, locale: settings.locale };
  const hasActiveFilters = searchQuery.trim() !== '' || categoryFilter !== 'all';

  return (
    <Card as="section" pad={5}>
      <div className="mb-[var(--space-4)] flex flex-col gap-[var(--stack-gap)]">
        <div className="flex flex-wrap items-center justify-between gap-[var(--space-3)]">
          <div className="flex min-w-0 items-baseline gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Transaction History
            </h3>
            <Chip className="shrink-0">
              {filteredExpenses.length} of {expenses.length}
            </Chip>
          </div>

          {/* Export all records as CSV (dashboard only — the period view
              ships its own Export menu instead) */}
          {showExport && (
            <div className="ml-auto flex flex-col items-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="w-11 sm:w-auto"
                onClick={handleExport}
                disabled={expenses.length === 0 || isExporting}
                aria-label="Export CSV"
                title="Export all transactions as CSV"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Export CSV'}</span>
              </Button>
              {exportFeedback && (
                <p
                  role="status"
                  className={cn(
                    'max-w-sm text-right text-xs',
                    exportFeedback.type === 'error'
                      ? 'text-danger'
                      : exportFeedback.type === 'info'
                        ? 'text-gray-300'
                        : 'text-success'
                  )}
                >
                  {exportFeedback.message}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-[var(--stack-gap)] sm:flex-row sm:flex-wrap sm:items-center">
          {/* Search by title */}
          <div className="relative w-full min-w-0 sm:w-auto">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Search title..."
              aria-label="Search transactions by title"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-9 sm:w-48"
            />
          </div>

          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
            className={cn(FIELD_CLASSES, 'max-w-none sm:max-w-[11rem]')}
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>

          {/* Sort toggle: Newest first / Highest amount */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setSortOrder((prev) => (prev === 'newest' ? 'highest' : 'newest'))
            }
            aria-label={`Sort order: ${
              sortOrder === 'newest' ? 'Newest first' : 'Highest amount'
            }. Click to toggle.`}
          >
            <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
            {sortOrder === 'newest' ? 'Newest first' : 'Highest amount'}
          </Button>
        </div>
      </div>

      {/* List */}
      {filteredExpenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-[var(--space-6)] text-center">
          <Receipt
            className="mb-3 h-12 w-12 text-gray-700"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-gray-300">
            {expenses.length === 0 ? 'No transactions yet' : 'No matches found'}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {expenses.length === 0
              ? 'Add your first expense to get started.'
              : hasActiveFilters
                ? 'Try adjusting your search or filters.'
                : 'Nothing to show here.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-onyx-line">
          {filteredExpenses.map((expense) => {
            const isIncome = expense.type === 'income';
            const category = CATEGORY_MAP[expense.category];
            const categoryLabel = category?.label ?? expense.category;
            const accent =
              category?.color ?? (isIncome ? 'var(--success)' : 'var(--gray-500)');

            return (
              <li
                key={expense.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-[var(--space-3)] py-[var(--space-3)]"
              >
                {/* Icon + title + date (minmax(0,1fr): expands with viewport) */}
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-onyx-soft">
                    <CategoryIcon
                      categoryId={expense.category}
                      className="h-4 w-4"
                      style={{ color: accent }}
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-100">
                      {expense.title}
                    </p>
                    <p className="truncate text-xs">
                      <span style={{ color: accent }}>{categoryLabel}</span>
                      <span className="text-gray-500">
                        {' · '}
                        {formatFriendlyDate(expense.date, {
                          locale: settings.locale,
                        })}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Amount + actions */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      isIncome ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {formatSignedCurrency(expense.amount, {
                      type: expense.type,
                      ...currencyOpts,
                    })}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit?.(expense)}
                      className={`flex h-11 w-11 items-center justify-center rounded-full text-gray-500 transition hover:bg-onyx-soft hover:text-accent ${FOCUS_RING_CLASSES}`}
                      aria-label={`Edit ${expense.title}`}
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>

                    {confirmDeleteId === expense.id ? (
                      <div
                        className="flex items-center gap-1"
                        role="group"
                        aria-label={`Delete transaction ${expense.title}`}
                      >
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap text-xs text-gray-400">
                          Delete this transaction?
                        </span>
                        <Button
                          variant="danger-solid"
                          size="sm"
                          onClick={() => handleDelete(expense.id)}
                          aria-label={`Delete transaction ${expense.title}`}
                        >
                          Delete
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                          aria-label={`Keep transaction ${expense.title}`}
                        >
                          Keep
                        </Button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(expense.id)}
                        className={`flex h-11 w-11 items-center justify-center rounded-full text-gray-500 transition hover:bg-onyx-soft hover:text-danger ${FOCUS_RING_CLASSES}`}
                        aria-label={`Delete ${expense.title}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
