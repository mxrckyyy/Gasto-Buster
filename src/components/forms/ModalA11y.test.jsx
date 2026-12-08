/**
 * Gasto Buster — modal accessibility & keyboard navigation tests.
 *
 * Locks in the WCAG 2.1 AA requirements audited in Phase 5:
 *   - labelled form controls
 *   - focus moves to the primary field on open
 *   - Tab / Shift+Tab are trapped inside the dialog
 *   - Escape closes (nested listbox first) and restores focus to the trigger
 *   - Enter submits without a mouse
 */

import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ExpenseProvider } from '../../context/ExpenseContext.jsx';
import ExpenseFormModal, { CategorySelect } from './ExpenseFormModal.jsx';
import SettingsModal from './SettingsModal.jsx';
import { CATEGORIES } from '../../constants/categories.js';

function ExpenseModalHarness() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open add form
      </button>
      <ExpenseFormModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}

function SettingsModalHarness() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open settings
      </button>
      <SettingsModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}

function renderExpenseModal() {
  return render(
    <ExpenseProvider>
      <ExpenseModalHarness />
    </ExpenseProvider>
  );
}

function renderSettingsModal() {
  return render(
    <ExpenseProvider>
      <SettingsModalHarness />
    </ExpenseProvider>
  );
}

describe('ExpenseFormModal — keyboard & focus', () => {
  it('associates every field with a label or group name', async () => {
    const user = userEvent.setup();
    renderExpenseModal();
    await user.click(screen.getByRole('button', { name: 'Open add form' }));

    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Amount')).toBeInTheDocument();
    expect(screen.getByLabelText('Date')).toBeInTheDocument();
    expect(screen.getByLabelText(/Note/)).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Type' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close modal' })).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.getElementById('expense-category')).toHaveAttribute(
      'aria-haspopup',
      'listbox'
    );
  });

  it('moves focus to the primary field (Title) when the dialog opens', async () => {
    const user = userEvent.setup();
    renderExpenseModal();

    const trigger = screen.getByRole('button', { name: 'Open add form' });
    await user.click(trigger);

    expect(screen.getByRole('dialog', { name: 'Add transaction' })).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveFocus();
  });

  it('traps Tab and Shift+Tab inside the dialog', async () => {
    const user = userEvent.setup();
    renderExpenseModal();
    await user.click(screen.getByRole('button', { name: 'Open add form' }));

    const submit = screen.getByRole('button', { name: 'Add Transaction' });
    const closeButton = screen.getByRole('button', { name: 'Close modal' });

    submit.focus();
    await user.tab();
    expect(closeButton).toHaveFocus();

    await user.tab({ shift: true });
    expect(submit).toHaveFocus();
  });

  it('closes on Escape and returns focus to the trigger button', async () => {
    const user = userEvent.setup();
    renderExpenseModal();

    const trigger = screen.getByRole('button', { name: 'Open add form' });
    await user.click(trigger);
    expect(screen.getByLabelText('Title')).toHaveFocus();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('closes on Escape from the trigger and also restores focus', async () => {
    const user = userEvent.setup();
    renderExpenseModal();

    const trigger = screen.getByRole('button', { name: 'Open add form' });
    await user.click(trigger);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('submits from the keyboard and reports validation errors inline', async () => {
    const user = userEvent.setup();
    renderExpenseModal();

    await user.click(screen.getByRole('button', { name: 'Open add form' }));
    // Focus starts on Title (autofocus); Enter submits the native <form>.
    await user.keyboard('{Enter}');

    expect(await screen.findByText('Title is required.')).toHaveAttribute(
      'role',
      'alert'
    );
    expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('dismisses the category listbox with Escape before closing the dialog', async () => {
    const user = userEvent.setup();
    renderExpenseModal();
    await user.click(screen.getByRole('button', { name: 'Open add form' }));

    const categoryToggle = document.getElementById('expense-category');
    await user.click(categoryToggle);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(categoryToggle).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('lets keyboard users pick a category from the listbox', async () => {
    const user = userEvent.setup();
    renderExpenseModal();
    await user.click(screen.getByRole('button', { name: 'Open add form' }));

    await user.click(document.getElementById('expense-category'));
    await user.click(screen.getByRole('option', { name: 'Transportation' }));

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.getElementById('expense-category')).toHaveTextContent(
      'Transportation'
    );
    expect(document.getElementById('expense-category')).toHaveFocus();
  });

  it('supports keyboard navigation and selection in the category listbox', async () => {
    const user = userEvent.setup();
    renderExpenseModal();
    await user.click(screen.getByRole('button', { name: 'Open add form' }));

    const trigger = document.getElementById('expense-category');
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    const listbox = screen.getByRole('listbox');
    expect(listbox).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('aria-controls', listbox.id);

    // Default category is Food (first option) and receives focus when opened.
    expect(screen.getByRole('option', { name: /Food/ })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: /Transportation/ })).toHaveFocus();

    await user.keyboard('{End}');
    expect(screen.getByRole('option', { name: /Others/ })).toHaveFocus();

    await user.keyboard('{Home}');
    expect(screen.getByRole('option', { name: /Food/ })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Enter}');

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger).toHaveTextContent('Transportation');
    expect(trigger).toHaveFocus();
  });
});

describe('CategorySelect — validation accessibility', () => {
  const options = CATEGORIES.slice(0, 4);

  function Harness({ initialInvalid = true }) {
    const [value, setValue] = useState('food');
    const [error, setError] = useState(
      initialInvalid ? 'Choose a valid category.' : ''
    );
    return (
      <div>
        <label id="expense-category-label" htmlFor="expense-category">
          Category
        </label>
        <CategorySelect
          id="expense-category"
          value={value}
          options={options}
          invalid={Boolean(error)}
          ariaDescribedBy={error ? 'expense-category-error' : undefined}
          ariaLabelledBy="expense-category-label expense-category"
          onChange={(next) => {
            setValue(next);
            setError('');
          }}
        />
        {error ? <p id="expense-category-error">{error}</p> : null}
      </div>
    );
  }

  it('associates an invalid category trigger with its error message', () => {
    render(<Harness initialInvalid={true} />);

    const trigger = screen.getByLabelText('Category');
    const error = screen.getByText('Choose a valid category.');

    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(error).toHaveAttribute('id', 'expense-category-error');
    expect(trigger).toHaveAttribute('aria-describedby', 'expense-category-error');
    expect(trigger.getAttribute('aria-describedby')).toBe(error.id);
    expect(trigger).toHaveAccessibleName();
    expect(trigger.getAttribute('aria-label') || trigger.textContent).toBeTruthy();
  });

  it('removes the error association after a valid category selection clears validation', async () => {
    const user = userEvent.setup();
    render(<Harness initialInvalid={true} />);

    const trigger = screen.getByLabelText('Category');
    expect(trigger).toHaveAttribute('aria-describedby', 'expense-category-error');
    expect(screen.getByText('Choose a valid category.')).toBeInTheDocument();

    await user.click(trigger);
    const optionButtons = screen.getAllByRole('option');
    await user.click(optionButtons[1]);

    expect(screen.queryByText('Choose a valid category.')).toBeNull();
    expect(trigger).not.toHaveAttribute('aria-describedby');
    expect(trigger).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByRole('listbox')).toBeNull();
    // Accessible name remains meaningful after validation clears.
    expect(trigger).toHaveAccessibleName();
    expect(screen.getByLabelText('Category')).toBe(trigger);
  });

  it('has no error description when valid from the start', () => {
    render(<Harness initialInvalid={false} />);

    const trigger = screen.getByLabelText('Category');
    expect(trigger).not.toHaveAttribute('aria-describedby');
    expect(trigger).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText('Choose a valid category.')).toBeNull();
  });
});

