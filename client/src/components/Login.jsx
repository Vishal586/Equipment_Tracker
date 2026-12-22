import { useState } from 'react';
import { api } from '../api';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      const result = await api(`/auth/${isNew ? 'register' : 'login'}`, {
        method: 'POST',
        body,
      });
      onLogin(result);
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.');
      setBusy(false);
    }
  };

  const switchMode = () => {
    setIsNew((current) => !current);
    setError('');
    setShowPassword(false);
  };

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 sm:px-6">
      {/* Soft ambient background accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(148,163,184,0.09),transparent_55%)]" />
      </div>

      <section className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] shadow-2xl shadow-black/30 backdrop-blur-xl md:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-cyan-500 via-sky-600 to-indigo-700 p-10 text-white md:flex lg:p-12">
          <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[36px] border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border-[48px] border-white/10" />

          <div className="relative">
            <div className="mb-10 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-xl font-bold shadow-lg backdrop-blur">
              E
            </div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-100">Stay organized</p>
            <h2 className="max-w-sm text-4xl font-bold leading-tight tracking-tight lg:text-5xl">
              Your equipment, under control.
            </h2>
            <p className="mt-5 max-w-sm text-base leading-7 text-blue-50/90">
              Keep your equipment information together and make every detail easier to manage.
            </p>
          </div>

          <p className="relative text-sm text-blue-100/75">Simple tracking. Clear oversight.</p>
        </div>

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">
            <div className="mb-9 md:hidden">
              <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 text-lg font-bold text-cyan-300 ring-1 ring-cyan-300/20">
                E
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Equipment Tracker</p>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-sm font-semibold text-cyan-300">EQUIPMENT TRACKER</p>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {isNew ? 'Create your account' : 'Welcome back'}
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
                {isNew
                  ? 'Create an account to get started with your equipment.'
                  : 'Sign in to continue to your equipment dashboard.'}
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-slate-200">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  minLength={3}
                  maxLength={30}
                  autoComplete="username"
                  placeholder="Enter your username"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="password" className="block text-sm font-medium text-slate-200">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-xs font-medium text-cyan-300 transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete={isNew ? 'new-password' : 'current-password'}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
                />
              </div>

              {error && (
                <p role="alert" aria-live="polite" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/30 transition duration-200 hover:-translate-y-0.5 hover:from-cyan-300 hover:to-blue-400 hover:shadow-cyan-500/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {busy ? (
                  <>
                    <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900/30 border-t-slate-900" />
                    {isNew ? 'Creating account…' : 'Signing in…'}
                  </>
                ) : (
                  <>
                    {isNew ? 'Create account' : 'Sign in'}
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-slate-500">OR</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <p className="text-center text-sm text-slate-400">
              {isNew ? 'Already have an account?' : 'New to Equipment Tracker?'}{' '}
              <button
                type="button"
                onClick={switchMode}
                className="font-semibold text-cyan-300 transition hover:text-cyan-200 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {isNew ? 'Sign in' : 'Create an account'}
              </button>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}