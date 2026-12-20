import { Box, Cpu, Database, GitBranch } from 'lucide-react';

const ARCHITECTURE_MODULES = [
  {
    icon: Box,
    tag: 'Rendering',
    title: 'Three.js & R3F Viewport',
    description:
      'Hardware-accelerated WebGL scene with per-layer pivot animation, quaternion syncing, responsive camera framing, and automatic fallback mode.',
  },
  {
    icon: GitBranch,
    tag: 'Core State',
    title: 'Shared Move State Engine',
    description:
      'Single size-aware cube model and move engine powering both frontend turn previews and backend API verification without logic drift.',
  },
  {
    icon: Cpu,
    tag: 'Solvers',
    title: 'C++ WASM & Python Solvers',
    description:
      'Hybrid solver pipeline combining compiled C++ WebAssembly for 3×3 workflows with a Python NxN bridge and replay validation.',
  },
  {
    icon: Database,
    tag: 'Persistence',
    title: 'Supabase Auth & Rankings',
    description:
      'Real-time authentication, PostgreSQL solve persistence, profile statistics, and ranked 2×2 and 3×3 global leaderboards.',
  },
];

export default function Team() {
  return (
    <section
      id="architecture"
      className="relative w-full border-t border-white/[0.07] bg-[#0F0F11] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
              Under the Hood
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Engine Architecture
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-neutral-400 sm:text-base">
            Clean separation between 3D presentation, deterministic cube state, solver runtimes, and user persistence.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_MODULES.map((mod) => {
            const ModIcon = mod.icon;
            return (
              <div
                key={mod.title}
                className="group flex flex-col rounded-[22px] border border-white/[0.08] bg-[#141416] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-white/25"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#1E1E22] text-white">
                    <ModIcon size={17} />
                  </div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
                    {mod.tag}
                  </span>
                </div>

                <h3 className="font-heading text-base font-bold text-white">{mod.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">{mod.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
