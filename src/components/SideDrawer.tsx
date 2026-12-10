import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Globe,
  Home,
  Images,
  Info,
  LayoutGrid,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { DEFAULT_BARBERS } from '../data/defaults';
import { LANGUAGES, useLanguage } from '../i18n';
import { getAdminBarberId } from '../services/firestoreService';
import type { SecondaryPage, TabKey } from '../types';
import { BarberCrownLogo, LanguageFlag } from './Icons';

interface SideDrawerProps {
  open: boolean;
  user: FirebaseUser | null;
  activeTab: TabKey;
  secondaryPage: SecondaryPage;
  onClose: () => void;
  onNavigateTab: (tab: TabKey) => void;
  onNavigateSecondary: (page: SecondaryPage) => void;
}

export function SideDrawer({
  open,
  user,
  activeTab,
  secondaryPage,
  onClose,
  onNavigateTab,
  onNavigateSecondary,
}: SideDrawerProps) {
  const { lang, setLang, t } = useLanguage();
  const adminBarberId = getAdminBarberId(user);
  const adminBarberName = adminBarberId
    ? DEFAULT_BARBERS.find((b) => b.id === adminBarberId)?.name || ''
    : '';

  const primaryItems: {
    key: TabKey;
    label: string;
    icon: typeof Home;
    accent: string;
  }[] = [
    { key: 'home', label: t.navHome, icon: Home, accent: 'text-[#ECC98A] bg-[#D4A359]/12' },
    { key: 'barbers', label: t.navBarbers, icon: Users, accent: 'text-[#F5B076] bg-[#E2B466]/14' },
    { key: 'services', label: t.navServices, icon: LayoutGrid, accent: 'text-[#8EC5FF] bg-[#3B82F6]/12' },
    { key: 'gallery', label: t.navGallery, icon: Images, accent: 'text-[#F0ABFC] bg-[#D946EF]/12' },
    { key: 'booking', label: t.navBooking, icon: Calendar, accent: 'text-[#6EE7B7] bg-[#10B981]/12' },
    { key: 'profile', label: t.navProfile, icon: User, accent: 'text-[#F3B78A] bg-[#F59E0B]/12' },
    ...(adminBarberId
      ? [
          {
            key: 'admin' as TabKey,
            label: adminBarberName ? `${t.navAdmin} · ${adminBarberName}` : t.navAdmin,
            icon: ShieldCheck,
            accent: 'text-[#93C5FD] bg-[#3B82F6]/20',
          },
        ]
      : []),
  ];

  const infoItems: {
    key: Exclude<SecondaryPage, null>;
    label: string;
    icon: typeof Info;
  }[] = [
    { key: 'about', label: t.navAbout, icon: Info },
    { key: 'contact', label: t.navContact, icon: Phone },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-center pointer-events-none">
          <div className="relative w-full max-w-[430px] h-full pointer-events-auto overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onClose}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-0 left-0 bottom-0 w-[80%] max-w-[300px] bg-[#11151D] border-r border-[#27303F] flex flex-col justify-between p-4 shadow-2xl overflow-y-auto no-scrollbar"
              aria-label={t.mainMenu}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between pb-3 border-b border-[#232B38]">
                  <div className="flex items-center gap-2">
                    <BarberCrownLogo className="w-6 h-6" />
                    <div className="leading-none">
                      <p className="font-display text-base font-bold tracking-wider text-[#F7F5F0]">
                        Barber <span className="italic text-[#E2B466]">Club</span>
                      </p>
                      <p className="text-[8px] font-semibold tracking-[0.28em] text-[#9AA4B4] mt-0.5">
                        BAKU · EST. 2018
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-full border border-[#283140] bg-[#171C26] flex items-center justify-center text-[#A7B0C0] hover:text-[#F7F5F0] hover:border-[#D4A359]/50 transition-colors"
                    aria-label={t.menuClose}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab('booking');
                    onClose();
                  }}
                  className="cta-gold-btn w-full h-9 rounded-full flex items-center justify-center gap-1.5 text-xs font-bold active:scale-[0.98] transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.reserveNow}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {/* 6-Language Switcher inside Drawer */}
                <div className="rounded-2xl bg-[#141A24] border border-[#263042] p-2.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9AA6B8]">
                    <Globe className="w-3 h-3 text-[#E2B466]" />
                    <span>{t.languageLabel}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {LANGUAGES.map((item) => {
                      const active = lang === item.code;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => setLang(item.code)}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all border flex items-center gap-1.5 min-w-0 ${
                            active
                              ? 'bg-[#E2B466] text-[#0E1117] border-[#E2B466]'
                              : 'bg-[#0E1117] border-[#252D3B] text-[#D0D8E4] hover:text-[#F7F5F0]'
                          }`}
                        >
                          <LanguageFlag code={item.code} className="w-6 h-4 rounded-[3px] shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Address & Hours Card */}
                <div className="rounded-2xl bg-[#161D28] border border-[#2B3749] p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#7CB7FF] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8FA4C2]">
                        {t.addressLabel}
                      </p>
                      <p className="text-xs font-medium text-[#EBF0F7] leading-snug mt-0.5">
                        {t.addressValue}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#242F40] text-[11px] text-[#B4C0D1]">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[#6EE7B7]" />
                      {t.everyDay}
                    </span>
                    <span className="font-semibold text-[#F7F5F0] tabular-nums">
                      10:00 – 19:00
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="px-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#7D8798] mb-1">
                    {t.sectionsLabel}
                  </p>
                  <nav className="space-y-1">
                    {primaryItems.map(({ key, label, icon: Icon, accent }) => {
                      const isActive = secondaryPage === null && activeTab === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            onNavigateTab(key);
                            onClose();
                          }}
                          className={`w-full px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-left transition-all active:scale-[0.98] ${
                            isActive
                              ? key === 'admin'
                                ? 'bg-[#7CB7FF]/18 border border-[#7CB7FF]/45 text-[#F7F5F0]'
                                : 'bg-[#D4A359]/16 border border-[#D4A359]/45 text-[#F7F5F0]'
                              : 'border border-transparent text-[#D6DCE6] hover:bg-white/[0.04]'
                          }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isActive
                                ? key === 'admin'
                                  ? 'bg-[#7CB7FF] text-[#0E1117]'
                                  : 'bg-[#D4A359] text-[#0E1117]'
                                : accent
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" strokeWidth={1.9} />
                          </div>
                          <span className="text-[13px] font-semibold leading-none truncate">
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="space-y-1 pt-2 border-t border-[#232B38]">
                  <p className="px-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#7D8798] mb-1">
                    {t.infoLabel}
                  </p>
                  <nav className="space-y-0.5">
                    {infoItems.map(({ key, label, icon: Icon }) => {
                      const isActive = secondaryPage === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            onNavigateSecondary(key);
                            onClose();
                          }}
                          className={`w-full py-2 px-2.5 rounded-xl flex items-center gap-2.5 text-left text-[12px] font-medium transition-all active:scale-[0.98] ${
                            isActive
                              ? 'bg-[#D4A359]/16 border border-[#D4A359]/45 text-[#F7F5F0]'
                              : 'text-[#B5BECB] hover:text-[#F7F5F0] hover:bg-white/[0.04]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 text-[#E2B466]" strokeWidth={1.8} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </div>

              <div className="pt-3 mt-4 border-t border-[#232B38]">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab('profile');
                    onClose();
                  }}
                  className="w-full py-2 px-2.5 rounded-xl bg-[#171C26] border border-[#283140] flex items-center gap-2.5 text-left hover:border-[#D4A359]/45 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-[#D4A359]/15 border border-[#D4A359]/30 flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 text-[#E2B466]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#F7F5F0] truncate">
                      {user ? user.displayName || user.email || user.phoneNumber : t.signInRegister}
                    </p>
                    <p className="text-[10px] text-[#8E98A8] truncate">
                      {user ? t.accountAndBookings : t.signInShort}
                    </p>
                  </div>
                </button>
              </div>
            </motion.aside>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
