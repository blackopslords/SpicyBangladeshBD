import type { VoiceSeat } from '../data/loungeData';

export function MascotAvatar({ svgId }: { svgId: NonNullable<VoiceSeat['svgId']> }) {
  switch (svgId) {
    case 'blue_girl':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#DDEEFF" />
          {/* Hair back */}
          <path d="M18 52 C18 20, 82 20, 82 52 L86 92 L14 92 Z" fill="#6EC1F8" />
          {/* Shoulders */}
          <path d="M22 98 C22 76, 78 76, 78 98 Z" fill="#FFFFFF" />
          <path d="M40 80 L50 92 L60 80" fill="#70A9FF" />
          {/* Face */}
          <circle cx="50" cy="52" r="22" fill="#FFE6D5" />
          {/* Bangs */}
          <path d="M26 48 C30 28, 70 28, 74 48 C65 40, 56 44, 50 38 C44 45, 36 39, 26 48 Z" fill="#8CD0FF" />
          {/* Eyes */}
          <circle cx="42" cy="54" r="3.4" fill="#2A589C" />
          <circle cx="58" cy="54" r="3.4" fill="#2A589C" />
          <circle cx="43.2" cy="52.6" r="1.2" fill="#FFFFFF" />
          <circle cx="59.2" cy="52.6" r="1.2" fill="#FFFFFF" />
          {/* Blush & Smile */}
          <ellipse cx="36" cy="60" rx="3.5" ry="2" fill="#FFB3B8" opacity="0.65" />
          <ellipse cx="64" cy="60" rx="3.5" ry="2" fill="#FFB3B8" opacity="0.65" />
          <path d="M46 63 Q50 67 54 63" stroke="#9B5B50" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'frog':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#E6F4DF" />
          {/* Eyes bumps */}
          <circle cx="33" cy="36" r="16" fill="#63A844" />
          <circle cx="67" cy="36" r="16" fill="#63A844" />
          {/* Head */}
          <ellipse cx="50" cy="62" rx="34" ry="26" fill="#63A844" />
          {/* Shirt */}
          <path d="M22 98 C24 80, 76 80, 78 98 Z" fill="#3B82F6" />
          {/* Whites of eyes */}
          <ellipse cx="33" cy="37" rx="10" ry="8" fill="#FFFFFF" />
          <ellipse cx="67" cy="37" rx="10" ry="8" fill="#FFFFFF" />
          <circle cx="35" cy="37" r="4.5" fill="#1F2937" />
          <circle cx="65" cy="37" r="4.5" fill="#1F2937" />
          {/* Cozy eyelids */}
          <path d="M22 33 Q33 28 44 33" stroke="#4D8933" strokeWidth="4" fill="none" />
          <path d="M56 33 Q67 28 78 33" stroke="#4D8933" strokeWidth="4" fill="none" />
          {/* Lips */}
          <path d="M28 65 Q50 75 72 65" stroke="#B65B43" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          <path d="M31 65 Q50 69 69 65" stroke="#5A3324" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'brown_girl':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#FBEADB" />
          {/* Hair back */}
          <path d="M20 50 C20 18, 80 18, 80 50 L84 94 L16 94 Z" fill="#5A3828" />
          {/* Sweater */}
          <path d="M22 98 C24 76, 76 76, 78 98 Z" fill="#F4A261" />
          {/* Face */}
          <circle cx="50" cy="52" r="21" fill="#FFE8D6" />
          {/* Bangs */}
          <path d="M27 47 C32 25, 68 25, 73 47 C62 39, 54 43, 49 36 C43 44, 34 40, 27 47 Z" fill="#6F4633" />
          {/* Eyes */}
          <circle cx="42" cy="54" r="3.3" fill="#3B2318" />
          <circle cx="58" cy="54" r="3.3" fill="#3B2318" />
          <circle cx="43" cy="52.7" r="1.1" fill="#FFFFFF" />
          <circle cx="59" cy="52.7" r="1.1" fill="#FFFFFF" />
          {/* Smile */}
          <path d="M45 63 Q50 68 55 63" stroke="#9B5B50" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'silver_boy':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#ECEEF8" />
          {/* Hoodie */}
          <path d="M18 98 C22 74, 78 74, 82 98 Z" fill="#64748B" />
          {/* Hair back */}
          <path d="M22 48 C22 18, 78 18, 78 48 L72 68 L28 68 Z" fill="#CBD5E1" />
          {/* Face */}
          <circle cx="50" cy="54" r="21" fill="#FFE5D4" />
          {/* Spiky silver hair */}
          <path d="M24 50 L30 28 L42 40 L52 24 L60 40 L74 28 L76 50 C64 42, 56 44, 50 38 C42 45, 34 42, 24 50 Z" fill="#E2E8F0" />
          {/* Eyes */}
          <circle cx="42" cy="55" r="3.2" fill="#475569" />
          <circle cx="58" cy="55" r="3.2" fill="#475569" />
          <path d="M46 65 Q50 67 54 64" stroke="#9E6256" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'glasses_guy':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#E9ECFF" />
          {/* Blazer */}
          <path d="M18 98 C22 75, 78 75, 82 98 Z" fill="#312E81" />
          <path d="M42 78 L50 94 L58 78 Z" fill="#FFFFFF" />
          {/* Hair */}
          <path d="M26 46 C26 22, 74 22, 74 46 Z" fill="#1F1815" />
          {/* Face */}
          <ellipse cx="50" cy="54" rx="22" ry="25" fill="#9A6141" />
          {/* Glasses */}
          <rect x="33" y="48" width="14" height="10" rx="3" fill="none" stroke="#1E1B24" strokeWidth="2.4" />
          <rect x="53" y="48" width="14" height="10" rx="3" fill="none" stroke="#1E1B24" strokeWidth="2.4" />
          <line x1="47" y1="53" x2="53" y2="53" stroke="#1E1B24" strokeWidth="2.2" />
          <circle cx="40" cy="53" r="2.2" fill="#111827" />
          <circle cx="60" cy="53" r="2.2" fill="#111827" />
          {/* Warm grin */}
          <path d="M42 66 Q50 72 58 66" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'penguin':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#DDF0FF" />
          {/* Body */}
          <ellipse cx="50" cy="68" rx="32" ry="38" fill="#2563EB" />
          <ellipse cx="50" cy="74" rx="22" ry="28" fill="#FFFFFF" />
          {/* Head white mask */}
          <circle cx="41" cy="46" r="13" fill="#FFFFFF" />
          <circle cx="59" cy="46" r="13" fill="#FFFFFF" />
          {/* Eyes */}
          <circle cx="42" cy="45" r="3.4" fill="#0F172A" />
          <circle cx="58" cy="45" r="3.4" fill="#0F172A" />
          <circle cx="43" cy="43.8" r="1.2" fill="#FFFFFF" />
          <circle cx="59" cy="43.8" r="1.2" fill="#FFFFFF" />
          {/* Cute beak */}
          <ellipse cx="50" cy="55" rx="9" ry="5.5" fill="#F59E0B" />
          <ellipse cx="33" cy="52" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="67" cy="52" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.7" />
        </svg>
      );
    case 'boy_casual':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#FFF1E6" />
          {/* Jacket */}
          <path d="M18 98 C22 76, 78 76, 82 98 Z" fill="#F97316" />
          <path d="M40 78 L50 96 L60 78 Z" fill="#FFFFFF" />
          {/* Hair */}
          <path d="M23 50 C23 20, 77 20, 77 50 Z" fill="#4A2E1E" />
          {/* Face */}
          <circle cx="50" cy="54" r="21" fill="#FFE4D1" />
          {/* Bangs */}
          <path d="M26 48 L36 32 L46 43 L56 29 L72 48 C62 40, 50 42, 26 48 Z" fill="#5D3B28" />
          <circle cx="42" cy="55" r="3.2" fill="#2E1B11" />
          <circle cx="58" cy="55" r="3.2" fill="#2E1B11" />
          <path d="M45 64 Q50 69 55 64" stroke="#9B5B50" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'cat_chibi':
    default:
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#F3ECFF" />
          {/* Ears */}
          <polygon points="24,48 30,22 46,38" fill="#B6A6E8" />
          <polygon points="76,48 70,22 54,38" fill="#B6A6E8" />
          <polygon points="29,44 33,28 42,38" fill="#F9A8D4" />
          <polygon points="71,44 67,28 58,38" fill="#F9A8D4" />
          {/* Head */}
          <circle cx="50" cy="56" r="26" fill="#C4B5FD" />
          {/* Cheeks */}
          <circle cx="40" cy="54" r="3.5" fill="#1E1B4B" />
          <circle cx="60" cy="54" r="3.5" fill="#1E1B4B" />
          <path d="M45 62 Q50 67 55 62" stroke="#1E1B4B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}
