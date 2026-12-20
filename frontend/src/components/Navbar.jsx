import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import BrandLogo from './BrandLogo';

const NAV_LINKS = [
  { label: 'Overview', href: '#hero', isRoute: false, active: true },
  { label: 'Studio', href: '/simulator', isRoute: true },
  { label: 'Learn', href: '/learn', isRoute: true },
  { label: 'Guide', href: '/step-by-step', isRoute: true },
  { label: 'Leaderboard', href: '/leaderboard', isRoute: true },
  { label: 'Engine', href: '#architecture', isRoute: false },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState(null);
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (link) => {
    setMobileMenuOpen(false);
    if (link.isRoute) {
      navigate(link.href);
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[100] h-16 transition-all duration-300 ${
          isScrolled
            ? 'border-b border-white/[0.07] bg-[#0B0B0C]/90 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Brand */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="shrink-0 transition-opacity hover:opacity-85"
            aria-label="KUBIQ Home"
          >
            <BrandLogo size="md" isDark />
          </button>

          {/* Center: Datara-inspired rounded pill navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#161618]/90 p-1 backdrop-blur-md">
            {NAV_LINKS.map((link) =>
              link.isRoute ? (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => navigate(link.href)}
                  className="rounded-full px-4 py-1.5 text-xs font-semibold text-neutral-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  {link.label}
                </button>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    link.active
                      ? 'bg-white text-[#0B0B0C]'
                      : 'text-neutral-400 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              ),
            )}
          </nav>

          {/* Right: Circular initials / Auth + Primary White Pill */}
          <div className="hidden md:flex items-center gap-2">
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="flex h-9 items-center gap-2 rounded-full border border-white/10 bg-[#1B1B1F] px-3 text-xs font-semibold text-white transition-colors hover:border-white/25"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#0B0B0C]">
                  {currentUser.username.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[100px] truncate">{currentUser.username}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModal('login')}
                  className="rounded-full px-3.5 py-2 text-xs font-semibold text-neutral-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModal('signup')}
                  className="rounded-full border border-white/12 bg-[#1B1B1F] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-white/30 hover:bg-[#242429]"
                >
                  Sign Up
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => navigate('/simulator')}
              className="kubiq-btn-primary px-4 py-2 text-xs"
            >
              Launch Studio
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1B1B1F] text-white"
          >
            {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-[95] flex flex-col bg-[#0B0B0C]/98 px-6 pt-20 pb-8 backdrop-blur-2xl transition-opacity duration-200 md:hidden ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <nav className="flex flex-col gap-2">
          {NAV_LINKS.map((link) =>
            link.isRoute ? (
              <button
                key={link.label}
                type="button"
                onClick={() => handleLinkClick(link)}
                className="rounded-2xl border border-white/[0.08] bg-[#111113] px-4 py-3.5 text-left text-base font-semibold text-neutral-100 transition-colors hover:border-white/25"
              >
                {link.label}
              </button>
            ) : (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-2xl border border-white/[0.08] bg-[#111113] px-4 py-3.5 text-left text-base font-semibold text-neutral-100 transition-colors hover:border-white/25"
              >
                {link.label}
              </a>
            ),
          )}
        </nav>

        <div className="mt-auto flex flex-col gap-3">
          {currentUser ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/profile');
              }}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111113] px-4 py-3 text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-[#0B0B0C]">
                {currentUser.username.charAt(0).toUpperCase()}
              </span>
              <span className="font-semibold">{currentUser.username}</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModal('login');
                }}
                className="rounded-full border border-white/15 bg-[#17171A] py-3 text-sm font-semibold text-white"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModal('signup');
                }}
                className="rounded-full bg-white py-3 text-sm font-semibold text-[#0B0B0C]"
              >
                Sign Up
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate('/simulator');
            }}
            className="kubiq-btn-primary w-full py-3.5 text-sm"
          >
            Launch 3D Studio
          </button>
        </div>
      </div>

      {authModal && <AuthModal initialMode={authModal} onClose={() => setAuthModal(null)} />}
    </>
  );
}
