import { useEffect, useRef, useState } from 'react';
import { X, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

export default function AuthModal({ initialMode = 'login', onClose }) {
  const [mode, setMode] = useState(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const overlayRef = useRef(null);
  const { login, signup } = useAuth();

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleOverlayClick(e) {
    if (e.target === overlayRef.current) onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (mode === 'signup' && !username) {
      setError('Username is required.');
      return;
    }

    setSubmitting(true);

    let result;
    if (mode === 'login') {
      result = await login(email, password);
    } else {
      result = await signup(username, email, password);
    }

    setSubmitting(false);

    if (result?.error) {
      setError(result.error.message || 'Something went wrong. Please try again.');
      return;
    }

    onClose();
  }

  function switchMode(next) {
    setMode(next);
    setError('');
    setUsername('');
    setEmail('');
    setPassword('');
  }

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 px-4 backdrop-blur-md"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/[0.1] bg-[#111113] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.95)]">
        {/* Subtle monochrome top hairline */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/40 to-transparent" />

        <div className="p-7 sm:p-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1B1B1F] text-neutral-400 transition-colors hover:border-white/30 hover:text-white"
          >
            <X size={15} />
          </button>

          <div className="mb-6">
            <BrandLogo size="sm" isDark subtitle="ACCOUNT" />
            <h2 className="mt-4 font-heading text-xl font-bold text-white">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="mt-1 text-sm text-neutral-400">
              {mode === 'login'
                ? 'Sign in to sync your solve times and leaderboard rankings.'
                : 'Track personal bests across 2×2 and 3×3 cubes.'}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-1 rounded-full border border-white/[0.08] bg-[#17171A] p-1">
            {['login', 'signup'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`rounded-full py-2 text-xs font-semibold tracking-wide transition-all ${
                  mode === m
                    ? 'bg-white text-[#0B0B0C]'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {m === 'login' ? 'Log In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'signup' && (
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="speedcuber99"
                  autoComplete="username"
                  className="w-full rounded-xl border border-white/10 bg-[#17171A] px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 outline-none transition-all focus:border-white/45"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full rounded-xl border border-white/10 bg-[#17171A] px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 outline-none transition-all focus:border-white/45"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full rounded-xl border border-white/10 bg-[#17171A] px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 outline-none transition-all focus:border-white/45"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-white/20 bg-[#1B1B1F] px-3.5 py-2.5 text-xs font-medium text-neutral-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="kubiq-btn-primary mt-1 w-full px-4 py-3 text-sm"
            >
              <span>
                {submitting ? 'Authenticating...' : mode === 'login' ? 'Log In' : 'Create Account'}
              </span>
              {!submitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
            <ShieldCheck size={13} className="text-neutral-400" />
            <span>Secured with Supabase authentication</span>
          </div>
        </div>
      </div>
    </div>
  );
}
