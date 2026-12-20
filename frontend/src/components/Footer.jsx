import { useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const navigate = useNavigate();

  const workspaceLinks = [
    { label: '3D Studio', href: '/simulator' },
    { label: 'Learn Notation', href: '/learn' },
    { label: 'Step-by-Step Guide', href: '/step-by-step' },
    { label: 'Leaderboard', href: '/leaderboard' },
    { label: 'Profile', href: '/profile' },
  ];

  return (
    <footer className="w-full border-t border-white/[0.08] bg-[#0B0B0C]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
            >
              <BrandLogo size="md" isDark />
            </button>
            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
              Spatial precision for interactive 3D Rubik&apos;s Cube simulation, guided solving, and solver-verified practice.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-7 gap-y-3 md:justify-end">
            {workspaceLinks.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => navigate(link.href)}
                className="text-sm font-medium text-neutral-400 transition-colors hover:text-white"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-6 sm:flex-row">
          <p className="font-mono text-xs text-neutral-500">
            © 2026 KUBIQ. All rights reserved.
          </p>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-white status-pulse" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-neutral-300">
              Engine Ready
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
