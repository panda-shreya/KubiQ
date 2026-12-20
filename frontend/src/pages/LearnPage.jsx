import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  FileText,
  Layers,
  Map,
  Check,
} from 'lucide-react';
import PageNavbar from '../components/PageNavbar';
import { useTheme } from '../context/ThemeContext';

const SLIDE_LABELS = ['Start', 'Method', 'Notation', 'Resources'];

const FACE_MOVES = [
  { letter: 'R', label: 'Right' },
  { letter: 'L', label: 'Left' },
  { letter: 'U', label: 'Up' },
  { letter: 'D', label: 'Down' },
  { letter: 'F', label: 'Front' },
  { letter: 'B', label: 'Back' },
  { letter: 'M', label: 'Middle (between R & L)' },
  { letter: 'E', label: 'Equator (between U & D)' },
  { letter: 'S', label: 'Standing (between F & B)' },
];

const MODIFIERS = [
  { code: 'R', desc: 'Clockwise 90° turn of the right face' },
  { code: "R'", desc: 'Counter-clockwise 90° turn ("R prime")' },
  { code: 'R2', desc: '180° double turn (direction does not matter)' },
];

export default function LearnPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const slidesRef = useRef([]);
  const toastTimerRef = useRef(null);
  const totalSlides = 4;

  const goToSlide = (index) => {
    if (index < 0 || index >= totalSlides || index === currentSlide || isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide(index);
    if (slidesRef.current[index]) {
      slidesRef.current[index].scrollTop = 0;
    }
    setTimeout(() => setIsTransitioning(false), 550);
  };

  const nextSlide = () => goToSlide(currentSlide + 1);
  const prevSlide = () => goToSlide(currentSlide - 1);

  useEffect(() => {
    const handleWheel = (e) => {
      if (isTransitioning) return;
      const slide = slidesRef.current[currentSlide];
      if (!slide) return;
      const scrollable = slide.scrollHeight > slide.clientHeight + 5;
      if (scrollable) {
        const atTop = slide.scrollTop <= 0;
        const atBottom = slide.scrollTop + slide.clientHeight >= slide.scrollHeight - 5;
        if (e.deltaY > 0 && !atBottom) return;
        if (e.deltaY < 0 && !atTop) return;
      }
      if (Math.abs(e.deltaY) < 30) return;
      if (e.deltaY > 0) nextSlide();
      else prevSlide();
    };
    document.addEventListener('wheel', handleWheel, { passive: true });
    return () => document.removeEventListener('wheel', handleWheel);
  }, [currentSlide, isTransitioning]);

  useEffect(() => {
    const handleKeydown = (e) => {
      if (isTransitioning) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        prevSlide();
      }
    };
    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, [currentSlide, isTransitioning]);

  const [touchStart, setTouchStart] = useState({ x: 0, y: 0 });
  const handleTouchStart = (e) => {
    setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };
  const handleTouchEnd = (e) => {
    if (isTransitioning) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 60) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  const showToastMessage = (message) => {
    setToastMessage(message);
    setShowToast(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setShowToast(false), 2000);
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToastMessage(`Copied: ${text}`);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showToastMessage(`Copied: ${text}`);
    }
  };

  const cardClass = isDark
    ? 'border-white/[0.08] bg-[#111113] hover:border-white/25'
    : 'border-neutral-200 bg-white shadow-sm hover:border-neutral-400';
  const headingText = isDark ? 'text-white' : 'text-[#0B0B0C]';
  const mutedText = isDark ? 'text-neutral-400' : 'text-neutral-600';
  const primaryBtn = isDark ? 'kubiq-btn-primary' : 'kubiq-btn-dark';

  const slides = [
    <div key={0} className="mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
      <span
        className={`mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] ${
          isDark
            ? 'border-white/12 bg-[#17171A] text-neutral-300'
            : 'border-neutral-300 bg-neutral-100 text-[#0B0B0C]'
        }`}
      >
        <BookOpen size={13} />
        Solving Curriculum
      </span>
      <h1 className={`font-display text-4xl font-extrabold tracking-tight sm:text-6xl ${headingText}`}>
        Learn the{' '}
        <span
          className={
            isDark
              ? 'bg-gradient-to-b from-white to-neutral-500 bg-clip-text text-transparent'
              : 'text-neutral-500'
          }
        >
          Cube
        </span>
      </h1>
      <p className={`mt-5 max-w-lg text-base leading-relaxed sm:text-lg ${mutedText}`}>
        Follow a visual, beginner-friendly guide to understand cube notation, build layer-by-layer intuition, and practice in 3D.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => goToSlide(1)} className={`${primaryBtn} px-6 py-3 text-sm`}>
          <span>Start Learning</span>
          <ArrowRight size={15} />
        </button>
        <button
          type="button"
          onClick={() => goToSlide(2)}
          className={`rounded-full border px-5 py-3 text-sm font-semibold transition-colors ${
            isDark
              ? 'border-white/15 bg-[#17171A] text-neutral-200 hover:border-white/35 hover:text-white'
              : 'border-neutral-300 bg-white text-[#0B0B0C] hover:border-neutral-500'
          }`}
        >
          Jump to Notation
        </button>
      </div>
    </div>,

    <div key={1} className="mx-auto flex min-h-full max-w-5xl flex-col justify-center px-6 py-14">
      <div className="mx-auto mb-12 max-w-xl text-center">
        <p className={`font-mono text-xs font-semibold uppercase tracking-[0.2em] ${mutedText}`}>
          Introduction
        </p>
        <h2 className={`mt-2.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl ${headingText}`}>
          How This Guide Works
        </h2>
        <p className={`mt-3 text-sm leading-relaxed sm:text-base ${mutedText}`}>
          We break the solve into manageable layers. Each step builds on the last, turning chaos into structure one piece at a time.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          {
            icon: Layers,
            title: 'Layer-by-Layer',
            desc: 'Solve the cube one horizontal layer at a time — the most intuitive method for beginners.',
          },
          {
            icon: Eye,
            title: 'Visual & Step-by-Step',
            desc: 'Each stage includes animations, explanations, and clear algorithm notation so you never feel lost.',
          },
          {
            icon: Box,
            title: 'Practice in 3D Studio',
            desc: 'Try every algorithm directly on the live 3D cube. Experiment, scramble, reset, and build intuition.',
          },
        ].map((item) => {
          const ItemIcon = item.icon;
          return (
            <div
              key={item.title}
              className={`rounded-[22px] border p-7 transition-all hover:-translate-y-1 ${cardClass}`}
            >
              <div
                className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-full border ${
                  isDark
                    ? 'border-white/12 bg-[#1B1B1F] text-white'
                    : 'border-neutral-200 bg-neutral-100 text-[#0B0B0C]'
                }`}
              >
                <ItemIcon size={19} />
              </div>
              <h3 className={`font-heading text-lg font-bold ${headingText}`}>{item.title}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>,

    <div key={2} className="mx-auto flex min-h-full max-w-5xl flex-col justify-center px-6 py-14">
      <div className="mx-auto mb-10 max-w-xl text-center">
        <p className={`font-mono text-xs font-semibold uppercase tracking-[0.2em] ${mutedText}`}>
          Fundamentals
        </p>
        <h2 className={`mt-2.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl ${headingText}`}>
          Cube Notation
        </h2>
        <p className={`mt-3 text-sm leading-relaxed sm:text-base ${mutedText}`}>
          Click any tile to copy its notation symbol. Letters represent a 90° clockwise turn of that face.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h3 className={`font-heading text-base font-bold ${headingText}`}>Face &amp; Slice Moves</h3>
          <p className={`mt-1 mb-4 text-xs ${mutedText}`}>
            Tap any move tile below to copy it to your clipboard.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {FACE_MOVES.map(({ letter, label }) => (
              <button
                key={letter}
                type="button"
                onClick={() => copyToClipboard(letter)}
                className={`group flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all hover:-translate-y-0.5 active:scale-95 ${cardClass}`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`font-mono text-2xl font-bold ${headingText}`}>{letter}</span>
                  <Copy size={11} className="opacity-0 transition-opacity group-hover:opacity-60 text-neutral-400" />
                </div>
                <span className={`mt-1 text-[11px] leading-tight ${mutedText}`}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h3 className={`font-heading text-base font-bold ${headingText}`}>Modifiers</h3>
          <p className={`mt-1 mb-4 text-xs ${mutedText}`}>
            Combine face letters with modifiers to describe every rotation.
          </p>
          <div className="space-y-3">
            {MODIFIERS.map(({ code, desc }) => (
              <button
                key={code}
                type="button"
                onClick={() => copyToClipboard(code)}
                className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.99] ${cardClass}`}
              >
                <code
                  className={`flex h-11 w-12 shrink-0 items-center justify-center rounded-xl border font-mono text-base font-bold ${
                    isDark
                      ? 'border-white/15 bg-[#17171A] text-white'
                      : 'border-neutral-300 bg-neutral-100 text-[#0B0B0C]'
                  }`}
                >
                  {code}
                </code>
                <span className={`text-sm ${mutedText}`}>{desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>,

    <div key={3} className="mx-auto flex min-h-full max-w-5xl flex-col justify-center px-6 py-14 pb-24">
      <div className="mx-auto mb-10 max-w-xl text-center">
        <p className={`font-mono text-xs font-semibold uppercase tracking-[0.2em] ${mutedText}`}>
          Go Further
        </p>
        <h2 className={`mt-2.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl ${headingText}`}>
          Reference Resources
        </h2>
        <p className={`mt-3 text-sm leading-relaxed sm:text-base ${mutedText}`}>
          Walkthroughs, algorithm sheets, and diagrams to deepen your solving speed.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            type: 'Interactive',
            title: "Beginner's Full Tutorial",
            desc: 'Guided layer-by-layer walkthrough beside a live 3D cube.',
            icon: Layers,
            action: () => navigate('/step-by-step'),
          },
          {
            type: 'Reference',
            title: 'OLL Algorithms',
            desc: 'All 57 OLL cases with orientation diagrams.',
            icon: FileText,
            action: () => window.open('/OLL_Algorithms.pdf', '_blank'),
          },
          {
            type: 'Reference',
            title: 'PLL Algorithms',
            desc: 'All 21 PLL cases for permuting the last layer.',
            icon: FileText,
            action: () => window.open('/PLL_Algorithms.pdf', '_blank'),
          },
          {
            type: 'Diagram',
            title: 'Color Scheme & Map',
            desc: 'Visual reference for color placement and notation.',
            icon: Map,
            action: () => window.open('/Color_Scheme_Notation_Map.pdf', '_blank'),
          },
        ].map((res) => {
          const ResIcon = res.icon;
          return (
            <button
              key={res.title}
              type="button"
              onClick={res.action}
              className={`group flex flex-col items-start rounded-[22px] border p-6 text-left transition-all hover:-translate-y-1 ${cardClass}`}
            >
              <div className="mb-4 flex w-full items-center justify-between">
                <span className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${mutedText}`}>
                  {res.type}
                </span>
                <ResIcon size={16} className="text-neutral-400 transition-colors group-hover:text-white" />
              </div>
              <h3 className={`font-heading text-base font-bold ${headingText}`}>{res.title}</h3>
              <p className={`mt-2 text-xs leading-relaxed ${mutedText}`}>{res.desc}</p>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => navigate('/simulator')}
        className={`mt-6 flex w-full flex-col items-center justify-between gap-4 rounded-[22px] border p-7 text-center transition-all sm:flex-row sm:text-left ${cardClass}`}
      >
        <div>
          <h3 className={`font-display text-xl font-bold ${headingText}`}>Ready to try it live?</h3>
          <p className={`mt-1 text-sm ${mutedText}`}>
            Put these concepts into practice inside the interactive 3D Studio.
          </p>
        </div>
        <span className={`${primaryBtn} shrink-0 px-5 py-2.5 text-sm`}>
          <span>Open 3D Studio</span>
          <ArrowRight size={15} />
        </span>
      </button>
    </div>,
  ];

  return (
    <div
      className={`flex h-screen flex-col overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#0B0B0C] text-white' : 'bg-[#F5F5F7] text-[#0B0B0C]'
      }`}
    >
      <PageNavbar />

      {/* Sub-navigation bar */}
      <div
        className={`shrink-0 border-b backdrop-blur-md ${
          isDark
            ? 'border-white/[0.07] bg-[#111113]/90'
            : 'border-neutral-200 bg-white/90'
        }`}
      >
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4 sm:px-6">
          <span className={`font-mono text-[11px] font-semibold uppercase tracking-[0.18em] ${mutedText}`}>
            Learn Hub
          </span>
          <div className="flex items-center gap-1">
            {SLIDE_LABELS.map((label, index) => (
              <button
                key={label}
                type="button"
                onClick={() => goToSlide(index)}
                className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${
                  currentSlide === index
                    ? isDark
                      ? 'bg-white text-[#0B0B0C]'
                      : 'bg-[#0B0B0C] text-white'
                    : isDark
                      ? 'text-neutral-400 hover:text-white'
                      : 'text-neutral-500 hover:text-[#0B0B0C]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <div
          className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${totalSlides * 100}vw`, transform: `translateX(-${currentSlide * 100}vw)` }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {slides.map((slide, index) => (
            <section
              key={index}
              ref={(el) => {
                slidesRef.current[index] = el;
              }}
              className={`h-full w-screen shrink-0 overflow-y-auto ${
                index % 2 === 1
                  ? isDark
                    ? 'bg-[#0F0F11]'
                    : 'bg-[#EFEFF1]'
                  : ''
              }`}
            >
              {slide}
            </section>
          ))}
        </div>

        {/* Bottom Floating Controls */}
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex items-center justify-between px-5 sm:px-8">
          <button
            type="button"
            onClick={prevSlide}
            disabled={currentSlide === 0}
            aria-label="Previous slide"
            className={`pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all disabled:opacity-25 ${
              isDark
                ? 'border-white/15 bg-[#161618]/90 text-white hover:bg-white hover:text-[#0B0B0C]'
                : 'border-neutral-300 bg-white text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white'
            }`}
          >
            <ChevronLeft size={18} />
          </button>

          <div
            className={`pointer-events-auto flex items-center gap-2 rounded-full border px-4 py-2 backdrop-blur-md ${
              isDark
                ? 'border-white/10 bg-[#161618]/90'
                : 'border-neutral-200 bg-white shadow-sm'
            }`}
          >
            {Array.from({ length: totalSlides }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goToSlide(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  currentSlide === i
                    ? isDark
                      ? 'w-6 bg-white'
                      : 'w-6 bg-[#0B0B0C]'
                    : isDark
                      ? 'w-2 bg-neutral-600 hover:bg-neutral-400'
                      : 'w-2 bg-neutral-300 hover:bg-neutral-500'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={nextSlide}
            disabled={currentSlide === totalSlides - 1}
            aria-label="Next slide"
            className={`pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all disabled:opacity-25 ${
              isDark
                ? 'border-white/15 bg-[#161618]/90 text-white hover:bg-white hover:text-[#0B0B0C]'
                : 'border-neutral-300 bg-white text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white'
            }`}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Copy Toast */}
        <div
          className={`fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs font-semibold shadow-2xl transition-all duration-200 ${
            isDark
              ? 'border-white bg-white text-[#0B0B0C]'
              : 'border-[#0B0B0C] bg-[#0B0B0C] text-white'
          } ${showToast ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0 pointer-events-none'}`}
        >
          <Check size={13} />
          {toastMessage}
        </div>
      </div>
    </div>
  );
}