describe('SettingsModal - keyboard & focus', () => {
  it('labels the settings fields', async () => {
    const user = userEvent.setup();
    renderSettingsModal();
    await user.click(screen.getByRole('button', { name: 'Open settings' }));

    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByLabelText('Cap per day')).toBeInTheDocument();
    expect(screen.getByLabelText('Currency')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close settings' })).toBeInTheDocument();
  });

  it('moves focus to the allowance field when the dialog opens', async () => {
    const user = userEvent.setup();
    renderSettingsModal();

    await user.click(screen.getByRole('button', { name: 'Open settings' }));

    expect(screen.getByLabelText('Cap per day')).toHaveFocus();
  });

  it('traps Tab inside the dialog', async () => {
    const user = userEvent.setup();
    renderSettingsModal();
    await user.click(screen.getByRole('button', { name: 'Open settings' }));

    const save = screen.getByRole('button', { name: 'Save Settings' });
    save.focus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Close settings' })).toHaveFocus();

    await user.tab({ shift: true });
    expect(save).toHaveFocus();
  });

  it('saves on Enter from the allowance field without a mouse', async () => {
    const user = userEvent.setup();
    renderSettingsModal();

    await user.click(screen.getByRole('button', { name: 'Open settings' }));
    const allowance = screen.getByLabelText('Cap per day');
    await user.clear(allowance);
    await user.keyboard('250');
    await user.keyboard('{Enter}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Open settings' })).toHaveFocus();
    expect(screen.queryByLabelText('Cap per day')).toBeNull();
  });

  it('closes on Escape and restores focus to the trigger button', async () => {
    const user = userEvent.setup();
    renderSettingsModal();

    const trigger = screen.getByRole('button', { name: 'Open settings' });
    await user.click(trigger);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });
});
