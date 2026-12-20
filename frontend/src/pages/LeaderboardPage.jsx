import { useState, useEffect } from 'react';
import { Crown, Medal, Trophy } from 'lucide-react';
import PageNavbar from '../components/PageNavbar';
import { useTheme } from '../context/ThemeContext';
import { getLeaderboard } from '../lib/stats';

const CUBE_TABS = ['3x3', '2x2'];
const STAT_TABS = [
  { key: 'fastest', label: 'Fastest' },
  { key: 'avg', label: 'Average' },
  { key: 'solves', label: 'Solves' },
];
const RESULT_COUNTS = [10, 50, 100];

function formatValue(value, statKey) {
  if (value === null || value === undefined) return '—';
  if (statKey === 'solves') return value.toLocaleString();
  if (value >= 60) {
    const m = Math.floor(value / 60);
    const s = (value % 60).toFixed(2).padStart(5, '0');
    return `${m}:${s}`;
  }
  return `${value.toFixed(2)}s`;
}

function valueLabel(statKey) {
  if (statKey === 'solves') return 'Total Solves';
  if (statKey === 'fastest') return 'Best Time';
  return 'Avg Time';
}

function RankBadge({ rank, isDark }) {
  if (rank === 1) {
    return (
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full ${
          isDark ? 'bg-white text-[#0B0B0C]' : 'bg-[#0B0B0C] text-white'
        }`}
      >
        <Crown size={14} />
      </span>
    );
  }
  if (rank === 2 || rank === 3) {
    return (
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full border ${
          isDark
            ? 'border-white/25 bg-[#1B1B1F] text-neutral-200'
            : 'border-neutral-300 bg-neutral-200 text-[#0B0B0C]'
        }`}
      >
        <Medal size={13} />
      </span>
    );
  }
  return (
    <span
      className={`flex h-7 w-7 items-center justify-center font-mono text-xs font-semibold tabular-nums ${
        isDark ? 'text-neutral-500' : 'text-neutral-400'
      }`}
    >
      {rank}
    </span>
  );
}

