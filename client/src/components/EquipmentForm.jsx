import { useState } from 'react';
import { STATUSES } from '../constants';

const EMPTY = { name: '', type: '', status: STATUSES[0] };

export default function EquipmentForm({ item, onSave, onCancel }) {
  const [form, setForm] = useState(item ?? EMPTY);
  const [busy, setBusy] = useState(false);

  const bind = (key) => ({
    value: form[key],
    onChange: (e) => setForm((current) => ({ ...current, [key]: e.target.value })),
    className:
      'mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 ' +
      'outline-none transition placeholder:text-slate-400 hover:border-slate-300 ' +
      'focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10',
  });

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;

    setBusy(true);
    try {
      const { _id, name, type, status } = form;
      await onSave({ _id, name: name.trim(), type: type.trim(), status });
      setForm(EMPTY);
      onCancel();
    } catch {
      // The dashboard displays save errors.
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700">
              Inventory management
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {item ? 'Update equipment' : 'Add new equipment'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {item
                ? 'Edit the details and current status of this equipment.'
                : 'Enter the equipment details to add it to your inventory.'}
            </p>
          </div>
          <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
            {item ? 'Editing item' : 'New item'}
          </span>
        </div>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-[2fr_1.4fr_1.2fr]">
        <label className="block text-sm font-semibold text-slate-700">
          Equipment name
          <input
            {...bind('name')}
            name="name"
            required
            minLength={1}
            maxLength={80}
            autoComplete="off"
            placeholder="e.g. Inspection ROV"
          />
          <span className="mt-1.5 block text-xs font-normal text-slate-500">
            Use a recognizable name for your equipment.
          </span>
        </label>

        <label className="block text-sm font-semibold text-slate-700">
          Equipment type
          <input
            {...bind('type')}
            name="type"
            required
            minLength={1}
            maxLength={50}
            autoComplete="off"
            placeholder="e.g. ROV, sonar, tether"
          />
          <span className="mt-1.5 block text-xs font-normal text-slate-500">
            Specify its category or equipment type.
          </span>
        </label>

        <label className="block text-sm font-semibold text-slate-700">
          Current status
          <select {...bind('status')} name="status">
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <span className="mt-1.5 block text-xs font-normal text-slate-500">
            Keep the inventory status up to date.
          </span>
        </label>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        {item && (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-300/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-800 focus:outline-none focus:ring-4 focus:ring-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy && (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
            />
          )}
          {busy
            ? item
              ? 'Saving changes…'
              : 'Adding equipment…'
            : item
              ? 'Save changes'
              : 'Add equipment'}
        </button>
      </div>
    </form>
  );
}
