import { Clock } from 'lucide-react';
import { LOCALIZED_DEFAULT_SERVICES, useLanguage } from '../i18n';
import type { Service } from '../types';
import { EditorialImage } from '../components/Icons';

interface ServicesScreenProps {
  services: Service[];
  onSelectService: (service: Service) => void;
}

export function ServicesScreen({ services, onSelectService }: ServicesScreenProps) {
  const { lang, t } = useLanguage();

  return (
    <div className="px-3.5 pt-4 pb-8 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-[9px] font-semibold tracking-[0.26em] text-[#E2B466] uppercase">
          {t.serviceCatalog}
        </p>
        <h1 className="font-display text-2xl font-bold gold-gradient-text">
          {t.allServices}
        </h1>
        <p className="text-[11px] text-[#A7B1C0] max-w-[270px] mx-auto leading-snug">
          {t.servicesSubtitle}
        </p>
      </div>

      <div className="space-y-3">
        {services.map((service) => {
          const loc = LOCALIZED_DEFAULT_SERVICES[service.id]?.[lang];
          const svcName = loc?.name || service.name;
          const svcDesc = loc?.description || service.description;

          return (
            <article
              key={service.id}
              className="rounded-[18px] warm-card overflow-hidden transition-all"
            >
              <div className="relative h-32 w-full overflow-hidden bg-[#11151D]">
                <EditorialImage
                  src={service.imageUrl}
                  alt={svcName}
                  categoryKey={service.categoryKey}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(14,17,23,0.12) 25%, rgba(19,23,32,0.96) 100%)',
                  }}
                />
                <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-end justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#F7F5F0]">
                    {svcName}
                  </h2>
                  <span className="text-sm font-bold text-[#ECC98A] tabular-nums whitespace-nowrap">
                    {service.priceAzn} AZN
                  </span>
                </div>
              </div>

              <div className="p-3.5 pt-2 space-y-2.5">
                <p className="text-xs text-[#BAC3D0] leading-snug">{svcDesc}</p>

                <div className="flex items-center justify-between pt-2 border-t border-[#252D3B]">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9AA6B8] tabular-nums">
                    <Clock className="w-3 h-3 text-[#7CB7FF]" />
                    <span>
                      {service.durationMin} {t.minutes}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className="cta-gold-btn h-8 px-4.5 rounded-full text-[11px] font-bold active:scale-95 transition-transform"
                  >
                    {t.selectBtn}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
