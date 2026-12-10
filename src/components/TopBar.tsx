import { useState } from 'react';
import { Menu, ShieldCheck, User } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { LANGUAGES, useLanguage } from '../i18n';
import { BarberCrownLogo, LanguageFlag } from './Icons';

interface TopBarProps {
  user: FirebaseUser | null;
  isAdmin?: boolean;
  onGoHome: () => void;
  onGoProfile: () => void;
  onGoAdmin?: () => void;
  onOpenMenu: () => void;
}

export function TopBar({
  user,
  isAdmin = false,
  onGoHome,
  onGoProfile,
  onGoAdmin,
  onOpenMenu,
}: TopBarProps) {
  const { lang, setLang, t } = useLanguage();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const initials = (user?.displayName || user?.email || user?.phoneNumber || '')
    .trim()
    .slice(0, 1)
    .toUpperCase();

  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  return (
    <header className="sticky top-0 z-30 warm-glass px-3.5 py-2.5 flex items-center justify-between border-b border-[#252C39]/80 relative">
      <button
        type="button"
        onClick={onOpenMenu}
        className="w-8.5 h-8.5 rounded-xl border border-[#D4A359]/35 bg-[#171C26] hover:border-[#D4A359]/75 active:scale-95 transition-all flex items-center justify-center text-[#ECC98A]"
        aria-label={t.menuOpen}
      >
        <Menu className="w-4 h-4" strokeWidth={2} />
      </button>

      <button
        type="button"
        onClick={onGoHome}
        className="flex items-center gap-1.5 focus:outline-none group"
        aria-label="Barber Club"
      >
        <BarberCrownLogo className="w-5.5 h-5.5 shrink-0 transition-transform duration-200 group-active:scale-95" />
        <span className="font-display text-[18px] font-bold tracking-[0.06em] text-[#F7F5F0]">
          Barber<span className="italic text-[#E2B466] ml-1">Club</span>
        </span>
      </button>

      <div className="flex items-center gap-1.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setLangMenuOpen((prev) => !prev)}
            className="h-8.5 px-2 rounded-xl border border-[#28303E] bg-[#171C26] hover:border-[#E2B466]/55 active:scale-95 transition-all flex items-center gap-1.5 text-[11px] font-semibold text-[#E8EDF4]"
            aria-label={t.languageLabel}
          >
            <LanguageFlag code={currentLang.code} className="w-5 h-3.5 rounded-[3px] shrink-0" />
            <span className="truncate max-w-[66px] whitespace-nowrap">{currentLang.label}</span>
          </button>

          {langMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setLangMenuOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-[#151A24] border border-[#2B3444] shadow-2xl p-1.5 z-50 space-y-0.5">
                {LANGUAGES.map((item) => {
                  const active = item.code === lang;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setLang(item.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-lg text-left text-xs font-medium flex items-center gap-2.5 transition-colors ${
                        active
                          ? 'bg-[#E2B466] text-[#0E1117] font-bold'
                          : 'text-[#D6DCE6] hover:bg-white/[0.05]'
                      }`}
                    >
                      <LanguageFlag code={item.code} className="w-6 h-4 rounded-[3px] shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {isAdmin && onGoAdmin && (
          <button
            type="button"
            onClick={onGoAdmin}
            className="w-8.5 h-8.5 rounded-xl border border-[#7CB7FF]/45 bg-[#162133] hover:border-[#7CB7FF] active:scale-95 transition-all flex items-center justify-center text-[#93C5FD]"
            aria-label={t.navAdmin}
            title={t.navAdmin}
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onGoProfile}
          className="w-8.5 h-8.5 rounded-xl border border-[#28303E] bg-[#171C26] hover:border-[#D4A359]/55 active:scale-95 transition-all flex items-center justify-center text-[#ECC98A] font-semibold text-[11px]"
          aria-label={t.profile}
        >
          {user && initials ? initials : <User className="w-3.5 h-3.5" />}
        </button>
      </div>
    </header>
  );
}
