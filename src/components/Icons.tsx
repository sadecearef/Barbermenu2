import { useEffect, useState } from 'react';
import type { ServiceCategoryKey } from '../types';

export function BarberCrownLogo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M21 21L18 11L25.5 16L32 9L38.5 16L46 11L43 21H21Z"
        fill="url(#brassCrownGrad)"
        stroke="#F3D6A0"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="21" y="22.5" width="22" height="2" rx="1" fill="#D4A359" />
      <circle cx="18" cy="10" r="1.5" fill="#FFF3DC" />
      <circle cx="32" cy="8" r="1.7" fill="#FFF3DC" />
      <circle cx="46" cy="10" r="1.5" fill="#FFF3DC" />

      <path d="M21 51L42 27" stroke="url(#ivoryBlade)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M43 51L22 27" stroke="url(#ivoryBlade)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="19" cy="53.5" r="4" stroke="#E7C386" strokeWidth="1.8" />
      <circle cx="45" cy="53.5" r="4" stroke="#E7C386" strokeWidth="1.8" />
      <circle cx="32" cy="39" r="1.9" fill="#D4A359" />

      <defs>
        <linearGradient id="brassCrownGrad" x1="18" y1="9" x2="46" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF5E4" />
          <stop offset="0.5" stopColor="#DFB36B" />
          <stop offset="1" stopColor="#9C6B28" />
        </linearGradient>
        <linearGradient id="ivoryBlade" x1="20" y1="27" x2="44" y2="51" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FAF6F0" />
          <stop offset="1" stopColor="#C4A882" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function QuickScissorsIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="8.5" cy="23.5" r="3.2" stroke="#D4A359" strokeWidth="1.45" />
      <circle cx="23.5" cy="23.5" r="3.2" stroke="#D4A359" strokeWidth="1.45" />
      <path d="M10.5 21L23 6" stroke="#FAF6F0" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21.5 21L9 6" stroke="#FAF6F0" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="14.2" r="1.1" fill="#D4A359" />
    </svg>
  );
}

export function QuickBeardIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M9.5 13C9.5 8.5 12.2 5.5 16 5.5C19.8 5.5 22.5 8.5 22.5 13"
        stroke="#FAF6F0"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M11 9.2C13 7.8 19 7.8 21 9.2" stroke="#D4A359" strokeWidth="1.25" strokeLinecap="round" />
      <path
        d="M10 13.5V16.5C10 21.5 12.5 25.8 16 26.5C19.5 25.8 22 21.5 22 16.5V13.5"
        stroke="#E8DFD3"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M12.2 19.5C13.3 18.6 14.8 18.6 16 19.4C17.2 18.6 18.7 18.6 19.8 19.5"
        stroke="#D4A359"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M11.5 17.5C11.8 21 13.7 23.6 16 24.3C18.3 23.6 20.2 21 20.5 17.5"
        stroke="#C5B6A2"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function QuickDryerIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 10.5C6 8.5 8.2 7 11.5 7H22.5L25 8.5V14.5L22.5 16H11.5C8.2 16 6 14.5 6 12.5V10.5Z"
        stroke="#FAF6F0"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M12.5 16L14.5 24.5H18L16.8 16" stroke="#D4A359" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="11" cy="11.5" r="2.1" stroke="#D4A359" strokeWidth="1.25" />
      <path d="M27 9.5H29.5M27 11.5H30M27 13.5H29.5" stroke="#C5B6A2" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

export function QuickStarIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 5.5L19.1 11.8L26 12.8L21 17.7L22.2 24.6L16 21.3L9.8 24.6L11 17.7L6 12.8L12.9 11.8L16 5.5Z"
        stroke="#D4A359"
        strokeWidth="1.45"
        fill="rgba(212,163,89,0.12)"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CategoryQuickIcon({ categoryKey }: { categoryKey: ServiceCategoryKey }) {
  switch (categoryKey) {
    case 'haircut':
      return <QuickScissorsIcon className="w-6 h-6" />;
    case 'beard':
      return <QuickBeardIcon className="w-6 h-6" />;
    case 'styling':
      return <QuickDryerIcon className="w-6 h-6" />;
    case 'premium':
      return <QuickStarIcon className="w-6 h-6" />;
  }
}

export function EditorialServiceArt({
  categoryKey,
  title,
}: {
  categoryKey: ServiceCategoryKey;
  title: string;
}) {
  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#13100D] flex items-center justify-center"
      aria-label={title}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            categoryKey === 'premium'
              ? 'radial-gradient(circle at 52% 30%, rgba(212,163,89,0.28) 0%, rgba(44,34,24,0.55) 45%, rgba(11,10,9,0.98) 88%)'
              : 'radial-gradient(circle at 42% 35%, rgba(232,197,135,0.2) 0%, rgba(38,31,24,0.55) 48%, rgba(11,10,9,0.98) 88%)',
        }}
      />
      <div className="absolute -inset-6 opacity-30 bg-[linear-gradient(125deg,transparent_38%,rgba(232,197,135,0.25)_50%,transparent_62%)]" />
      <div className="relative z-10 flex flex-col items-center justify-center -translate-y-2">
        {categoryKey === 'premium' ? (
          <BarberCrownLogo className="w-16 h-16 drop-shadow-[0_6px_22px_rgba(212,163,89,0.3)]" />
        ) : categoryKey === 'styling' ? (
          <QuickDryerIcon className="w-14 h-14 drop-shadow-[0_6px_18px_rgba(212,163,89,0.25)]" />
        ) : categoryKey === 'beard' ? (
          <QuickBeardIcon className="w-14 h-14" />
        ) : (
          <QuickScissorsIcon className="w-14 h-14" />
        )}
      </div>
    </div>
  );
}

