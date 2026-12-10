import { Calendar, Home, LayoutGrid, User } from 'lucide-react';
import type { TabKey } from '../types';

interface BottomNavProps {
  activeTab: TabKey;
  hasSecondaryPage: boolean;
  onSelectTab: (tab: TabKey) => void;
}

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof Home }[] = [
  { key: 'home', label: 'Əsas Səhifə', icon: Home },
  { key: 'services', label: 'Xidmətlər', icon: LayoutGrid },
  { key: 'booking', label: 'Rezervasiya', icon: Calendar },
  { key: 'profile', label: 'Profil', icon: User },
];

export function BottomNav({ activeTab, hasSecondaryPage, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Əsas naviqasiya"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[406px] z-40 rounded-full bg-[#15120F]/92 backdrop-blur-xl border border-[#322B23] shadow-[0_14px_36px_rgba(0,0,0,0.65)] px-2"
    >
      <div className="grid grid-cols-4 items-center h-[62px]">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = !hasSecondaryPage && activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              className={`min-h-[46px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-all duration-200 active:scale-95 relative ${
                isActive
                  ? 'text-[#D4A359]'
                  : 'text-[#8C8275] hover:text-[#FAF6F0]'
              }`}
            >
              {isActive && (
                <span className="absolute inset-x-2 inset-y-1 rounded-full bg-[#D4A359]/12 border border-[#D4A359]/25 -z-10" />
              )}
              <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.2 : 1.7} />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
