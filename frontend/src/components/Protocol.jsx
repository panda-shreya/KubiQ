import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Trophy, CheckCircle2 } from 'lucide-react';

const STAGES = [
  {
    id: 'notation',
    num: '01',
    title: 'Master Notation',
    subtitle: 'Learn the language of every turn',
    description:
      'Build a clean mental model of face names (U, D, R, L, F, B), middle slices (M, E, S), and prime / double modifiers with interactive copyable tiles.',
    points: [
      'Visual 4-part interactive learning guide',
      'Copy-to-clipboard notation tiles and modifiers',
      'Printable reference sheets for OLL, PLL, and color maps',
    ],
    cta: 'Explore Learn Hub',
    href: '/learn',
    icon: BookOpen,
    previewLabel: 'Notation Preview',
    moves: ['R', "R'", 'U2', 'F', "L'", 'D'],
  },
  {
    id: 'guide',
    num: '02',
    title: 'Follow Guided Layers',
    subtitle: 'Solve step-by-step next to a live cube',
    description:
      'Scramble a 3×3 cube directly inside the guided walkthrough, view animated demonstrations for every stage, and trigger algorithms with one click.',
    points: [
      '8 structured stages from Daisy to final edge permutation',
      'Synchronized live 3D cube beside every lesson',
      'Built-in algorithm buttons to execute moves instantly',
    ],
    cta: 'Start Guided Solve',
    href: '/step-by-step',
    icon: Compass,
    previewLabel: 'Beginner Path',
    stages: ['Daisy', 'Cross', 'First Layer', 'Second Layer', 'Yellow Cross', 'Yellow Face', 'Corners', 'Edges'],
  },
  {
    id: 'compete',
    num: '03',
    title: 'Solve, Time & Compete',
    subtitle: 'Turn practice into measurable speed',
    description:
      'Jump into the full 3D Studio for free solves, timed attempts with first-move trigger detection, automated backend solving, and global rankings.',
    points: [
      '2×2 and 3×3 modes with synchronized 2D face net',
      'Scramble-synced timer with automatic best tracking',
      'Global leaderboards for Fastest, Average, and Total Solves',
    ],
    cta: 'Open 3D Studio',
    href: '/simulator',
    secondaryCta: 'View Leaderboard',
    secondaryHref: '/leaderboard',
    icon: Trophy,
    previewLabel: 'Studio Modes',
    modes: [
      { label: 'Free Solve', desc: 'Unlimited turns & solver assist' },
      { label: 'Timed Run', desc: 'Starts automatically on first move' },
      { label: 'AI Coach', desc: 'State-aware hints & explanations' },
    ],
  },
];

export default function Protocol() {
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();
  const active = STAGES[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <section id="learn" className="relative w-full bg-[#0B0B0C] py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
            Learning Workflow
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            From first turn to full solve.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400 sm:text-base">
            Explore the three connected workspaces built into KUBIQ. Select a stage to preview what happens inside.
          </p>
        </div>

        {/* Stage Tabs */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {STAGES.map((stage, index) => {
            const selected = index === activeIndex;
            const StageIcon = stage.icon;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`group flex flex-col items-start rounded-2xl border p-5 text-left transition-all ${
                  selected
                    ? 'border-white bg-white text-[#0B0B0C]'
                    : 'border-white/[0.08] bg-[#111113] text-white hover:border-white/25'
                }`}
              >
                <div className="mb-3 flex w-full items-center justify-between">
                  <span
                    className={`font-mono text-xs font-bold ${
                      selected ? 'text-[#0B0B0C]' : 'text-neutral-500'
                    }`}
                  >
                    {stage.num}
                  </span>
                  <StageIcon
                    size={16}
                    className={selected ? 'text-[#0B0B0C]' : 'text-neutral-500 group-hover:text-white'}
                  />
                </div>
                <p className="font-heading text-base font-bold">{stage.title}</p>
                <p className={`mt-1 text-xs ${selected ? 'text-neutral-600' : 'text-neutral-400'}`}>
                  {stage.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Detail Card */}
        <div className="mt-4 grid grid-cols-1 overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#111113] lg:grid-cols-12">
          <div className="p-7 sm:p-9 lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#17171A] px-3 py-1 font-mono text-[11px] font-semibold text-neutral-200">
              <ActiveIcon size={13} />
              Stage {active.num} · {active.title}
            </div>

            <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {active.subtitle}
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              {active.description}
            </p>

            <ul className="mt-6 space-y-2.5">
              {active.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-neutral-300">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-white" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(active.href)}
                className="kubiq-btn-primary px-5 py-2.5 text-sm"
              >
                <span>{active.cta}</span>
                <ArrowRight size={15} />
              </button>
              {active.secondaryCta && (
                <button
                  type="button"
                  onClick={() => navigate(active.secondaryHref)}
                  className="rounded-full border border-white/15 bg-[#17171A] px-5 py-2.5 text-sm font-semibold text-neutral-200 transition-colors hover:border-white/35 hover:text-white"
                >
                  {active.secondaryCta}
                </button>
              )}
            </div>
          </div>

          <div className="relative flex flex-col justify-center border-t border-white/[0.08] bg-[#0B0B0C] p-7 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div className="bg-studio-lines pointer-events-none absolute inset-0 opacity-50" />
            <div className="relative z-10">
              <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                {active.previewLabel}
              </p>

              {active.moves && (
                <div className="grid grid-cols-3 gap-3">
                  {active.moves.map((m) => (
                    <div
                      key={m}
                      className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111113] py-5"
                    >
                      <span className="font-mono text-2xl font-bold text-white">{m}</span>
                      <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                        {m.includes("'") ? 'CCW 90°' : m.includes('2') ? '180°' : 'CW 90°'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {active.stages && (
                <div className="grid grid-cols-2 gap-2.5">
                  {active.stages.map((label, i) => (
                    <div
                      key={label}
                      className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#111113] px-3.5 py-2.5"
                    >
                      <span className="font-mono text-[11px] font-bold text-white">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-medium text-neutral-300">{label}</span>
                    </div>
                  ))}
                </div>
              )}

              {active.modes && (
                <div className="space-y-3">
                  {active.modes.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-2xl border border-white/[0.08] bg-[#111113] p-4"
                    >
                      <p className="font-heading text-sm font-bold text-white">{m.label}</p>
                      <p className="mt-0.5 text-xs text-neutral-400">{m.desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
