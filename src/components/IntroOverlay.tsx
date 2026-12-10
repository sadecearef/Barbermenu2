import { useEffect } from 'react';
import { motion } from 'motion/react';

interface IntroOverlayProps {
  onSkip: () => void;
}

export function IntroOverlay({ onSkip }: IntroOverlayProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSkip]);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="AREF Web Menu - Click to skip"
      onClick={onSkip}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] bg-black overflow-hidden cursor-pointer select-none flex flex-col items-center justify-between px-6 py-10 sm:py-14 focus:outline-none"
    >
      {/* Background looping animation video */}
      <video
        src="/assets/aistudio/__MP4__34be288e.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Contrast scrim + subtle orbital chrome rings matching reference */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(6,7,10,0.28) 0%, rgba(4,5,8,0.68) 65%, rgba(0,0,0,0.88) 100%)',
        }}
      />

      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="absolute w-[125vw] max-w-[660px] aspect-square top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-45"
        aria-hidden="true"
      >
        <ellipse
          cx="300"
          cy="300"
          rx="258"
          ry="215"
          transform="rotate(-22 300 300)"
          stroke="url(#introRingGrad)"
          strokeWidth="3"
        />
        <ellipse
          cx="300"
          cy="300"
          rx="242"
          ry="198"
          transform="rotate(14 300 300)"
          stroke="url(#introRingGradSoft)"
          strokeWidth="1.5"
        />
        <defs>
          <linearGradient id="introRingGrad" x1="40" y1="120" x2="560" y2="480" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="0.45" stopColor="#7C838E" stopOpacity="0.12" />
            <stop offset="1" stopColor="#D6DCE5" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="introRingGradSoft" x1="560" y1="140" x2="40" y2="460" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#C4CBD6" stopOpacity="0.28" />
            <stop offset="0.5" stopColor="#555C66" stopOpacity="0.06" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.22" />
          </linearGradient>
        </defs>
      </svg>

      {/* Top spacer */}
      <div className="h-6 relative z-10" aria-hidden="true" />

      {/* Center metallic brand lockup matching screenshot */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center w-full max-w-[380px]"
      >
        {/* AREF metallic chrome SVG wordmark with chevron A */}
        <svg
          viewBox="0 0 430 112"
          className="w-[88%] max-w-[360px] h-auto drop-shadow-[0_14px_28px_rgba(0,0,0,0.92)]"
          role="img"
          aria-label="AREF"
        >
          <defs>
            <linearGradient id="arefChromeFill" x1="0" y1="10" x2="0" y2="98" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.24" stopColor="#E5E8EE" />
              <stop offset="0.52" stopColor="#AEB4BE" />
              <stop offset="0.72" stopColor="#ECEFF4" />
              <stop offset="1" stopColor="#6D747E" />
            </linearGradient>
            <linearGradient id="arefChromeBevel" x1="0" y1="0" x2="430" y2="112" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="0.5" stopColor="#858C97" stopOpacity="0.6" />
              <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Stylized chevron A (no crossbar) with classical flared serif feet */}
          <path
            d="M52 16 L59 16 L96 89 C98 93 102 95 107 95 L107 97 L75 97 L75 95 C80 95 82 93 80 88 L54 34 L28 88 C25 93 28 95 33 95 L33 97 L10 97 L10 95 C15 95 19 93 22 88 L52 16 Z"
            fill="url(#arefChromeFill)"
            stroke="url(#arefChromeBevel)"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />

          {/* R E F in chiseled Cinzel serif */}
          <text
            x="120"
            y="96"
            fill="url(#arefChromeFill)"
            stroke="url(#arefChromeBevel)"
            strokeWidth="0.7"
            fontFamily="'Cinzel', 'Cormorant Garamond', Georgia, serif"
            fontSize="94"
            fontWeight="700"
            letterSpacing="12"
          >
            REF
          </text>
        </svg>

        {/* W E B   M E N U */}
        <p
          className="mt-1 sm:mt-2 text-[17px] sm:text-[21px] font-medium uppercase tracking-[0.44em] pl-[0.44em]"
          style={{
            background: 'linear-gradient(180deg, #FFFFFF 0%, #D5DAE2 55%, #848B96 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 3px 10px rgba(0,0,0,0.85))',
          }}
        >
          WEB MENU
        </p>

        {/* Horizontal silver divider line */}
        <div
          className="mt-6 mb-5 w-56 sm:w-64 h-[1px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(235,239,245,0.92) 50%, rgba(255,255,255,0) 100%)',
          }}
        />

        {/* — BY AREFWEBMENU — */}
        <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.28em] text-[#D1D6DF]/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          — BY AREFWEBMENU —
        </p>
      </motion.div>

      {/* Bottom Click to skip prompt */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: [0.55, 1, 0.55], y: 0 }}
        transition={{
          y: { duration: 0.5 },
          opacity: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative z-10 pb-2 text-center"
      >
        <span className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase text-[#DCE1E9] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
          Click to skip
        </span>
      </motion.div>
    </motion.div>
  );
}