export default function LeaderboardPage() {
  const [activeSize, setActiveSize] = useState('3x3');
  const [activeStat, setActiveStat] = useState('fastest');
  const [resultCount, setResultCount] = useState(10);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isDark } = useTheme();

  useEffect(() => {
    let active = true;
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const { data, error: fetchError } = await getLeaderboard(activeSize, activeStat, resultCount);
        if (!active) return;
        if (fetchError) {
          setError(fetchError.message || 'Unable to load leaderboard.');
          setEntries([]);
        } else {
          setEntries(data ?? []);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to reach leaderboard service.');
        setEntries([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [activeSize, activeStat, resultCount]);

  const border = isDark ? 'border-white/[0.08]' : 'border-neutral-200';
  const cardBg = isDark ? 'bg-[#111113]' : 'bg-white shadow-sm';
  const pillBg = isDark ? 'bg-[#161618] border border-white/[0.08]' : 'bg-neutral-100 border border-neutral-200';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const primary = isDark ? 'text-white' : 'text-[#0B0B0C]';
  const topThree = !loading && !error && entries.length >= 3 ? entries.slice(0, 3) : null;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isDark ? 'bg-[#0B0B0C] text-white' : 'bg-[#F5F5F7] text-[#0B0B0C]'
      }`}
    >
      <PageNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className={`font-mono text-xs font-semibold uppercase tracking-[0.22em] ${muted}`}>
              Global Rankings
            </p>
            <h1 className={`mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-5xl ${primary}`}>
              Leaderboard
            </h1>
          </div>
          <div className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 ${border} ${cardBg}`}>
            <Trophy size={13} className={primary} />
            <span className={`font-mono text-[11px] font-medium ${muted}`}>
              {activeSize.replace('x', '×')} · {valueLabel(activeStat)}
            </span>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className={`flex gap-1 rounded-full p-1 ${pillBg}`}>
              {CUBE_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveSize(tab)}
                  className={`rounded-full px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider transition-all ${
                    activeSize === tab
                      ? isDark
                        ? 'bg-white text-[#0B0B0C]'
                        : 'bg-[#0B0B0C] text-white'
                      : isDark
                        ? 'text-neutral-400 hover:text-white'
                        : 'text-neutral-600 hover:text-[#0B0B0C]'
                  }`}
                >
                  {tab.replace('x', '×')}
                </button>
              ))}
            </div>

            <div className={`flex gap-1 rounded-full p-1 ${pillBg}`}>
              {STAT_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveStat(tab.key)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider transition-all ${
                    activeStat === tab.key
                      ? isDark
                        ? 'bg-[#26262B] text-white'
                        : 'bg-white text-[#0B0B0C] shadow-sm'
                      : isDark
                        ? 'text-neutral-400 hover:text-white'
                        : 'text-neutral-600 hover:text-[#0B0B0C]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <select
            value={resultCount}
            onChange={(e) => setResultCount(Number(e.target.value))}
            aria-label="Number of leaderboard results"
            className={`cursor-pointer rounded-full border px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider outline-none transition-colors ${
              isDark
                ? 'border-white/12 bg-[#161618] text-white focus:border-white/40'
                : 'border-neutral-200 bg-white text-[#0B0B0C] focus:border-neutral-500'
            }`}
          >
            {RESULT_COUNTS.map((n) => (
              <option key={n} value={n}>
                Top {n}
              </option>
            ))}
          </select>
        </div>

        {topThree && (
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {topThree.map((entry) => (
              <div
                key={`podium-${entry.rank}`}
                className={`flex flex-col rounded-[22px] border p-5 transition-colors ${
                  entry.rank === 1
                    ? isDark
                      ? 'border-white/30 bg-[#17171A]'
                      : 'border-neutral-400 bg-white shadow-md'
                    : `${border} ${cardBg}`
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <RankBadge rank={entry.rank} isDark={isDark} />
                  <span className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${muted}`}>
                    #{entry.rank}
                  </span>
                </div>
                <p className={`truncate font-heading text-base font-bold ${primary}`}>
                  {entry.username}
                </p>
                <p className={`mt-1 font-mono text-2xl font-light tabular-nums ${primary}`}>
                  {formatValue(entry.value, activeStat)}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className={`overflow-hidden rounded-[22px] border ${border} ${cardBg}`}>
          <div
            className={`grid grid-cols-[3rem_1fr_auto] items-center gap-4 border-b px-5 py-3.5 ${border} ${
              isDark ? 'bg-[#17171A]' : 'bg-neutral-50'
            }`}
          >
            <span className={`text-center font-mono text-[10px] font-semibold uppercase tracking-widest ${muted}`}>
              Rank
            </span>
            <span className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${muted}`}>
              Player
            </span>
            <span className={`text-right font-mono text-[10px] font-semibold uppercase tracking-widest ${muted}`}>
              {valueLabel(activeStat)}
            </span>
          </div>

          {loading ? (
            <div className={`px-5 py-12 text-center ${muted}`}>
              <div
                className={`mx-auto mb-3 h-6 w-6 rounded-full border-2 animate-spin ${
                  isDark ? 'border-white/15 border-t-white' : 'border-neutral-300 border-t-[#0B0B0C]'
                }`}
              />
              <p className="font-mono text-xs">Loading rankings...</p>
            </div>
          ) : error ? (
            <div className="px-5 py-12 text-center">
              <p className={`font-mono text-xs ${muted}`}>{error}</p>
            </div>
          ) : entries.length === 0 ? (
            <div className={`px-5 py-12 text-center ${muted}`}>
              <p className={`font-heading text-sm font-semibold ${primary}`}>No entries yet</p>
              <p className="mt-1 font-mono text-xs">Complete a timed solve to claim the first rank.</p>
            </div>
          ) : (
            entries.map((entry, i) => (
              <div
                key={entry.rank}
                className={`grid grid-cols-[3rem_1fr_auto] items-center gap-4 px-5 py-3.5 transition-colors ${
                  isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-neutral-50'
                } ${i !== entries.length - 1 ? `border-b ${border}` : ''}`}
              >
                <div className="flex justify-center">
                  <RankBadge rank={entry.rank} isDark={isDark} />
                </div>
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-bold ${
                      isDark
                        ? 'border-white/10 bg-[#1B1B1F] text-white'
                        : 'border-neutral-200 bg-neutral-100 text-[#0B0B0C]'
                    }`}
                  >
                    {entry.username?.charAt(0)?.toUpperCase() ?? '?'}
                  </span>
                  <span className={`truncate font-heading text-sm font-semibold ${primary}`}>
                    {entry.username}
                  </span>
                </div>
                <span className={`text-right font-mono text-sm font-semibold tabular-nums ${primary}`}>
                  {formatValue(entry.value, activeStat)}
                </span>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
