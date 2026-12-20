import { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Gamepad2, Play, Sparkles, X } from 'lucide-react';
import {
  QUICK_ALGORITHMS,
  QUICK_ALGORITHMS_2X2,
  QUICK_ALGORITHMS_4X4,
  SIMULATOR_CONTROL_SECTIONS,
  TUTORIAL_STEPS,
  TUTORIAL_STEPS_2X2,
  TUTORIAL_STEPS_4X4,
} from './simulatorConstants';

const TABS = [
  { id: 'guide', label: 'Guide', icon: BookOpen },
  { id: 'algorithms', label: 'Algos', icon: Sparkles },
  { id: 'controls', label: 'Controls', icon: Gamepad2 },
];

export default function TutorialPanel({
  cubeSize,
  isDark = true,
  onApplyAlgorithm,
  onTutorialStepChange,
  queueActive,
  isDrawer = false,
  drawerOpen = false,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('guide');
  const [tutorialStep, setTutorialStep] = useState(0);
  const [controlSection, setControlSection] = useState(0);

  const steps =
    cubeSize === 2 ? TUTORIAL_STEPS_2X2 : cubeSize === 4 ? TUTORIAL_STEPS_4X4 : TUTORIAL_STEPS;
  const algorithms =
    cubeSize === 2 ? QUICK_ALGORITHMS_2X2 : cubeSize === 4 ? QUICK_ALGORITHMS_4X4 : QUICK_ALGORITHMS;

  useEffect(() => {
    setTutorialStep(0);
    setControlSection(0);
  }, [cubeSize]);

  useEffect(() => {
    const activeStep = steps[tutorialStep];
    onTutorialStepChange?.({
      index: tutorialStep,
      title: activeStep?.title ?? '',
    });
  }, [onTutorialStepChange, steps, tutorialStep]);

  useEffect(() => {
    if (!isDrawer || !drawerOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [drawerOpen, isDrawer, onClose]);

  const handleApplyQuickAlgorithm = (moves) => {
    onApplyAlgorithm(moves);
    onClose?.();
  };

  const tabBar = (
    <div
      className={`border-b px-4 py-3 ${
        isDark ? 'border-white/[0.08]' : 'border-neutral-200'
      }`}
    >
      <div
        className={`grid grid-cols-3 gap-1 rounded-full border p-1 ${
          isDark
            ? 'border-white/[0.08] bg-[#17171A]'
            : 'border-neutral-200 bg-neutral-100'
        }`}
      >
        {TABS.map((tab) => {
          const TabIcon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[11px] font-semibold transition-all ${
                active
                  ? isDark
                    ? 'bg-white text-[#0B0B0C]'
                    : 'bg-[#0B0B0C] text-white'
                  : isDark
                    ? 'text-neutral-400 hover:text-white'
                    : 'text-neutral-500 hover:text-[#0B0B0C]'
              }`}
            >
              <TabIcon size={12} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  const panelBody = (
    <>
      {tabBar}

      {/* pb-20 ensures floating AI Coach trigger never covers the bottom card */}
      <div className="flex-1 overflow-y-auto p-4 pb-20">
        {activeTab === 'guide' && (
          <div className="flex flex-col gap-2">
            {steps.map((step, index) => {
              const selected = tutorialStep === index;
              return (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => setTutorialStep(index)}
                  className={`flex flex-col rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? isDark
                        ? 'border-white/30 bg-[#1B1B1F]'
                        : 'border-neutral-400 bg-neutral-100'
                      : isDark
                        ? 'border-white/[0.07] bg-[#151518] hover:border-white/20'
                        : 'border-neutral-200 bg-[#F5F5F7] hover:border-neutral-300'
                  }`}
                >
                  <div className="flex w-full items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                        selected
                          ? isDark
                            ? 'bg-white text-[#0B0B0C]'
                            : 'bg-[#0B0B0C] text-white'
                          : isDark
                            ? 'bg-[#26262B] text-neutral-400'
                            : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`flex-1 font-heading text-sm font-bold ${
                        isDark ? 'text-white' : 'text-[#0B0B0C]'
                      }`}
                    >
                      {step.title}
                    </span>
                    <ChevronRight
                      size={14}
                      className={`shrink-0 transition-transform ${
                        selected
                          ? isDark
                            ? 'rotate-90 text-white'
                            : 'rotate-90 text-[#0B0B0C]'
                          : isDark
                            ? 'text-neutral-500'
                            : 'text-neutral-400'
                      }`}
                    />
                  </div>
                  {selected && (
                    <p
                      className={`mt-3 border-t pt-3 text-xs leading-relaxed ${
                        isDark
                          ? 'border-white/10 text-neutral-300'
                          : 'border-neutral-200 text-neutral-600'
                      }`}
                    >
                      {step.body}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {activeTab === 'algorithms' && (
          <div className="flex flex-col gap-3">
            <p
              className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${
                isDark ? 'text-neutral-500' : 'text-neutral-400'
              }`}
            >
              {cubeSize}×{cubeSize} Quick Algorithms
            </p>
            {algorithms.map(({ name, moves }) => (
              <div
                key={name}
                className={`rounded-2xl border p-3.5 transition-colors ${
                  isDark
                    ? 'border-white/[0.08] bg-[#17171A] hover:border-white/25'
                    : 'border-neutral-200 bg-[#F5F5F7] hover:border-neutral-400'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p
                    className={`font-heading text-xs font-bold ${
                      isDark ? 'text-white' : 'text-[#0B0B0C]'
                    }`}
                  >
                    {name}
                  </p>
                  <span
                    className={`font-mono text-[10px] ${
                      isDark ? 'text-neutral-500' : 'text-neutral-400'
                    }`}
                  >
                    {moves.length} moves
                  </span>
                </div>
                <p
                  className={`break-words rounded-xl border px-2.5 py-2 font-mono text-xs font-semibold ${
                    isDark
                      ? 'border-white/[0.07] bg-[#0B0B0C] text-white'
                      : 'border-neutral-200 bg-white text-[#0B0B0C]'
                  }`}
                >
                  {moves.join(' ')}
                </p>
                <button
                  type="button"
                  onClick={() => handleApplyQuickAlgorithm(moves)}
                  disabled={queueActive}
                  className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full border py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-all ${
                    queueActive
                      ? isDark
                        ? 'cursor-not-allowed border-white/[0.06] bg-[#111113] text-neutral-600'
                        : 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400'
                      : isDark
                        ? 'border-white/15 bg-[#202024] text-white hover:bg-white hover:text-[#0B0B0C]'
                        : 'border-neutral-300 bg-white text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white'
                  }`}
                >
                  <Play size={10} fill="currentColor" />
                  Apply Sequence
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'controls' && (
          <div className="flex flex-col gap-2.5">
            {SIMULATOR_CONTROL_SECTIONS.map((section, index) => {
              const expanded = controlSection === index;
              return (
                <div
                  key={section.title}
                  className={`rounded-2xl border transition-colors ${
                    expanded
                      ? isDark
                        ? 'border-white/25 bg-[#1B1B1F]'
                        : 'border-neutral-400 bg-neutral-100'
                      : isDark
                        ? 'border-white/[0.08] bg-[#151518]'
                        : 'border-neutral-200 bg-[#F5F5F7]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setControlSection((current) => (current === index ? -1 : index))
                    }
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <p
                      className={`font-heading text-sm font-bold ${
                        isDark ? 'text-white' : 'text-[#0B0B0C]'
                      }`}
                    >
                      {section.title}
                    </p>
                    <ChevronRight
                      size={14}
                      className={`shrink-0 transition-transform ${
                        expanded
                          ? isDark
                            ? 'rotate-90 text-white'
                            : 'rotate-90 text-[#0B0B0C]'
                          : isDark
                            ? 'text-neutral-500'
                            : 'text-neutral-400'
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="px-4 pb-3.5">
                      <p
                        className={`text-xs leading-relaxed ${
                          isDark ? 'text-neutral-300' : 'text-neutral-600'
                        }`}
                      >
                        {section.body}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );

  if (isDrawer) {
    return (
      <>
        <div
          className={`fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-200 lg:hidden ${
            drawerOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
          onClick={onClose}
        />
        <aside
          className={`fixed inset-y-0 right-0 z-50 flex w-[min(92vw,360px)] max-w-full flex-col border-l shadow-2xl transition-transform duration-300 lg:hidden ${
            isDark
              ? 'border-white/[0.1] bg-[#111113]'
              : 'border-neutral-200 bg-white'
          } ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
          aria-hidden={!drawerOpen}
        >
          <div
            className={`flex items-center justify-between border-b px-4 py-3.5 ${
              isDark ? 'border-white/[0.08]' : 'border-neutral-200'
            }`}
          >
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                Inspector
              </p>
              <p
                className={`font-heading text-sm font-bold ${
                  isDark ? 'text-white' : 'text-[#0B0B0C]'
                }`}
              >
                {cubeSize}×{cubeSize} Studio Guide
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close guide"
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                isDark
                  ? 'border-white/10 bg-[#1B1B1F] text-neutral-300 hover:border-white/30 hover:text-white'
                  : 'border-neutral-200 bg-neutral-100 text-neutral-600 hover:text-[#0B0B0C]'
              }`}
            >
              <X size={15} />
            </button>
          </div>
          {panelBody}
        </aside>
      </>
    );
  }

  return (
    <aside
      className={`hidden lg:flex lg:w-[270px] lg:min-w-[270px] xl:w-[310px] xl:min-w-[310px] flex-col border-l transition-colors ${
        isDark
          ? 'border-white/[0.08] bg-[#111113]'
          : 'border-neutral-200 bg-white'
      }`}
    >
      <div
        className={`border-b px-4 py-3.5 ${
          isDark ? 'border-white/[0.08]' : 'border-neutral-200'
        }`}
      >
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
          Inspector
        </p>
        <h2
          className={`mt-0.5 font-heading text-base font-bold ${
            isDark ? 'text-white' : 'text-[#0B0B0C]'
          }`}
        >
          {cubeSize}×{cubeSize} Studio Guide
        </h2>
      </div>
      {panelBody}
    </aside>
  );
}
