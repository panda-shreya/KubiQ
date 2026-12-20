import React from 'react';
import { getFaceSize } from '../../cube/cubeModel.js';
import { FACE_ORDER, TOKEN_HEX } from './simulatorConstants';
import { normalizeFaceStickers, orientFaceForMap } from './simulatorFaceMapUtils';

function getCellStyle(size, compact) {
  const vhUnit = size >= 4 ? '1.2vh' : '1.55vh';
  if (compact) {
    return size >= 4
      ? { width: `clamp(0.5rem, min(2.5vw, ${vhUnit}), 0.85rem)`, height: `clamp(0.5rem, min(2.5vw, ${vhUnit}), 0.85rem)` }
      : { width: `clamp(0.6rem, min(3.5vw, ${vhUnit}), 1rem)`, height: `clamp(0.6rem, min(3.5vw, ${vhUnit}), 1rem)` };
  }

  return size >= 4
    ? { width: `clamp(0.5rem, min(0.9vw + 0.4rem, ${vhUnit}), 1.05rem)`, height: `clamp(0.5rem, min(0.9vw + 0.4rem, ${vhUnit}), 1.05rem)` }
    : { width: `clamp(0.6rem, min(1.05vw + 0.45rem, ${vhUnit}), 1.35rem)`, height: `clamp(0.6rem, min(1.05vw + 0.45rem, ${vhUnit}), 1.35rem)` };
}

function getGridGap(size, compact) {
  if (compact) {
    return size >= 4 ? '2px' : '3px';
  }
  return size >= 4 ? 'clamp(2px, 0.4vh, 4px)' : 'clamp(2px, 0.45vh, 4px)';
}

const FACE_FULL_LABELS = {
  U: 'Up',
  R: 'Right',
  F: 'Front',
  D: 'Down',
  L: 'Left',
  B: 'Back',
};

const FacePreview = React.memo(function FacePreview({ face, label, size, compact = false, isDark = true }) {
  const normalized = normalizeFaceStickers(face, size);
  const faceColors = orientFaceForMap(normalized, label, size);
  const cellStyle = getCellStyle(size, compact);
  const gap = getGridGap(size, compact);

  return (
    <div
      className={`flex min-w-0 flex-col items-center rounded-2xl border transition-colors ${
        isDark
          ? 'border-white/[0.08] bg-[#17171A]'
          : 'border-neutral-200 bg-[#F5F5F7]'
      } ${compact ? 'gap-1 px-1.5 py-1.5' : 'gap-1.5 px-2.5 py-2 sm:px-3 sm:py-2.5'}`}
    >
      <div className="flex items-center gap-1">
        <span
          className={`font-mono font-bold uppercase tracking-wider ${
            isDark ? 'text-white' : 'text-[#0B0B0C]'
          } ${compact ? 'text-[9px]' : 'text-[10px]'}`}
        >
          {label}
        </span>
        {!compact && (
          <span
            className={`hidden font-mono text-[9px] uppercase tracking-wider xl:inline ${
              isDark ? 'text-neutral-500' : 'text-neutral-400'
            }`}
          >
            · {FACE_FULL_LABELS[label]}
          </span>
        )}
      </div>

      <div
        className="grid"
        style={{
          gap,
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
        }}
      >
        {faceColors.map((token, index) => (
          <div
            key={`${label}-${index}`}
            className="rounded-[4px] border border-black/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.16)]"
            style={{
              ...cellStyle,
              backgroundColor: TOKEN_HEX[token] ?? '#3F3F46',
            }}
          />
        ))}
      </div>
    </div>
  );
});

export default React.memo(function SimulatorFaceMap({ displayState, isDark = true, compact = false }) {
  const cubeSize = getFaceSize(displayState) ?? 3;

  return (
    <div
      className={`z-20 min-w-0 border-t transition-colors ${
        isDark
          ? 'border-white/[0.08] bg-[#111113]'
          : 'border-neutral-200 bg-white'
      } ${compact ? 'px-3 py-2' : 'px-4 py-2.5 sm:px-6 sm:py-3'}`}
      style={{ maxHeight: '30vh' }}
    >
      <div className="mb-2 flex items-center justify-between">
        <p
          className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${
            isDark ? 'text-neutral-400' : 'text-neutral-500'
          }`}
        >
          2D Cube Net
        </p>
        <span
          className={`font-mono text-[10px] ${
            isDark ? 'text-neutral-500' : 'text-neutral-400'
          }`}
        >
          {cubeSize}×{cubeSize} Live State
        </span>
      </div>

      <div
        className={`grid ${
          compact
            ? 'grid-cols-3 gap-2 min-[390px]:grid-cols-6'
            : 'grid-cols-6 gap-2 sm:gap-2.5'
        }`}
      >
        {FACE_ORDER.map((face) => (
          <FacePreview
            key={face}
            face={displayState[face]}
            label={face}
            size={cubeSize}
            compact={compact}
            isDark={isDark}
          />
        ))}
      </div>
    </div>
  );
});
