import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function CanvasFallbackPanel({
  canvasErrorDetails,
  canvasErrorMessage,
  onRetry,
}) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#111113]/95 p-6 text-center shadow-2xl backdrop-blur-xl">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#1B1B1F] text-white">
          <AlertTriangle size={19} />
        </div>
        <p className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-300">
          3D Renderer Disabled
        </p>
        <p className="text-sm leading-relaxed text-neutral-400">
          The browser could not initialize WebGL for the animated cube. Move controls, the 2D face net, and solve tracking still work in fallback mode.
        </p>
        {canvasErrorMessage && (
          <p className="mt-4 break-words rounded-xl border border-white/10 bg-[#0B0B0C] px-3 py-2 font-mono text-[11px] leading-relaxed text-neutral-300">
            {canvasErrorMessage}
          </p>
        )}
        {canvasErrorDetails && (
          <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-[#0B0B0C] p-3 text-left font-mono text-[10px] leading-relaxed text-neutral-400">
            {canvasErrorDetails}
          </pre>
        )}
        <button
          type="button"
          onClick={onRetry}
          className="kubiq-btn-primary mt-5 px-5 py-2.5 text-xs"
        >
          <RotateCcw size={13} />
          <span>Retry 3D Viewport</span>
        </button>
      </div>
    </div>
  );
}
