import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';

export default function CTA() {
  const navigate = useNavigate();

  return (
    <section className="relative w-full bg-[#0B0B0C] px-4 py-24 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#111113] px-6 py-16 text-center shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[28rem] -translate-x-1/2 rounded-full bg-white/[0.06] blur-[100px]" />
        <div className="bg-studio-grid pointer-events-none absolute inset-0 opacity-35" />

        <div className="relative z-10 mx-auto max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-neutral-400">
            Ready to Practice
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Start solving in 3D.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-neutral-400 sm:text-base">
            No account required to explore the simulator, run scrambles, or learn layer-by-layer. Sign in anytime to save solve times and track personal bests.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/simulator')}
              className="kubiq-btn-primary px-6 py-3.5 text-sm"
            >
              <span>Launch 3D Studio</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/step-by-step')}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#17171A] px-5 py-3.5 text-sm font-semibold text-neutral-200 transition-all hover:border-white/35 hover:text-white"
            >
              <Compass size={16} />
              Open Beginner Guide
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
