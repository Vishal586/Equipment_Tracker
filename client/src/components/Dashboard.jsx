import { useMemo, useState } from 'react';
import { useEquipment } from '../hooks/useEquipment';
import { STATUSES, STATUS_STYLES } from '../constants';
import EquipmentForm from './EquipmentForm';

export default function Dashboard({ session, onLogout }) {
  const { items, live, loading, error, save, remove } = useEquipment(session.token, onLogout);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');

  const shown = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus = !filter || item.status === filter;
      const matchesQuery = !normalizedQuery
        || `${item.name ?? ''} ${item.type ?? ''}`.toLowerCase().includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [items, filter, query]);

  const countFor = (status) => items.filter((item) => item.status === status).length;

  const handleDelete = (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    if (editing?._id === item._id) setEditing(null);
    remove(item._id).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="relative overflow-hidden bg-slate-950 text-white shadow-lg">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-500/15 via-transparent to-blue-500/20" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-6">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/10 text-xl shadow-inner" aria-hidden="true">⌘</div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Workspace</p>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Equipment Tracker</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
            <span role="status" className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${live ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200' : 'border-amber-300/25 bg-amber-300/10 text-amber-100'}`}>
              <span className={`h-2 w-2 rounded-full ${live ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]' : 'animate-pulse bg-amber-300'}`} />
              {live ? 'Live connection' : 'Reconnecting'}
            </span>
            <span className="max-w-[180px] truncate text-sm text-slate-300" title={session.username}>{session.username}</span>
            <button type="button" onClick={onLogout} className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-slate-950">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Equipment overview">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <p className="text-sm font-medium text-slate-500">Total equipment</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{items.length}</p>
            <p className="mt-1 text-xs text-slate-500">Items in your inventory</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <p className="text-sm font-medium text-slate-500">Active filter</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{filter || 'All statuses'}</p>
            <p className="mt-1 text-xs text-slate-500">Showing {shown.length} of {items.length} items</p>
          </div>
          <div className="rounded-2xl border border-cyan-100 bg-gradient-to-br from-cyan-50 to-white p-4 shadow-sm sm:p-5 sm:col-span-2 lg:col-span-1">
            <p className="text-sm font-medium text-cyan-800">Connection</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{live ? 'Connected' : 'Reconnecting'}</p>
            <p className="mt-1 text-xs text-slate-500">Live equipment updates</p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-col gap-1 sm:mb-5">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">{editing ? 'Update equipment' : 'Add equipment'}</h2>
            <p className="text-sm text-slate-500">Keep your inventory details accurate and up to date.</p>
          </div>
          <EquipmentForm key={editing?._id ?? 'new'} item={editing} onSave={save} onCancel={() => setEditing(null)} />
        </section>

        {error && (
          <p role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span aria-hidden="true" className="font-bold">!</span>{error}
          </p>
        )}

        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">Your inventory</h2>
              <p className="mt-1 text-sm text-slate-500">Search, filter, and manage your equipment.</p>
            </div>
            <span className="text-sm font-medium text-slate-500">{shown.length} {shown.length === 1 ? 'result' : 'results'}</span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-4">
              <label className="relative block">
                <span className="sr-only">Search equipment by name or type</span>
                <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
                <input
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                  type="search"
                  placeholder="Search by equipment name or type..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <div className="flex flex-wrap gap-2" aria-label="Filter by status">
                {['', ...STATUSES].map((status) => {
                  const selected = filter === status;
                  const count = status ? countFor(status) : items.length;
                  return (
                    <button
                      key={status || 'all'}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFilter(status)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 ${selected ? 'border-slate-900 bg-slate-900 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'}`}
                    >
                      {status || 'All'}
                      <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${selected ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'}`}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center shadow-sm" role="status">
              <span className="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-cyan-600" />
              <p className="text-sm font-medium text-slate-700">Loading equipment...</p>
              <p className="mt-1 text-xs text-slate-500">Please wait while your inventory is fetched.</p>
            </div>
          ) : !shown.length ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-2xl" aria-hidden="true">▤</div>
              <h3 className="font-semibold text-slate-900">{items.length ? 'No matching equipment' : 'Your inventory is empty'}</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{items.length ? 'Try another search term or clear the status filter.' : 'Add your first equipment item using the form above.'}</p>
              {(query || filter) && (
                <button type="button" onClick={() => { setQuery(''); setFilter(''); }} className="mt-4 rounded-lg px-3 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <ul className="grid gap-3 lg:grid-cols-2">
              {shown.map((item) => (
                <li key={item._id} className="group min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ring-4 ring-slate-100 ${STATUS_STYLES[item.status] ?? 'bg-slate-400'}`} aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-slate-900">{item.name}</p>
                        <p className="mt-1 break-words text-sm text-slate-500">{item.type}</p>
                        <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{item.status}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <label className="sr-only" htmlFor={`status-${item._id}`}>Status of {item.name}</label>
                      <select
                        id={`status-${item._id}`}
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 sm:flex-none"
                        value={item.status}
                        onChange={(event) => save({ _id: item._id, status: event.target.value }).catch(() => {})}
                      >
                        {STATUSES.map((status) => <option key={status}>{status}</option>)}
                      </select>
                      <button type="button" onClick={() => setEditing(item)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-800 focus:outline-none focus:ring-2 focus:ring-cyan-500">Edit</button>
                      <button type="button" onClick={() => handleDelete(item)} className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400">Delete</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <footer className="pb-4 pt-1 text-center text-xs text-slate-400">Equipment Tracker · Inventory management</footer>
      </main>
    </div>
  );
}
