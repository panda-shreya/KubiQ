import { useEffect, useRef } from 'react';
import { Check, Play, RotateCcw, Shuffle, Square, Timer } from 'lucide-react';
import { CUBE_SIZE_OPTIONS } from './simulatorConstants';

const FACE_DOT_COLOR = {
  U: '#FFFFFF',
  D: '#FFD700',
  R: '#EF4444',
  L: '#FF8C00',
  F: '#22C55E',
  B: '#3B82F6',
  M: '#D4D4D8',
  E: '#A1A1AA',
  S: '#71717A',
};

function getFaceDotColor(label) {
  const key = label?.charAt(0)?.toUpperCase();
  return FACE_DOT_COLOR[key] ?? '#A1A1AA';
}

export default function SimulatorControls({
  activeMove,
  cubeSize,
  interactionLocked,
  isDark = true,
  isTimedSolveSession = false,
  keyMap,
  manualInputLocked,
  moveHistory,
  moveGroups,
  onMoveSelect,
  onReset,
  onScramble,
  onSolve,
  onSizeChange,
  onTimerAction,
  onTimerReset,
  scrambleMoveCount = 0,
  scrambleSeq,
  solveDepth,
  timerMs = 0,
  timerPrimed = false,
  timerRunning = false,
}) {
  const isTimedSolve = isTimedSolveSession || timerPrimed || timerRunning;
  const actionsDisabled = interactionLocked || solveDepth === 0 || isTimedSolve;
  const hiddenMoves = /^[xyXY]'?$/;

  const visibleScrambleMoves =
    !isTimedSolve && scrambleSeq.length > 0
      ? moveHistory.slice(0, scrambleSeq.length).filter((m) => !hiddenMoves.test(m))
      : [];

  const visibleUserMoves = (
    isTimedSolve
      ? moveHistory.slice(scrambleMoveCount)
      : moveHistory.slice(scrambleSeq.length)
  ).filter((m) => !hiddenMoves.test(m));

  const dimScramble = visibleUserMoves.length > 0;

  const historyScrollRef = useRef(null);
  const userScrolledUpRef = useRef(false);
  const totalVisibleMoves = visibleScrambleMoves.length + visibleUserMoves.length;

  useEffect(() => {
    const el = historyScrollRef.current;
    if (!el || userScrolledUpRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [totalVisibleMoves]);

  const handleHistoryScroll = () => {
    const el = historyScrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledUpRef.current = distanceFromBottom > 16;
  };

  const minutes = String(Math.floor(timerMs / 60000)).padStart(2, '0');
  const seconds = String(Math.floor((timerMs % 60000) / 1000)).padStart(2, '0');
  const centis = String(Math.floor((timerMs % 1000) / 10)).padStart(2, '0');

  const divider = isDark ? 'border-white/[0.08]' : 'border-neutral-200';
  const labelText = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const bodyText = isDark ? 'text-white' : 'text-[#0B0B0C]';

  return (
    <aside
      className={`w-full max-h-[42vh] shrink-0 flex flex-col overflow-y-auto border-b transition-colors md:max-h-none md:w-[272px] md:min-w-[235px] md:border-b-0 md:border-r lg:w-[288px] xl:w-[304px] ${divider} ${
        isDark ? 'bg-[#111113]' : 'bg-white'
      }`}
    >
      {/* Cube size selector + primary actions */}
      <div className={`border-b p-3 sm:p-4 ${divider}`}>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <p className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${labelText}`}>
            Cube Size
          </p>
          <div
            className={`grid grid-cols-2 gap-1 rounded-full border p-0.5 ${
              isDark
                ? 'border-white/[0.08] bg-[#17171A]'
                : 'border-neutral-200 bg-neutral-100'
            }`}
          >
            {CUBE_SIZE_OPTIONS.filter((s) => s !== 4).map((sizeOption) => {
              const selected = cubeSize === sizeOption;
              return (
                <button
                  key={sizeOption}
                  type="button"
                  onClick={() => onSizeChange(sizeOption)}
                  disabled={interactionLocked}
                  className={`rounded-full px-3.5 py-1 font-mono text-[11px] font-bold transition-all ${
                    selected
                      ? isDark
                        ? 'bg-white text-[#0B0B0C]'
                        : 'bg-[#0B0B0C] text-white'
                      : interactionLocked
                        ? 'text-neutral-500/50 cursor-not-allowed'
                        : isDark
                          ? 'text-neutral-400 hover:text-white'
                          : 'text-neutral-600 hover:text-[#0B0B0C]'
                  }`}
                >
                  {sizeOption}×{sizeOption}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={onScramble}
            disabled={interactionLocked}
            className={`flex min-w-0 items-center justify-center gap-1 rounded-full px-2 py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
              interactionLocked
                ? isDark
                  ? 'bg-white/15 text-white/40 cursor-not-allowed'
                  : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                : isDark
                  ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200 active:scale-95'
                  : 'bg-[#0B0B0C] text-white hover:bg-neutral-800 active:scale-95'
            }`}
          >
            <Shuffle size={11} className="shrink-0" />
            <span className="truncate">Scramble</span>
          </button>

          <button
            type="button"
            onClick={onSolve}
            disabled={actionsDisabled}
            className={`flex min-w-0 items-center justify-center gap-1 rounded-full border px-2 py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
              actionsDisabled
                ? isDark
                  ? 'border-white/[0.06] bg-[#151518] text-neutral-600 cursor-not-allowed'
                  : 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
                : isDark
                  ? 'border-white/30 bg-[#1B1B1F] text-white hover:bg-white hover:text-[#0B0B0C] active:scale-95'
                  : 'border-neutral-400 bg-white text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white active:scale-95'
            }`}
          >
            <Check size={11} className="shrink-0" />
            <span className="truncate">Solve</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={interactionLocked}
            className={`flex min-w-0 items-center justify-center gap-1 rounded-full border px-2 py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
              interactionLocked
                ? isDark
                  ? 'border-white/[0.06] bg-[#151518] text-neutral-600 cursor-not-allowed'
                  : 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
                : isDark
                  ? 'border-white/10 bg-[#17171A] text-neutral-300 hover:border-white/30 hover:text-white active:scale-95'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400 active:scale-95'
            }`}
          >
            <RotateCcw size={11} className="shrink-0" />
            <span className="truncate">Reset</span>
          </button>
        </div>
      </div>

      {/* Chronometer Module (Datara crisp light-weight readout style) */}
      <div className={`border-b p-3 sm:p-4 ${divider}`}>
        {/* Mobile compact bar */}
        <div
          className={`md:hidden rounded-2xl border px-3 py-2 transition-colors ${
            timerPrimed || timerRunning
              ? isDark
                ? 'border-white/35 bg-[#1B1B1F]'
                : 'border-neutral-400 bg-neutral-100'
              : isDark
                ? 'border-white/[0.08] bg-[#17171A]'
                : 'border-neutral-200 bg-[#F5F5F7]'
          }`}
        >
          {timerPrimed ? (
            <div className="flex items-center justify-between gap-2">
              <p className={`font-mono text-[10px] font-bold uppercase tracking-wider ${bodyText}`}>
                First move starts timer
              </p>
              <button
                type="button"
                onClick={onTimerReset}
                className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-wide ${
                  isDark
                    ? 'border-white/15 bg-[#111113] text-neutral-300'
                    : 'border-neutral-300 bg-white text-neutral-700'
                }`}
              >
                <RotateCcw size={9} />
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-0.5 tabular-nums">
                <span className={`font-mono text-xl font-medium tracking-tight ${bodyText}`}>
                  {minutes}:{seconds}
                </span>
                <span className={`font-mono text-sm font-normal ${labelText}`}>.{centis}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={onTimerReset}
                  disabled={interactionLocked && !timerPrimed}
                  className={`flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-wider transition-all ${
                    interactionLocked && !timerPrimed
                      ? 'opacity-35 cursor-not-allowed border-white/10'
                      : isDark
                        ? 'border-white/15 bg-[#111113] text-neutral-300 hover:text-white'
                        : 'border-neutral-300 bg-white text-neutral-700'
                  }`}
                >
                  <RotateCcw size={9} />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={onTimerAction}
                  disabled={interactionLocked || timerPrimed}
                  className={`flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-wider transition-all ${
                    interactionLocked || timerPrimed
                      ? isDark
                        ? 'bg-[#26262B] text-neutral-500 cursor-not-allowed'
                        : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                      : isDark
                        ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200 active:scale-95'
                        : 'bg-[#0B0B0C] text-white hover:bg-neutral-800 active:scale-95'
                  }`}
                >
                  {timerRunning ? <Square size={8} fill="currentColor" /> : <Play size={9} fill="currentColor" />}
                  {timerRunning ? 'Stop' : 'Start'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Desktop chronometer card */}
        <div
          className={`hidden md:block rounded-2xl border p-4 transition-colors ${
            timerPrimed || timerRunning
              ? isDark
                ? 'border-white/35 bg-[#1B1B1F]'
                : 'border-neutral-400 bg-neutral-100'
              : isDark
                ? 'border-white/[0.08] bg-[#17171A]'
                : 'border-neutral-200 bg-[#F5F5F7]'
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] ${labelText}`}>
              <Timer size={11} className={timerRunning ? bodyText : ''} />
              Chronometer
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${
                timerPrimed || timerRunning
                  ? isDark
                    ? 'bg-white text-[#0B0B0C]'
                    : 'bg-[#0B0B0C] text-white'
                  : isDark
                    ? 'bg-[#242428] text-neutral-400'
                    : 'bg-neutral-200 text-neutral-600'
              }`}
            >
              {timerPrimed ? 'Armed' : timerRunning ? 'Live' : 'Ready'}
            </span>
          </div>

          {timerPrimed ? (
            <p className={`py-2.5 text-center font-mono text-xs font-bold uppercase tracking-wider ${bodyText}`}>
              Make your first move
            </p>
          ) : (
            <div className="flex items-baseline justify-center gap-0.5 py-1 tabular-nums">
              <span className={`font-mono text-4xl font-light tracking-tight ${bodyText}`}>
                {minutes}:{seconds}
              </span>
              <span className={`self-end pb-0.5 font-mono text-2xl font-light ${labelText}`}>
                .{centis}
              </span>
            </div>
          )}

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onTimerReset}
              disabled={interactionLocked && !timerPrimed}
              className={`flex items-center justify-center gap-1.5 rounded-full border py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
                interactionLocked && !timerPrimed
                  ? isDark
                    ? 'border-white/[0.06] bg-[#111113] text-neutral-600 cursor-not-allowed'
                    : 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
                  : isDark
                    ? 'border-white/15 bg-[#111113] text-neutral-300 hover:border-white/35 hover:text-white active:scale-95'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500 active:scale-95'
              }`}
            >
              <RotateCcw size={11} />
              {timerPrimed || timerRunning ? 'Cancel' : 'Reset'}
            </button>
            <button
              type="button"
              onClick={onTimerAction}
              disabled={interactionLocked || timerPrimed}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
                interactionLocked || timerPrimed
                  ? isDark
                    ? 'bg-[#26262B] text-neutral-500 cursor-not-allowed'
                    : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                  : isDark
                    ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200 active:scale-95'
                    : 'bg-[#0B0B0C] text-white hover:bg-neutral-800 active:scale-95'
              }`}
            >
              {timerRunning ? <Square size={10} fill="currentColor" /> : <Play size={11} fill="currentColor" />}
              {timerRunning ? 'Stop' : 'Start'}
            </button>
          </div>
        </div>
      </div>

      {/* Face & Slice Moves */}
      <div className={`border-b p-3 sm:p-4 ${divider}`}>
        <div className="mb-2.5 flex items-center justify-between">
          <p className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${labelText}`}>
            Layer Controls
          </p>
          <span
            className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
              manualInputLocked ? bodyText : labelText
            }`}
          >
            {manualInputLocked ? `Busy${activeMove ? ` · ${activeMove}` : ''}` : `${cubeSize}×${cubeSize}`}
          </span>
        </div>

        {cubeSize !== 3 && (
          <p className={`mb-2.5 font-mono text-[10px] ${labelText}`}>
            {cubeSize === 2 ? 'Outer face turns only on 2×2' : 'Lowercase = inner slices on 4×4'}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          {moveGroups.map(({ label, moves }) => (
            <div key={label} className="flex flex-col gap-1">
              <span className={`inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-wider ${labelText}`}>
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full border border-black/25"
                  style={{ backgroundColor: getFaceDotColor(label) }}
                />
                {label}
              </span>
              <div className="flex gap-1">
                {moves.map((move) => (
                  <button
                    key={move}
                    type="button"
                    onClick={() => onMoveSelect(move)}
                    disabled={manualInputLocked}
                    className={`min-w-0 flex-1 rounded-xl border py-1.5 font-mono text-[11px] font-bold transition-all duration-150 ${
                      manualInputLocked
                        ? isDark
                          ? 'border-white/[0.06] bg-[#151518] text-neutral-600 cursor-not-allowed'
                          : 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
                        : isDark
                          ? 'border-white/10 bg-[#17171A] text-white hover:border-white hover:bg-white hover:text-[#0B0B0C] active:scale-95'
                          : 'border-neutral-200 bg-[#F5F5F7] text-[#0B0B0C] hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white active:scale-95'
                    }`}
                  >
                    {move}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Keyboard shortcuts — desktop */}
      <div className={`hidden md:block border-b p-3 sm:p-4 ${divider}`}>
        <p className={`mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${labelText}`}>
          Keyboard Map
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(keyMap).map(([key, move]) => (
            <div key={key} className="flex items-center gap-1">
              <kbd
                className={`min-w-[1.35rem] rounded-md border px-1 py-0.5 text-center font-mono text-[10px] font-semibold ${
                  isDark
                    ? 'border-white/12 bg-[#17171A] text-neutral-200'
                    : 'border-neutral-300 bg-[#F5F5F7] text-[#0B0B0C]'
                }`}
              >
                {key}
              </kbd>
              <span className={`font-mono text-[10px] ${labelText}`}>{move}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Move History */}
      <div className="flex-1 p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${labelText}`}>
            Move History
          </p>
          {totalVisibleMoves > 0 && (
            <span className={`font-mono text-[10px] tabular-nums ${labelText}`}>
              {visibleUserMoves.length} moves
            </span>
          )}
        </div>
        <div
          ref={historyScrollRef}
          onScroll={handleHistoryScroll}
          className="flex max-h-16 flex-wrap gap-1 overflow-y-auto md:max-h-24 lg:max-h-28"
        >
          {timerPrimed ? (
            <span className={`font-mono text-[11px] ${bodyText}`}>
              Waiting for first move...
            </span>
          ) : (
            <div className="flex flex-wrap gap-1">
              {visibleScrambleMoves.map((move, index) => (
                <span
                  key={`scr-${move}-${index}`}
                  className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] transition-opacity duration-300 ${
                    isDark
                      ? 'border-white/[0.08] bg-[#17171A] text-neutral-400'
                      : 'border-neutral-200 bg-neutral-100 text-neutral-500'
                  } ${dimScramble ? 'opacity-45' : ''}`}
                >
                  {move}
                </span>
              ))}
              {visibleUserMoves.length === 0 && visibleScrambleMoves.length === 0 ? (
                <span className={`font-mono text-[11px] ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                  No moves yet
                </span>
              ) : (
                visibleUserMoves.map((move, index) => (
                  <span
                    key={`usr-${move}-${index}`}
                    className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      isDark
                        ? 'border-white/20 bg-[#202024] text-white'
                        : 'border-neutral-300 bg-neutral-200/80 text-[#0B0B0C]'
                    }`}
                  >
                    {move}
                  </span>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
