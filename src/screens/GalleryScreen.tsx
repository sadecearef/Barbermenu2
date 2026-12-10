import { useMemo, useState } from 'react';
import { Calendar, Images, Scissors, X } from 'lucide-react';
import { DEFAULT_BARBERS } from '../data/defaults';
import { GALLERY_UI, useLanguage } from '../i18n';
import type { Barber, FixedBarberId, GalleryItem } from '../types';
import { EditorialImage } from '../components/Icons';

interface GalleryScreenProps {
  items: GalleryItem[];
  barbers: Barber[];
  onBookWithBarber: (barberId: FixedBarberId) => void;
}

export function GalleryScreen({
  items,
  barbers,
  onBookWithBarber,
}: GalleryScreenProps) {
  const { lang, t } = useLanguage();
  const gUi = GALLERY_UI[lang];

  const [selectedBarberId, setSelectedBarberId] = useState<'all' | FixedBarberId>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const filterBarbers = useMemo(() => {
    const map = new Map<FixedBarberId, string>();
    for (const def of DEFAULT_BARBERS) {
      map.set(def.id as FixedBarberId, def.name);
    }
    for (const b of barbers) {
      if (b.id === 'barber_aref' || b.id === 'barber_omer' || b.id === 'barber_ali') {
        map.set(b.id, b.name);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [barbers]);

  const filteredItems = useMemo(
    () =>
      selectedBarberId === 'all'
        ? items
        : items.filter((item) => item.barberId === selectedBarberId),
    [items, selectedBarberId],
  );

  return (
    <div className="px-3.5 pt-4 pb-8 space-y-4">
      <div className="space-y-0.5">
        <p className="text-[9px] font-semibold tracking-[0.26em] text-[#E2B466] uppercase">
          {t.atmosphereTag}
        </p>
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-display text-2xl font-bold gold-gradient-text">
            {t.navGallery}
          </h1>
          <span className="text-[11px] font-medium text-[#8FA4C2] tabular-nums">
            {filteredItems.length} {gUi.photosCountUnit}
          </span>
        </div>
        <p className="text-[11px] text-[#A7B1C0]">{t.gallerySubtitle}</p>
      </div>

      {/* Barber Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setSelectedBarberId('all')}
          className={`px-3 h-7.5 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-colors shrink-0 ${
            selectedBarberId === 'all'
              ? 'bg-[#E2B466] text-[#0E1117] border-[#E2B466]'
              : 'bg-[#151A24] border-[#27303F] text-[#9AA6B8] hover:text-[#F7F5F0]'
          }`}
        >
          {gUi.allBarbers}
        </button>
        {filterBarbers.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setSelectedBarberId(b.id)}
            className={`px-3 h-7.5 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-colors shrink-0 ${
              selectedBarberId === b.id
                ? 'bg-[#E2B466] text-[#0E1117] border-[#E2B466]'
                : 'bg-[#151A24] border-[#27303F] text-[#9AA6B8] hover:text-[#F7F5F0]'
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>

      {/* Empty State or Barber-Uploaded Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-[22px] warm-card px-5 py-10 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-[#19202D] border border-[#2B3548] mx-auto flex items-center justify-center text-[#E2B466]">
            <Images className="w-5 h-5" />
          </div>
          <p className="font-display text-lg font-bold text-[#F7F5F0]">
            {gUi.emptyTitle}
          </p>
          <p className="text-xs text-[#9AA6B8] max-w-[260px] mx-auto leading-relaxed">
            {gUi.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group relative aspect-[4/4.6] rounded-[18px] overflow-hidden warm-card text-left"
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
                    'linear-gradient(180deg, rgba(14,17,23,0.06) 35%, rgba(14,17,23,0.94) 100%)',
                }}
              />
              <div className="absolute bottom-2.5 left-2.5 right-2.5 space-y-0.5">
                <p className="text-[10px] font-semibold text-[#ECC98A] flex items-center gap-1 truncate">
                  <Scissors className="w-2.5 h-2.5 shrink-0" />
                  <span className="truncate">{item.barberName}</span>
                </p>
                {item.title && (
                  <p className="text-[11px] font-semibold text-[#F7F5F0] leading-tight line-clamp-2">
                    {item.title}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] rounded-[22px] warm-card overflow-hidden"
          >
            <div className="relative aspect-[4/4]">
              <EditorialImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title || lightboxItem.barberName}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 border border-[#E2B466]/40 flex items-center justify-center text-[#F7F5F0]"
                aria-label={t.menuClose}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#ECC98A] truncate">
                  {lightboxItem.barberName}
                </p>
                <p className="text-xs font-semibold text-[#F7F5F0] truncate">
                  {lightboxItem.title || t.navGallery}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const targetId = lightboxItem.barberId;
                  setLightboxItem(null);
                  onBookWithBarber(targetId);
                }}
                className="cta-gold-btn h-8.5 px-3.5 rounded-full text-[11px] font-bold shrink-0 flex items-center gap-1"
              >
                <Calendar className="w-3 h-3" />
                <span>{t.navBooking}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
