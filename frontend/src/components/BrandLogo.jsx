export default function BrandLogo({
  size = 'md',
  showWordmark = true,
  isDark = true,
  subtitle = '',
}) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const wordmarkSizes = {
    sm: 'text-sm tracking-[0.14em]',
    md: 'text-base tracking-[0.16em]',
    lg: 'text-lg tracking-[0.16em]',
  };

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size] ?? iconSizes.md} shrink-0`}
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill={isDark ? '#141417' : '#0B0B0C'}
          stroke={isDark ? 'rgba(255,255,255,0.16)' : 'rgba(11,11,12,0.2)'}
          strokeWidth="1.2"
        />
        <path d="M18 7.5L27.5 13L18 18.5L8.5 13L18 7.5Z" fill="#FFFFFF" />
        <path d="M8.5 13L18 18.5V28.5L8.5 23V13Z" fill="#52525B" />
        <path d="M27.5 13L18 18.5V28.5L27.5 23V13Z" fill="#A1A1AA" />
        <path
          d="M18 18.5V28.5M18 18.5L8.5 13M18 18.5L27.5 13"
          stroke={isDark ? '#141417' : '#0B0B0C'}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span className="inline-flex items-baseline gap-2">
          <span
            className={`font-heading font-extrabold uppercase leading-none ${wordmarkSizes[size] ?? wordmarkSizes.md} ${
              isDark ? 'text-white' : 'text-[#0B0B0C]'
            }`}
          >
            KUBIQ
          </span>
          {subtitle && (
            <span
              className={`font-mono text-[10px] font-medium uppercase tracking-[0.16em] px-2 py-0.5 rounded-full border ${
                isDark
                  ? 'text-neutral-300 bg-[#1B1B1F] border-white/10'
                  : 'text-neutral-600 bg-neutral-100 border-neutral-200'
              }`}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
