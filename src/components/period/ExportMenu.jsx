/**
 * Gasto Buster — ExportMenu.
 *
 * Export affordance for the Reports header: a trigger that opens a
 * focus-trapped Sheet menu with exactly two choices — this period or all
 * data. Serialization (`toCSV`) and the download (`downloadFile`) run
 * entirely client-side with Blob + object URLs, so it works offline.
 * Completion is announced through a polite live region that stays mounted
 * after the menu closes.
 */

import { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, Database } from 'lucide-react';
import useExpenseContext from '../../hooks/useExpenseContext.js';
import { CATEGORY_MAP } from '../../constants/categories.js';
import { FOCUS_RING_CLASSES } from '../../constants/ui.js';
import { toCSV, buildFilename, saveCsvExport } from '../../lib/export.js';
import Button from '../ui/Button.jsx';
import Sheet from '../ui/Sheet.jsx';
import { cn } from '../../utils/cn.js';

const MENU_ITEM_CLASSES = `flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-gray-100 transition hover:bg-onyx-soft ${FOCUS_RING_CLASSES}`;

export default function ExportMenu({
  periodExpenses = [],
  periodRange,
  allExpenses = [],
}) {
  const { settings } = useExpenseContext();
  const [isOpen, setIsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const announceTimerRef = useRef(null);

  useEffect(
    () => () => {
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    },
    []
  );

  const close = () => setIsOpen(false);

  const announce = (message) => {
    setAnnouncement('');
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    announceTimerRef.current = setTimeout(() => {
      setAnnouncement(message);
    }, 50);
  };

  const runExport = async (scope) => {
    if (isExporting) return;

    const rows = scope === 'period' ? periodExpenses : allExpenses;
    if (rows.length === 0) return;

    setIsExporting(true);
    setFeedback(null);

    const csv = toCSV(rows, {
      categories: CATEGORY_MAP,
      currency: settings.currency,
    });
    const filename = buildFilename(scope, scope === 'period' ? periodRange : undefined);

    const result = await saveCsvExport(filename, csv);
    setIsOpen(false);
    setIsExporting(false);

    if (result.ok) {
      const location = result.shared
        ? `Share sheet completed for ${result.filename}. If you chose Save to Files or Downloads, confirm the file in that location.`
        : `Saved to ${result.destination}. Check your Downloads/Files app for ${result.filename}.`;
      const message = `Exported ${result.filename}. ${location}`;
      setFeedback({ type: 'success', message });
      announce(message);
      return;
    }

    if (result.cancelled) {
      const message = `Export cancelled. ${result.filename} was not saved.`;
      setFeedback({ type: 'info', message });
      announce(message);
      return;
    }

    const message = `CSV export failed for ${result.filename}. ${result.error || 'Please try again.'}`;
    setFeedback({ type: 'error', message });
    announce(message);
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        disabled={isExporting}
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        {isExporting ? 'Exporting...' : 'Export CSV'}
      </Button>

      {feedback && (
        <p
          role="status"
          className={cn(
            'max-w-sm text-right text-xs',
            feedback.type === 'error'
              ? 'text-danger'
              : feedback.type === 'info'
                ? 'text-gray-300'
                : 'text-success'
          )}
        >
          {feedback.message}
        </p>
      )}

      <Sheet
        isOpen={isOpen}
        onClose={close}
        label="Export options"
        panelClassName="gap-[var(--space-3)]"
      >
        <p className="text-sm font-semibold text-gray-100">Export</p>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            data-autofocus
            onClick={() => runExport('period')}
            disabled={isExporting || periodExpenses.length === 0}
            aria-describedby={periodExpenses.length === 0 ? 'export-period-empty' : undefined}
            className={cn(
              MENU_ITEM_CLASSES,
              (isExporting || periodExpenses.length === 0) && 'opacity-60'
            )}
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            Export this period (CSV)
          </button>
          {periodExpenses.length === 0 && (
            <p id="export-period-empty" className="px-3 text-xs text-gray-400">
              No transactions in this period to export.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => runExport('all')}
            disabled={isExporting || allExpenses.length === 0}
            aria-describedby={allExpenses.length === 0 ? 'export-all-empty' : undefined}
            className={cn(
              MENU_ITEM_CLASSES,
              (isExporting || allExpenses.length === 0) && 'opacity-60'
            )}
          >
            <Database className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            Export all data (CSV)
          </button>
          {allExpenses.length === 0 && (
            <p id="export-all-empty" className="px-3 text-xs text-gray-400">
              No transactions to export.
            </p>
          )}
        </div>
      </Sheet>
    </div>
  );
}
