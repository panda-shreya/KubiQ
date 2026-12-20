/**
 * simulatorTheme.js — Pure black, white & grey monochrome studio theme slots
 */

export function getThemeClasses(isDark) {
  return {
    // Page-level backgrounds
    pageBg: isDark ? 'bg-[#0B0B0C] text-white' : 'bg-[#F5F5F7] text-[#0B0B0C]',
    panelBg: isDark ? 'bg-[#111113]' : 'bg-white',
    canvasBg: isDark ? '#0E0E10' : '#EDEDEF',

    // Header
    headerBg: isDark ? 'bg-[#0B0B0C]/90 backdrop-blur-xl' : 'bg-white/90 backdrop-blur-xl',
    headerBorder: isDark ? 'border-white/[0.08]' : 'border-neutral-200',
    headerText: isDark ? 'text-white' : 'text-[#0B0B0C]',

    // Borders
    border: isDark ? 'border-white/[0.08]' : 'border-neutral-200',

    // Text
    textPrimary: isDark ? 'text-white' : 'text-[#0B0B0C]',
    textSecondary: isDark ? 'text-neutral-400' : 'text-neutral-500',
    textMuted: isDark ? 'text-neutral-500' : 'text-neutral-400',
    textLabel: isDark ? 'text-neutral-200' : 'text-neutral-700',
    textMono: isDark ? 'text-white' : 'text-[#0B0B0C]',

    // Buttons
    btnDefault: isDark
      ? 'border-white/10 bg-[#17171A] text-white hover:border-white/30'
      : 'border-neutral-200 bg-neutral-50 text-[#0B0B0C] hover:border-neutral-400',
    btnDisabled: isDark
      ? 'bg-[#141416] border-white/[0.06] text-neutral-600 cursor-not-allowed'
      : 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed',
    btnActive: isDark
      ? 'border-white bg-white text-[#0B0B0C]'
      : 'border-[#0B0B0C] bg-[#0B0B0C] text-white',

    // Cards / containers
    cardBg: isDark ? 'bg-[#17171A]' : 'bg-[#F0F0F2]',
    kbdBg: isDark
      ? 'rounded border border-white/12 bg-[#17171A] text-neutral-200'
      : 'rounded border border-neutral-300 bg-white text-[#0B0B0C]',
    inputBg: isDark
      ? 'border-white/12 bg-[#17171A] text-white'
      : 'border-neutral-200 bg-white text-[#0B0B0C]',

    // Overlays (on canvas)
    overlay: isDark ? 'bg-[#111113]/90' : 'bg-white/90',

    // Face map
    faceMapBg: isDark ? 'bg-[#111113]' : 'bg-white',
  };
}