export function EditorialImage({
  src,
  alt,
  categoryKey = 'haircut',
  className = 'w-full h-full object-cover',
}: {
  src?: string;
  alt: string;
  categoryKey?: ServiceCategoryKey;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <EditorialServiceArt categoryKey={categoryKey} title={alt} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} contrast-[1.06] sepia-[0.14] brightness-[0.94]`}
    />
  );
}

export const MonochromeImage = EditorialImage;

export function LanguageFlag({
  code,
  className = 'w-6 h-4 rounded-[3px] shrink-0',
}: {
  code: 'az' | 'tr' | 'en' | 'ru' | 'de' | 'fr';
  className?: string;
}) {
  const sheen = (
    <rect
      width="60"
      height="40"
      fill="none"
      stroke="rgba(255,255,255,0.22)"
      strokeWidth="1.5"
      rx="3"
    />
  );

  switch (code) {
    case 'az':
      return (
        <svg
          viewBox="0 0 60 40"
          shapeRendering="geometricPrecision"
          className={`${className} overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.45)]`}
          aria-hidden="true"
        >
          <rect width="60" height="13.34" y="0" fill="#0092BC" />
          <rect width="60" height="13.34" y="13.33" fill="#E4002B" />
          <rect width="60" height="13.34" y="26.66" fill="#00AF66" />
          <circle cx="28.4" cy="20" r="5.4" fill="#FFFFFF" />
          <circle cx="30" cy="20" r="4.3" fill="#E4002B" />
          <rect x="33.1" y="18.1" width="3.8" height="3.8" fill="#FFFFFF" />
          <rect
            x="33.1"
            y="18.1"
            width="3.8"
            height="3.8"
            fill="#FFFFFF"
            transform="rotate(45 35 20)"
          />
          {sheen}
        </svg>
      );
    case 'tr':
      return (
        <svg
          viewBox="0 0 60 40"
          shapeRendering="geometricPrecision"
          className={`${className} overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.45)]`}
          aria-hidden="true"
        >
          <rect width="60" height="40" fill="#E30A17" />
          <circle cx="22.5" cy="20" r="10" fill="#FFFFFF" />
          <circle cx="25" cy="20" r="8" fill="#E30A17" />
          <polygon
            points="35.5,14.8 36.8,18.4 40.6,18.4 37.5,20.6 38.7,24.2 35.5,22 32.3,24.2 33.5,20.6 30.4,18.4 34.2,18.4"
            fill="#FFFFFF"
            transform="rotate(-18 35.5 20)"
          />
          {sheen}
        </svg>
      );
    case 'en':
      return (
        <svg
          viewBox="0 0 60 40"
          shapeRendering="geometricPrecision"
          className={`${className} overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.45)]`}
          aria-hidden="true"
        >
          <rect width="60" height="40" fill="#012169" />
          <path d="M0 0L60 40M60 0L0 40" stroke="#FFFFFF" strokeWidth="8" />
          <polygon points="0,0 3.6,0 30,17.6 30,20" fill="#C8102E" />
          <polygon points="60,0 60,2.4 33.6,20 30,20" fill="#C8102E" />
          <polygon points="60,40 56.4,40 30,22.4 30,20" fill="#C8102E" />
          <polygon points="0,40 0,37.6 26.4,20 30,20" fill="#C8102E" />
          <path d="M30 0V40M0 20H60" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7.2" />
          {sheen}
        </svg>
      );
    case 'ru':
      return (
        <svg
          viewBox="0 0 60 40"
          shapeRendering="geometricPrecision"
          className={`${className} overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.45)]`}
          aria-hidden="true"
        >
          <rect width="60" height="13.34" y="0" fill="#FFFFFF" />
          <rect width="60" height="13.34" y="13.33" fill="#0039A6" />
          <rect width="60" height="13.34" y="26.66" fill="#D52B1E" />
          {sheen}
        </svg>
      );
    case 'de':
      return (
        <svg
          viewBox="0 0 60 40"
          shapeRendering="geometricPrecision"
          className={`${className} overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.45)]`}
          aria-hidden="true"
        >
          <rect width="60" height="13.34" y="0" fill="#121212" />
          <rect width="60" height="13.34" y="13.33" fill="#DD0000" />
          <rect width="60" height="13.34" y="26.66" fill="#FFCE00" />
          {sheen}
        </svg>
      );
    case 'fr':
      return (
        <svg
          viewBox="0 0 60 40"
          shapeRendering="geometricPrecision"
          className={`${className} overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.45)]`}
          aria-hidden="true"
        >
          <rect width="20" height="40" x="0" fill="#002395" />
          <rect width="20" height="40" x="20" fill="#FFFFFF" />
          <rect width="20" height="40" x="40" fill="#ED2939" />
          {sheen}
        </svg>
      );
  }
}
