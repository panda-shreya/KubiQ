import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Clock, Hash, LogOut, Trash2, Trophy, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getUserRanks } from '../lib/stats';
import PageNavbar from '../components/PageNavbar';

function formatTime(t) {
  if (t === null || t === undefined || t === 0) return '—';
  if (t >= 60) {
    const m = Math.floor(t / 60);
    const s = (t % 60).toFixed(2).padStart(5, '0');
    return `${m}:${s}`;
  }
  return `${t.toFixed(2)}s`;
}

function formatRank(r) {
  if (!r || r === null) return '—';
  if (r === 1) return '1st';
  if (r === 2) return '2nd';
  if (r === 3) return '3rd';
  return `${r}th`;
}

const CUBE_SIZES = ['3x3', '2x2'];

export default function ProfilePage() {
  const { currentUser, logout, deleteAccount } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [ranks, setRanks] = useState({});

  useEffect(() => {
    if (!currentUser) return;

    async function fetchRanks() {
      const newRanks = {};
      for (const size of CUBE_SIZES) {
        const sizeKey = size === '2x2' ? '2x2' : '3x3';
        const { ranks: fetchedRanks, error } = await getUserRanks(currentUser.id, sizeKey);
        if (error) {
          newRanks[sizeKey] = { fastest: null, average: null, solves: null };
        } else {
          newRanks[sizeKey] = {
            fastest: fetchedRanks.fastest,
            average: fetchedRanks.avg,
            solves: fetchedRanks.solves,
          };
        }
      }
      setRanks(newRanks);
    }

    fetchRanks();
  }, [currentUser]);

  const bg = isDark ? 'bg-[#0B0B0C] text-white' : 'bg-[#F5F5F7] text-[#0B0B0C]';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const border = isDark ? 'border-white/[0.08]' : 'border-neutral-200';
  const cardBg = isDark ? 'bg-[#111113]' : 'bg-white shadow-sm';
  const primary = isDark ? 'text-white' : 'text-[#0B0B0C]';

  if (!currentUser) {
    return (
      <div className={`min-h-screen flex flex-col transition-colors duration-300 ${bg}`}>
        <PageNavbar />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <p className={`text-sm font-medium ${muted}`}>You&apos;re not currently signed in.</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`${isDark ? 'kubiq-btn-primary' : 'kubiq-btn-dark'} px-6 py-2.5 text-sm`}
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const { username, email, joinedAt, stats } = currentUser;

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    setDeleteError(null);
    const { error } = await deleteAccount();
    if (error) {
      setDeleteError(error.message);
      setDeleting(false);
      return;
    }
    navigate('/');
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${bg}`}>
      <PageNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div
          className={`mb-8 flex flex-col justify-between gap-6 rounded-[24px] border p-6 sm:flex-row sm:items-center sm:p-7 ${border} ${cardBg}`}
        >
          <div className="flex items-center gap-4 sm:gap-5">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-display text-2xl font-extrabold ${
                isDark ? 'bg-white text-[#0B0B0C]' : 'bg-[#0B0B0C] text-white'
              }`}
            >
              {username.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className={`font-display text-2xl font-extrabold tracking-tight ${primary}`}>
                {username}
              </h1>
              <p className={`font-mono text-xs mt-0.5 ${muted}`}>{email}</p>
              <p className={`font-mono text-[11px] mt-1 ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                Member since {joinedAt}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/simulator')}
              className={`${isDark ? 'kubiq-btn-primary' : 'kubiq-btn-dark'} px-4 py-2 text-xs`}
            >
              <Box size={13} />
              <span>Open Studio</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${border} ${muted} hover:border-white/30 hover:text-white`}
            >
              <LogOut size={13} />
              Log Out
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${border} ${muted} hover:border-white/30 hover:text-white`}
              title="Delete account"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </div>
        </div>

        <div className="space-y-8">
          {CUBE_SIZES.map((size) => (
            <section key={size}>
              <div className="mb-3.5 flex items-center justify-between">
                <h2 className={`font-heading text-base font-bold ${primary}`}>
                  {size.replace('x', '×')} Performance
                </h2>
                <span className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${muted}`}>
                  Ranked Metrics
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    label: 'Fastest Solve',
                    value: formatTime(stats.best[size]),
                    rank: ranks[size]?.fastest,
                    icon: Zap,
                  },
                  {
                    label: 'Average Time',
                    value: formatTime(stats.avg[size]),
                    rank: ranks[size]?.average,
                    icon: Clock,
                  },
                  {
                    label: 'Total Solves',
                    value: stats.solvesBySize?.[size] ?? stats.solves ?? '—',
                    rank: ranks[size]?.solves,
                    icon: Hash,
                  },
                ].map((metric) => {
                  const MetricIcon = metric.icon;
                  return (
                    <div
                      key={metric.label}
                      className={`rounded-[22px] border p-5 transition-colors ${border} ${cardBg}`}
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <span
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border ${
                            isDark
                              ? 'border-white/10 bg-[#1B1B1F] text-white'
                              : 'border-neutral-200 bg-neutral-100 text-[#0B0B0C]'
                          }`}
                        >
                          <MetricIcon size={15} />
                        </span>
                        {metric.rank && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                              metric.rank <= 3
                                ? isDark
                                  ? 'border-white bg-white text-[#0B0B0C]'
                                  : 'border-[#0B0B0C] bg-[#0B0B0C] text-white'
                                : `${border} ${muted}`
                            }`}
                          >
                            <Trophy size={10} />
                            {formatRank(metric.rank)}
                          </span>
                        )}
                      </div>
                      <p className={`font-mono text-3xl font-light tabular-nums ${primary}`}>{metric.value}</p>
                      <p className={`mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest ${muted}`}>
                        {metric.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </main>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 px-4 backdrop-blur-md">
          <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/15 bg-[#111113] p-7 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

            <h2 className="font-heading text-lg font-bold text-white">Delete Account</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              This will permanently delete your account and all saved solve statistics. This action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-3 rounded-xl border border-white/20 bg-[#1B1B1F] px-3 py-2 font-mono text-[11px] text-neutral-200">
                {deleteError}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteError(null);
                }}
                disabled={deleting}
                className="rounded-full border border-white/15 bg-[#17171A] py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-neutral-300 transition-colors hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="rounded-full bg-white py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0B0B0C] transition-colors hover:bg-neutral-200 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
