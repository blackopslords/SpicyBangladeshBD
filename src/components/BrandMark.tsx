export function StrangerLogoMark({ className = 'w-11 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 42"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sl-wave-grad" x1="2" y1="6" x2="62" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF9671" />
          <stop offset="48%" stopColor="#FFCE73" />
          <stop offset="80%" stopColor="#E69AF8" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      <path
        d="M8 22C8 12 16 7 23 13C30 19 34 31 43 31C51 31 56 24 56 17C56 10 51 8 47 11"
        stroke="url(#sl-wave-grad)"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="27" r="4.8" fill="#FFC58F" />
    </svg>
  );
}

export function VoiceWaveIcon({
  className = 'w-6 h-5',
  color = '#6A5AE0',
  animated = true,
}: {
  className?: string;
  color?: string;
  animated?: boolean;
}) {
  return (
    <div className={`inline-flex items-center justify-center gap-[2.5px] ${className}`} aria-hidden="true">
      <span
        className={`w-[2.5px] h-2.5 rounded-full origin-center ${animated ? 'animate-voice-bar-1' : ''}`}
        style={{ backgroundColor: color }}
      />
      <span
        className={`w-[2.5px] h-4 rounded-full origin-center ${animated ? 'animate-voice-bar-2' : ''}`}
        style={{ backgroundColor: color }}
      />
      <span
        className={`w-[2.5px] h-5 rounded-full origin-center ${animated ? 'animate-voice-bar-3' : ''}`}
        style={{ backgroundColor: color }}
      />
      <span
        className={`w-[2.5px] h-3.5 rounded-full origin-center ${animated ? 'animate-voice-bar-4' : ''}`}
        style={{ backgroundColor: color }}
      />
      <span
        className={`w-[2.5px] h-2 rounded-full origin-center ${animated ? 'animate-voice-bar-1' : ''}`}
        style={{ backgroundColor: color }}
      />
    </div>
  );
}
