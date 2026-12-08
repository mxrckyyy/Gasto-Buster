/**
 * Gasto Buster — SettingsModal clear-data confirmation tests.
 *
 * Covers GB-UI-004: Settings > Data Management is the only clear-data entry point.
 * Confirms explicit warning/labels and safe cancel/dismiss behavior.
 */

import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SettingsModal from './SettingsModal.jsx';
import useExpenseContext from '../../hooks/useExpenseContext.js';

vi.mock('../../hooks/useExpenseContext.js', () => ({
  default: vi.fn(),
}));

const clearAllData = vi.fn();
const updateSettings = vi.fn();

const baseSettings = {
  currency: 'PHP',
  locale: 'en-PH',
  dailyAllowance: 0,
  monthStartDay: 1,
};

function renderModal(overrides = {}) {
  const onClose = vi.fn();
  useExpenseContext.mockReturnValue({
    settings: baseSettings,
    expenses: [{ id: '1' }, { id: '2' }, { id: '3' }],
    updateSettings,
    clearAllData,
    ...overrides,
  });

  render(<SettingsModal isOpen={true} onClose={onClose} />);
  return { onClose };
}

function Harness() {
  const [isOpen, setIsOpen] = useState(false);
  useExpenseContext.mockReturnValue({
    settings: baseSettings,
    expenses: [{ id: '1' }, { id: '2' }],
    updateSettings,
    clearAllData,
  });

  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open settings
      </button>
      <SettingsModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}

describe('SettingsModal — clear data confirmation (GB-UI-004)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows Data Management with the initial Clear All Data action', () => {
    renderModal();

    expect(
      screen.getByRole('heading', { name: /data management/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /clear all data/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /erase all data/i })
    ).toBeNull();
  });

  it('arms confirmation with explicit consequence warning and actual transaction count', async () => {
    const user = userEvent.setup();
    renderModal({ expenses: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }] });

    await user.click(screen.getByRole('button', { name: /clear all data/i }));

    expect(
      screen.getByText(/permanently deletes all/i)
    ).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(
      screen.getByText(/restores your settings/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/currency, daily allowance, locale, and month start day/i)).toBeInTheDocument();
    expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
    const eraseButton = screen.getByRole('button', { name: /erase all data/i });
    expect(eraseButton).toBeInTheDocument();
    const panel = eraseButton.parentElement;
    expect(within(panel).getByRole('button', { name: /^cancel$/i })).toBeInTheDocument();
    expect(clearAllData).not.toHaveBeenCalled();
  });

  it('cancels confirmation without clearing data', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.click(screen.getByRole('button', { name: /clear all data/i }));

    // There is also a footer "Cancel" that closes the modal; target the
    // confirmation-panel disarm button next to "Erase all data".
    const eraseButton = screen.getByRole('button', { name: /erase all data/i });
    const panel = eraseButton.parentElement;
    await user.click(within(panel).getByRole('button', { name: /^cancel$/i }));

    expect(clearAllData).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: /clear all data/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /erase all data/i })
    ).toBeNull();
  });

  it('erases data only when the explicit destructive action is confirmed', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.click(screen.getByRole('button', { name: /clear all data/i }));
    await user.click(screen.getByRole('button', { name: /erase all data/i }));

    expect(clearAllData).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();
  });

  it('does not clear data when the modal is closed while armed', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.click(screen.getByRole('button', { name: /clear all data/i }));
    expect(
      screen.getByRole('button', { name: /erase all data/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close settings/i }));

    expect(clearAllData).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('reopens in the unarmed state after being closed while armed', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: /open settings/i }));
    await user.click(screen.getByRole('button', { name: /clear all data/i }));
    expect(
      screen.getByRole('button', { name: /erase all data/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close settings/i }));
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByRole('button', { name: /open settings/i }));
    expect(
      screen.getByRole('button', { name: /clear all data/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /erase all data/i })
    ).toBeNull();
    expect(clearAllData).not.toHaveBeenCalled();
  });
});
