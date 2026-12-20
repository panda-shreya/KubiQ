import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Box, Sparkles, Timer, Terminal, Layers } from 'lucide-react';
import RubiksCube3D from './RubiksCube3D';

const ALGO_SAMPLES = [
  { name: 'Right Insert', category: 'First Layer', moves: ['R', 'U', "R'", "U'"] },
  { name: 'Yellow Cross', category: 'OLL Step', moves: ['F', 'U', 'R', "U'", "R'", "F'"] },
  { name: 'Sune', category: 'Yellow Face', moves: ['R', 'U', "R'", 'U', 'R', 'U2', "R'"] },
  { name: 'Double-Back', category: 'Corners', moves: ["R'", 'F', "R'", 'B2', 'R', "F'", "R'", 'B2', 'R2'] },
];

const GUIDE_STAGES = [
  { step: '01', name: 'The Daisy', done: true },
  { step: '02', name: 'White Cross', done: true },
  { step: '03', name: 'First Layer', done: true },
  { step: '04', name: 'Second Layer', active: true },
  { step: '05', name: 'Yellow Cross', done: false },
  { step: '06', name: 'Yellow Face', done: false },
  { step: '07', name: 'Final Corners', done: false },
  { step: '08', name: 'Final Edges', done: false },
];

export default function Features() {
  const navigate = useNavigate();
  const [algoIndex, setAlgoIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setAlgoIndex((prev) => (prev + 1) % ALGO_SAMPLES.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const currentAlgo = ALGO_SAMPLES[algoIndex];

  return (
    <section id="features" className="relative w-full bg-[#0B0B0C] py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
              Platform Capabilities
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Everything required to solve smarter.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-neutral-400 sm:text-base">
            Built around one cohesive cube engine so the 3D view, 2D net, solver backend, and coaching assistant stay perfectly synchronized.
          </p>
        </div>

        {/* Datara-inspired Monochrome Bento Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Tile 1 (7 cols): Interactive 3D Viewport */}
          <div className="group flex flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#111113] p-6 transition-colors hover:border-white/20 lg:col-span-7 sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1B1B1F] text-white">
                  <Box size={16} />
                </div>
                <h3 className="font-heading text-xl font-bold text-white">
                  Interactive 3D Viewport &amp; Multi-Size Engine
                </h3>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-neutral-400">
                  Switch smoothly between 2×2 and 3×3 cubes. Drag stickers directly, trigger turns with keyboard shortcuts, or use tactile move controls with live 2D face-net sync.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/simulator')}
                className="kubiq-icon-circle"
                aria-label="Open 3D Simulator"
              >
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="relative mt-auto h-[220px] w-full overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B0B0C]">
              <div className="bg-studio-lines pointer-events-none absolute inset-0 opacity-60" />
              <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex items-center gap-2 rounded-full border border-white/10 bg-[#141416]/90 px-3 py-1 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-white status-pulse" />
                <span className="font-mono text-[10px] text-neutral-300">2×2 · 3×3 · Live Net</span>
              </div>
              <Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} className="h-full w-full pointer-events-none">
                <ambientLight intensity={0.75} color="#FFFFFF" />
                <directionalLight position={[4, 6, 5]} intensity={1.1} color="#FFFFFF" />
                <pointLight position={[-4, -3, -3]} color="#D4D4D8" intensity={0.8} />
                <RubiksCube3D />
              </Canvas>
            </div>
          </div>

          {/* Tile 2 (5 cols): Live Algorithm & Notation Stream */}
          <div className="group flex flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#111113] p-6 transition-colors hover:border-white/20 lg:col-span-5 sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1B1B1F] text-white">
                  <Terminal size={16} />
                </div>
                <h3 className="font-heading text-xl font-bold text-white">
                  Algorithm &amp; Notation Feed
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                  Learn standard face turns, slices, and modifiers with copyable notation tiles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/learn')}
                className="kubiq-icon-circle"
                aria-label="Open Learn Page"
              >
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="mt-auto rounded-2xl border border-white/[0.07] bg-[#17171A] p-5">
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.07] pb-3">
                <span className="font-mono text-[11px] font-medium text-neutral-400">
                  {currentAlgo.category}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0B0B0C]">
                  {currentAlgo.name}
                </span>
              </div>

              <div className="flex min-h-[72px] flex-wrap items-center gap-2">
                {currentAlgo.moves.map((move, i) => (
                  <span
                    key={`${algoIndex}-${i}`}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-sm font-bold ${
                      move.includes("'")
                        ? 'border-white/25 bg-[#0B0B0C] text-white'
                        : move.includes('2')
                          ? 'border-white bg-white text-[#0B0B0C]'
                          : 'border-white/12 bg-[#202024] text-neutral-200'
                    }`}
                  >
                    {move}
                  </span>
                ))}
                <span className="cursor-blink font-mono text-white">_</span>
              </div>

              <div className="mt-4 flex gap-1.5">
                {ALGO_SAMPLES.map((sample, i) => (
                  <button
                    key={sample.name}
                    type="button"
                    onClick={() => setAlgoIndex(i)}
                    aria-label={`Show ${sample.name}`}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      i === algoIndex ? 'bg-white' : 'bg-white/15 hover:bg-white/30'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Tile 3 (5 cols): Guided Layer-by-Layer Solving */}
          <div className="group flex flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#111113] p-6 transition-colors hover:border-white/20 lg:col-span-5 sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1B1B1F] text-white">
                  <Layers size={16} />
                </div>
                <h3 className="font-heading text-xl font-bold text-white">
                  Guided Layer-by-Layer Path
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                  Walk through every stage beside a live 3D cube with animations and one-click algorithms.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/step-by-step')}
                className="kubiq-icon-circle"
                aria-label="Open Step-by-Step Guide"
              >
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="mt-auto grid grid-cols-2 gap-2">
              {GUIDE_STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs ${
                    stage.active
                      ? 'border-white bg-white text-[#0B0B0C] font-semibold'
                      : stage.done
                        ? 'border-white/15 bg-[#1D1D21] text-white'
                        : 'border-white/[0.06] bg-[#151518] text-neutral-500'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      stage.active
                        ? 'text-[#0B0B0C]'
                        : stage.done
                          ? 'text-neutral-300'
                          : 'text-neutral-600'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span className="truncate">{stage.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tile 4 (7 cols): Timed Solves, AI Coach & Rankings */}
          <div className="group flex flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#111113] p-6 transition-colors hover:border-white/20 lg:col-span-7 sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1B1B1F] text-white">
                  <Sparkles size={16} />
                </div>
                <h3 className="font-heading text-xl font-bold text-white">
                  Timed Solves, AI Coach &amp; Global Rankings
                </h3>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-neutral-400">
                  Arm a scramble-synced stopwatch that starts on your first turn, save completed solves to your profile, compete on 2×2 and 3×3 leaderboards, or ask the AI coach anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/leaderboard')}
                className="kubiq-icon-circle"
                aria-label="Open Leaderboard"
              >
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="mt-auto grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Datara-style light-weight large metric card */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#17171A] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                    <Timer size={12} className="text-neutral-300" />
                    Timed Solve
                  </span>
                  <span className="rounded-full border border-white/10 bg-[#0B0B0C] px-2 py-0.5 font-mono text-[10px] text-neutral-300">
                    First-move
                  </span>
                </div>
                <p className="font-mono text-4xl font-light tracking-tight text-white tabular-nums">
                  00:00<span className="text-2xl text-neutral-500">.00</span>
                </p>
                <p className="mt-2.5 text-xs text-neutral-500">
                  Automatically records personal bests when signed in.
                </p>
              </div>

              {/* Monochrome AI Coach card */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#17171A] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-white">
                    <Sparkles size={12} />
                    AI Cube Coach
                  </span>
                  <span className="font-mono text-[10px] text-neutral-500">Live state</span>
                </div>
                <p className="text-xs leading-relaxed text-neutral-300">
                  Context-aware guidance generated from your exact cube state, move history, and active tutorial step.
                </p>
                <div className="mt-3 flex items-center gap-1.5">
                  {['Hint', 'Guide', 'Solve', 'Why'].map((mode, idx) => (
                    <span
                      key={mode}
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                        idx === 0
                          ? 'bg-white text-[#0B0B0C]'
                          : 'border border-white/10 bg-[#0B0B0C] text-neutral-300'
                      }`}
                    >
                      {mode}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
