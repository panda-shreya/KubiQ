import { useState, useEffect, useRef } from 'react';
import { Check, ChevronLeft, ChevronRight, Play, RotateCcw, Shuffle } from 'lucide-react';
import { TOTAL_STEPS } from './stepsData';

function parseAlgorithmMoves(movesStr) {
  return movesStr.split(/\s+/).filter(Boolean);
}

export default function GuidePanel({
  currentStep,
  currentIndex,
  totalSlides,
  canPrev,
  canNext,
  onPrev,
  onNext,
  onApplyAlgorithm,
  onScramble,
  isScrambled,
  queueActive,
  isDark,
  onNavigateSimulator,
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setImgLoaded(false);
    const timer = setTimeout(() => {
      if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) {
        setImgLoaded(true);
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [currentStep.gif]);

  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const textBody = isDark ? 'text-neutral-300' : 'text-neutral-600';
  const isLastSlide = currentIndex === totalSlides - 1;
  const nextBlocked = currentStep.step === 0 && !isScrambled;
  const progressPct = ((currentIndex + 1) / totalSlides) * 100;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Monochrome progress hairline */}
      <div className={`h-1 shrink-0 ${isDark ? 'bg-[#1F1F23]' : 'bg-neutral-200'}`}>
        <div
          className={`h-full transition-all duration-500 ease-out ${
            isDark ? 'bg-white' : 'bg-[#0B0B0C]'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${
                isDark
                  ? 'border-white/15 bg-[#1B1B1F] text-neutral-200'
                  : 'border-neutral-300 bg-neutral-100 text-[#0B0B0C]'
              }`}
            >
              {currentStep.title}
            </span>
            <h2
              className={`mt-2.5 font-display text-2xl font-bold tracking-tight ${
                isDark ? 'text-white' : 'text-[#0B0B0C]'
              }`}
            >
              {currentStep.subtitle}
            </h2>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums ${
              isDark
                ? 'border-white/10 bg-[#17171A] text-neutral-300'
                : 'border-neutral-200 bg-neutral-100 text-neutral-600'
            }`}
          >
            {currentIndex + 1} / {totalSlides}
          </span>
        </div>

        {currentStep.gif ? (
          <div
            className={`relative overflow-hidden rounded-2xl border ${
              isDark
                ? 'border-white/[0.08] bg-[#0B0B0C]'
                : 'border-neutral-200 bg-[#F5F5F7]'
            }`}
            style={{ minHeight: '190px' }}
          >
            {!imgLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5">
                <div
                  className={`h-8 w-8 rounded-full border-2 animate-spin ${
                    isDark
                      ? 'border-white/15 border-t-white'
                      : 'border-neutral-300 border-t-[#0B0B0C]'
                  }`}
                />
                <p className={`font-mono text-[10px] uppercase tracking-wider ${muted}`}>
                  Loading visual...
                </p>
              </div>
            )}
            <img
              ref={imgRef}
              key={currentStep.gif}
              src={currentStep.gif}
              alt={currentStep.subtitle}
              onLoad={() => setImgLoaded(true)}
              className={`h-auto w-full rounded-2xl transition-opacity duration-300 ${
                imgLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        ) : (
          <div
            className={`flex items-center justify-center rounded-2xl border p-8 ${
              isDark
                ? 'border-white/[0.08] bg-[#17171A]'
                : 'border-neutral-200 bg-[#F5F5F7]'
            }`}
          >
            <RotateCcw size={32} className={muted} />
          </div>
        )}

        <div className="space-y-3">
          {currentStep.text.split('\n\n').map((para, i) => (
            <p key={i} className={`text-sm leading-relaxed sm:text-[0.95rem] ${textBody}`}>
              {para.split('\n').map((line, j) => (
                <span key={j}>
                  {j > 0 && <br />}
                  {line}
                </span>
              ))}
            </p>
          ))}
        </div>

        {/* Scramble gate CTA */}
        {currentStep.step === 0 && (
          <div
            className={`rounded-2xl border p-4 ${
              isDark
                ? 'border-white/12 bg-[#17171A]'
                : 'border-neutral-200 bg-[#F5F5F7]'
            }`}
          >
            <button
              type="button"
              onClick={onScramble}
              disabled={queueActive || isScrambled}
              className={`flex w-full items-center justify-center gap-2 rounded-full py-3.5 font-mono text-xs font-bold uppercase tracking-wider transition-all ${
                isScrambled
                  ? isDark
                    ? 'border border-white/25 bg-[#202024] text-white cursor-default'
                    : 'border border-neutral-400 bg-neutral-200 text-[#0B0B0C] cursor-default'
                  : queueActive
                    ? 'opacity-40 cursor-not-allowed bg-neutral-600 text-white'
                    : isDark
                      ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200 active:scale-[0.98]'
                      : 'bg-[#0B0B0C] text-white hover:bg-neutral-800 active:scale-[0.98]'
              }`}
            >
              {isScrambled ? <Check size={16} /> : <Shuffle size={16} />}
              {isScrambled ? 'Cube Scrambled — Click Next' : 'Scramble the Cube to Start'}
            </button>
            {!isScrambled && !queueActive && (
              <p className={`mt-2.5 text-center font-mono text-[11px] ${muted}`}>
                Scramble first so you can follow along on the 3D cube.
              </p>
            )}
          </div>
        )}

        {/* Clickable algorithm cards */}
        {currentStep.algorithms.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <p className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${muted}`}>
              Execute on 3D Cube
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {currentStep.algorithms.map((alg, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onApplyAlgorithm(parseAlgorithmMoves(alg.moves))}
                  disabled={queueActive}
                  className={`group flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                    queueActive
                      ? isDark
                        ? 'border-white/[0.06] bg-[#151518] text-neutral-600 cursor-not-allowed'
                        : 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
                      : isDark
                        ? 'border-white/10 bg-[#17171A] hover:border-white hover:bg-[#202024] active:scale-[0.98]'
                        : 'border-neutral-200 bg-[#F5F5F7] hover:border-[#0B0B0C] hover:bg-white active:scale-[0.98]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold ${
                        queueActive
                          ? ''
                          : isDark
                            ? 'text-white'
                            : 'text-[#0B0B0C]'
                      }`}
                    >
                      {alg.moves}
                    </span>
                    <Play
                      size={11}
                      fill="currentColor"
                      className={queueActive ? 'opacity-30' : 'shrink-0'}
                    />
                  </div>
                  <span className={`mt-1 text-[11px] ${muted}`}>{alg.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pinned bottom navigation */}
      <div
        className={`flex shrink-0 items-center justify-between border-t px-5 py-3.5 ${
          isDark ? 'border-white/[0.08] bg-[#111113]' : 'border-neutral-200 bg-white'
        }`}
      >
        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL_STEPS + 2 }).map((_, i) => {
            const stepNum = i - 1;
            const isCurrentStep =
              currentStep.step === stepNum ||
              (i === 0 && currentStep.step === 0) ||
              (i === TOTAL_STEPS + 1 && isLastSlide);
            return (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isCurrentStep
                    ? isDark
                      ? 'w-5 bg-white'
                      : 'w-5 bg-[#0B0B0C]'
                    : isDark
                      ? 'w-1.5 bg-neutral-700'
                      : 'w-1.5 bg-neutral-300'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={!canPrev}
            className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${
              canPrev
                ? isDark
                  ? 'border-white/15 bg-[#17171A] text-neutral-200 hover:border-white/35 hover:text-white'
                  : 'border-neutral-300 bg-white text-[#0B0B0C] hover:border-neutral-500'
                : isDark
                  ? 'border-white/[0.06] bg-[#141416] text-neutral-600 cursor-not-allowed'
                  : 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
            }`}
          >
            <ChevronLeft size={13} />
            Prev
          </button>

          {isLastSlide ? (
            <button
              type="button"
              onClick={onNavigateSimulator}
              className={`inline-flex items-center gap-1 rounded-full px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${
                isDark
                  ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200'
                  : 'bg-[#0B0B0C] text-white hover:bg-neutral-800'
              }`}
            >
              Open Free Studio
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              disabled={!canNext || nextBlocked}
              title={nextBlocked ? 'Scramble the cube first' : ''}
              className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${
                canNext && !nextBlocked
                  ? isDark
                    ? 'border-white bg-white text-[#0B0B0C] hover:bg-neutral-200'
                    : 'border-[#0B0B0C] bg-[#0B0B0C] text-white hover:bg-neutral-800'
                  : isDark
                    ? 'border-white/[0.06] bg-[#141416] text-neutral-600 cursor-not-allowed'
                    : 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
              }`}
            >
              {nextBlocked ? 'Scramble First' : 'Next'}
              <ChevronRight size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
