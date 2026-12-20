import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AuthModal from './AuthModal';
import BrandLogo from './BrandLogo';

const NAV_LINKS = [
  { label: 'Studio', href: '/simulator' },
  { label: 'Learn', href: '/learn' },
  { label: 'Guide', href: '/step-by-step' },
  { label: 'Leaderboard', href: '/leaderboard' },
];

export default function PageNavbar() {
  const [authModal, setAuthModal] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  function navTo(href) {
    navigate(href);
    setMobileMenuOpen(false);
  }

  return (
    <>
      <header
        className={`sticky top-0 z-50 h-16 shrink-0 border-b backdrop-blur-xl transition-colors duration-300 ${
          isDark
            ? 'border-white/[0.07] bg-[#0B0B0C]/90'
            : 'border-neutral-200 bg-white/90'
        }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <button
            type="button"
            onClick={() => navTo('/')}
            className="shrink-0 transition-opacity hover:opacity-85"
            aria-label="KUBIQ Home"
          >
            <BrandLogo size="sm" isDark={isDark} />
          </button>

          {/* Centered pill nav (Datara reference aesthetic) */}
          <nav
            className={`hidden md:flex items-center gap-1 rounded-full border p-1 ${
              isDark
                ? 'border-white/[0.08] bg-[#161618]'
                : 'border-neutral-200 bg-neutral-100'
            }`}
          >
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.href;
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => navigate(link.href)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? isDark
                        ? 'bg-white text-[#0B0B0C]'
                        : 'bg-[#0B0B0C] text-white'
                      : isDark
                        ? 'text-neutral-400 hover:text-white'
                        : 'text-neutral-600 hover:text-[#0B0B0C]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right circular utility controls */}
          <div className="flex items-center gap-2">
            {/* Circular high-contrast theme button */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                isDark
                  ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200'
                  : 'bg-[#0B0B0C] text-white hover:bg-neutral-800'
              }`}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate('/profile')}
                title={currentUser.username}
                className={`hidden sm:flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  isDark
                    ? 'border-white/10 bg-[#1B1B1F] text-white hover:border-white/25'
                    : 'border-neutral-200 bg-neutral-100 text-[#0B0B0C] hover:border-neutral-300'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    isDark ? 'bg-white text-[#0B0B0C]' : 'bg-[#0B0B0C] text-white'
                  }`}
                >
                  {currentUser.username.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[100px] truncate">{currentUser.username}</span>
              </button>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAuthModal('login')}
                  className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isDark
                      ? 'border-white/10 bg-[#1B1B1F] text-neutral-200 hover:border-white/25 hover:text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModal('signup')}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isDark
                      ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200'
                      : 'bg-[#0B0B0C] text-white hover:bg-neutral-800'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className={`md:hidden flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                isDark
                  ? 'border-white/10 bg-[#1B1B1F] text-white'
                  : 'border-neutral-200 bg-neutral-100 text-[#0B0B0C]'
              }`}
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-down drawer */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden fixed inset-x-0 top-16 bottom-0 z-50 flex flex-col backdrop-blur-2xl ${
            isDark ? 'bg-[#0B0B0C]/98' : 'bg-[#F5F5F7]/98'
          }`}
        >
          <nav className="flex flex-col gap-2 p-5">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.href;
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => navTo(link.href)}
                  className={`rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-colors ${
                    active
                      ? isDark
                        ? 'border-white bg-white text-[#0B0B0C]'
                        : 'border-[#0B0B0C] bg-[#0B0B0C] text-white'
                      : isDark
                        ? 'border-white/[0.08] bg-[#111113] text-neutral-200'
                        : 'border-neutral-200 bg-white text-[#0B0B0C]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div
            className={`mt-auto border-t p-5 ${
              isDark ? 'border-white/[0.08]' : 'border-neutral-200'
            }`}
          >
            {currentUser ? (
              <button
                type="button"
                onClick={() => navTo('/profile')}
                className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 ${
                  isDark
                    ? 'border-white/10 bg-[#111113] text-white'
                    : 'border-neutral-200 bg-white text-[#0B0B0C]'
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    isDark ? 'bg-white text-[#0B0B0C]' : 'bg-[#0B0B0C] text-white'
                  }`}
                >
                  {currentUser.username.charAt(0).toUpperCase()}
                </span>
                <div className="text-left">
                  <p className="text-sm font-semibold">{currentUser.username}</p>
                  <p className="text-xs text-neutral-400">View Profile &amp; Stats</p>
                </div>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthModal('login');
                  }}
                  className={`rounded-full border py-3 text-sm font-semibold ${
                    isDark
                      ? 'border-white/15 bg-[#17171A] text-white'
                      : 'border-neutral-300 bg-white text-[#0B0B0C]'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthModal('signup');
                  }}
                  className={`rounded-full py-3 text-sm font-semibold ${
                    isDark ? 'bg-white text-[#0B0B0C]' : 'bg-[#0B0B0C] text-white'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {authModal && <AuthModal initialMode={authModal} onClose={() => setAuthModal(null)} />}
    </>
  );
}
