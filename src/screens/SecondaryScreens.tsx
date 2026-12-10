import { ArrowLeft, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { HERO_IMAGE } from '../data/defaults';
import { useLanguage } from '../i18n';
import type { SecondaryPage } from '../types';

interface SecondaryScreensProps {
  page: Exclude<SecondaryPage, null>;
  onBack: () => void;
  onGoBooking: () => void;
}

export function SecondaryScreens({
  page,
  onBack,
  onGoBooking,
}: SecondaryScreensProps) {
  const { t } = useLanguage();

  return (
    <div className="px-3.5 pt-4 pb-8 space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E2B466] hover:text-[#ECC98A] transition-colors h-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{t.goBack}</span>
      </button>

      {page === 'about' && (
        <div className="space-y-4">
          <div className="relative h-40 rounded-[18px] overflow-hidden border border-[#28303E]">
            <img
              src={HERO_IMAGE}
              alt="Barber Club"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover contrast-[1.06]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(14,17,23,0.12) 0%, rgba(14,17,23,0.94) 100%)',
              }}
            />
            <div className="absolute bottom-3 left-3.5 right-3.5">
              <p className="text-[9px] font-semibold tracking-[0.26em] text-[#E2B466] uppercase">
                {t.ourStory}
              </p>
              <h1 className="font-display text-2xl font-bold gold-gradient-text mt-0.5">
                {t.navAbout}
              </h1>
            </div>
          </div>

          <div className="rounded-[18px] warm-card p-4 space-y-3 text-xs text-[#D6DCE6] leading-relaxed">
            <p>{t.aboutP1}</p>
            <p className="text-[#9AA6B8]">{t.aboutP2}</p>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#252D3B] text-center">
              <div>
                <p className="font-display text-xl font-bold text-[#ECC98A] tabular-nums">8+</p>
                <p className="text-[10px] text-[#9AA6B8]">{t.yearsExpStat}</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-[#ECC98A] tabular-nums">3</p>
                <p className="text-[10px] text-[#9AA6B8]">{t.masterBarbersStat}</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-[#ECC98A] tabular-nums">100%</p>
                <p className="text-[10px] text-[#9AA6B8]">{t.sterileCareStat}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoBooking}
            className="cta-gold-btn w-full h-10 rounded-full text-xs font-bold"
          >
            {t.reserveNow}
          </button>
        </div>
      )}

      {page === 'contact' && (
        <div className="space-y-4">
          <div className="space-y-0.5">
            <p className="text-[9px] font-semibold tracking-[0.26em] text-[#E2B466] uppercase">
              {t.contactUs}
            </p>
            <h1 className="font-display text-2xl font-bold gold-gradient-text">
              {t.contactDetails}
            </h1>
          </div>

          <div className="rounded-[18px] warm-card divide-y divide-[#252D3B]">
            <div className="p-3.5 flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#7CB7FF] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-[#9AA6B8]">{t.addressLabel}</p>
                <p className="text-xs font-semibold text-[#F7F5F0] mt-0.5">
                  {t.addressValue}
                </p>
              </div>
            </div>

            <a
              href="tel:+994505550000"
              className="p-3.5 flex items-start gap-3 hover:bg-white/[0.03] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#E2B466] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-[#9AA6B8]">{t.phoneLabel}</p>
                <p className="text-xs font-semibold text-[#F7F5F0] mt-0.5 tabular-nums">
                  +994 50 555 00 00
                </p>
              </div>
            </a>

            <a
              href="mailto:info@barbershop.az"
              className="p-3.5 flex items-start gap-3 hover:bg-white/[0.03] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#E2B466] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-[#9AA6B8]">{t.emailLabel}</p>
                <p className="text-xs font-semibold text-[#F7F5F0] mt-0.5">
                  info@barbershop.az
                </p>
              </div>
            </a>

            <div className="p-3.5 flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-[#9AA6B8]">{t.workingHoursLabel}</p>
                <p className="text-xs font-semibold text-[#F7F5F0] mt-0.5 tabular-nums">
                  {t.everyDay} · 10:00 – 19:00
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoBooking}
            className="cta-gold-btn w-full h-10 rounded-full text-xs font-bold"
          >
            {t.reserveNow}
          </button>
        </div>
      )}
    </div>
  );
}
