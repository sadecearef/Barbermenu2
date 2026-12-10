import type { User as FirebaseUser } from 'firebase/auth';
import { ArrowRight, Award, Images, Scissors, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_IMAGE } from '../data/defaults';
import { GALLERY_UI, LOCALIZED_DEFAULT_BARBERS, useLanguage } from '../i18n';
import type { Barber, GalleryItem } from '../types';
import { EditorialImage } from '../components/Icons';

interface HomeScreenProps {
  user: FirebaseUser | null;
  barbers: Barber[];
  galleryItems: GalleryItem[];
  onOpenBarber: (barber: Barber) => void;
  onOpenGallery: () => void;
  onOpenMenu: () => void;
}

export function HomeScreen({
  user,
  barbers,
  galleryItems,
  onOpenBarber,
  onOpenGallery,
}: HomeScreenProps) {
  const { lang, t } = useLanguage();
  const gUi = GALLERY_UI[lang];
  const firstName = user?.displayName?.split(' ')[0];

  return (
    <div className="px-3.5 pt-3.5 pb-6 space-y-4">
      {/* Compact Editorial Promo / Reklam Banner */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="relative rounded-[22px] overflow-hidden border border-[#2B3342] h-[196px] flex flex-col justify-end shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
      >
        <img
          src={HERO_IMAGE}
          alt="Barber Club"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center contrast-[1.06]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(14,17,23,0.12) 0%, rgba(14,17,23,0.56) 46%, rgba(14,17,23,0.95) 100%)',
          }}
        />

        <div className="relative z-10 p-4 space-y-1.5">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#161D28]/85 border border-[#E2B466]/35 backdrop-blur-md">
            <Sparkles className="w-2.5 h-2.5 text-[#E2B466]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#ECC98A]">
              {firstName ? `${t.welcomePrefix}, ${firstName}` : t.newSeason}
            </span>
          </div>

          <h1 className="font-display text-[23px] leading-[1.06] font-bold text-[#F7F5F0]">
            {t.heroTitle1}{' '}
            <span className="italic gold-gradient-text">{t.heroTitle2}</span>
          </h1>
          <p className="text-[11px] text-[#C8D0DC] leading-snug max-w-[290px]">
            {t.heroDesc}
          </p>
        </div>
      </motion.section>

      {/* Compact Ustalar Grid */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#E2B466]">
              {t.proTeam}
            </p>
            <h2 className="font-display text-[19px] font-bold text-[#F7F5F0] leading-tight">
              {t.ourBarbers}
            </h2>
          </div>
          <span className="text-[10px] font-medium text-[#8FA4C2] bg-[#161D28] border border-[#273244] px-2.5 py-1 rounded-full">
            {barbers.length} {t.barberCountUnit}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {barbers.map((barber) => {
            const loc = LOCALIZED_DEFAULT_BARBERS[barber.id]?.[lang];
            const specialty = loc?.specialty || barber.specialty;
            const experience = (loc?.experience || barber.experience)
              .replace(' təcrübə', '')
              .replace(' deneyim', '');

            return (
              <button
                key={barber.id}
                type="button"
                onClick={() => onOpenBarber(barber)}
                className="rounded-[18px] warm-card p-2 text-left hover:border-[#E2B466]/55 active:scale-[0.97] transition-all group flex flex-col"
              >
                <div className="relative w-full aspect-[4/4.3] rounded-xl overflow-hidden border border-[#2B3444] mb-2">
                  <EditorialImage
                    src={barber.photoUrl}
                    alt={barber.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-1 left-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#0E1117]/80 backdrop-blur-sm text-[8px] font-semibold text-[#ECC98A] border border-[#E2B466]/25">
                    <Award className="w-2.5 h-2.5" />
                    {experience}
                  </span>
                </div>

                <p className="font-display text-[14px] font-bold text-[#F7F5F0] truncate leading-tight">
                  {barber.name.split(' ')[0]}
                </p>
                <p className="text-[10px] text-[#9AA6B8] truncate mt-0.5 leading-tight">
                  {specialty}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Prominent Live Barber Gallery Section */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#E2B466]">
              {t.atmosphereTag}
            </p>
            <h2 className="font-display text-[19px] font-bold text-[#F7F5F0] leading-tight">
              {t.navGallery}
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenGallery}
            className="h-7.5 px-3 rounded-full bg-[#161D28] border border-[#2B3749] hover:border-[#E2B466]/55 text-[10px] font-semibold text-[#ECC98A] flex items-center gap-1 transition-colors"
          >
            <span>{gUi.viewAll}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {galleryItems.length === 0 ? (
          <button
            type="button"
            onClick={onOpenGallery}
            className="w-full rounded-[18px] warm-card px-4 py-4 flex items-center gap-3 text-left hover:border-[#E2B466]/45 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-[#192130] border border-[#2B3749] flex items-center justify-center text-[#E2B466] shrink-0">
              <Images className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#F7F5F0] truncate">
                {gUi.emptyTitle}
              </p>
              <p className="text-[10px] text-[#9AA6B8] leading-snug mt-0.5">
                {gUi.homeEmptyHint}
              </p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#8FA4C2] shrink-0" />
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {galleryItems.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={onOpenGallery}
                className="group relative h-28 rounded-[18px] overflow-hidden border border-[#273140] text-left"
              >
                <EditorialImage
                  src={item.imageUrl}
                  alt={item.title || item.barberName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(14,17,23,0.08) 25%, rgba(14,17,23,0.93) 100%)',
                  }}
                />
                <div className="absolute bottom-2 left-2.5 right-2.5 space-y-0.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#ECC98A] flex items-center gap-1 truncate">
                    <Scissors className="w-2.5 h-2.5 shrink-0" />
                    <span className="truncate">{item.barberName}</span>
                  </p>
                  {item.title && (
                    <p className="text-[11px] font-semibold text-[#F7F5F0] leading-tight line-clamp-1">
                      {item.title}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
