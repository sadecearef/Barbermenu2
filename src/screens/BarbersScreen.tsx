import { useEffect, useMemo, useState } from 'react';
import { Award, Check, Clock, Scissors, Sparkles } from 'lucide-react';
import { LOCALIZED_DEFAULT_BARBERS, LOCALIZED_DEFAULT_SERVICES, useLanguage } from '../i18n';
import type { Barber, Service } from '../types';
import { EditorialImage } from '../components/Icons';

interface BarbersScreenProps {
  barbers: Barber[];
  services: Service[];
  initialBarberId?: string | null;
  onBookWithBarber: (barber: Barber, service?: Service) => void;
}

export function BarbersScreen({
  barbers,
  services,
  initialBarberId,
  onBookWithBarber,
}: BarbersScreenProps) {
  const { lang, t } = useLanguage();
  const [selectedBarberId, setSelectedBarberId] = useState<string>(
    initialBarberId || barbers[0]?.id || '',
  );

  useEffect(() => {
    if (initialBarberId && barbers.some((b) => b.id === initialBarberId)) {
      setSelectedBarberId(initialBarberId);
    } else if (!barbers.some((b) => b.id === selectedBarberId) && barbers[0]) {
      setSelectedBarberId(barbers[0].id);
    }
  }, [initialBarberId, barbers, selectedBarberId]);

  const selectedBarber = useMemo(
    () => barbers.find((b) => b.id === selectedBarberId) || barbers[0],
    [barbers, selectedBarberId],
  );

  const barberServices = useMemo(() => {
    if (!selectedBarber) return services;
    const assigned = selectedBarber.serviceIds;
    if (!assigned || assigned.length === 0) return services;
    return services.filter((svc) => assigned.includes(svc.id));
  }, [selectedBarber, services]);

  const locBarber = selectedBarber
    ? LOCALIZED_DEFAULT_BARBERS[selectedBarber.id]?.[lang]
    : undefined;

  return (
    <div className="px-3.5 pt-4 pb-8 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-[9px] font-semibold tracking-[0.26em] text-[#E2B466] uppercase">
          {t.proTeam}
        </p>
        <h1 className="font-display text-2xl font-bold gold-gradient-text">
          {t.ourBarbers}
        </h1>
        <p className="text-[11px] text-[#A7B1C0] max-w-[280px] mx-auto leading-snug">
          {t.barbersSubtitle}
        </p>
      </div>

      {/* Selectable Barber Cards */}
      <div className="grid grid-cols-3 gap-2">
        {barbers.map((barber) => {
          const active = barber.id === selectedBarber?.id;
          const loc = LOCALIZED_DEFAULT_BARBERS[barber.id]?.[lang];
          const exp = (loc?.experience || barber.experience)
            .replace(' təcrübə', '')
            .replace(' deneyim', '');

          return (
            <button
              key={barber.id}
              type="button"
              onClick={() => setSelectedBarberId(barber.id)}
              className={`rounded-[18px] p-2 text-left transition-all active:scale-[0.97] border relative ${
                active
                  ? 'bg-[#1D2432] border-[#E2B466] shadow-[0_0_16px_rgba(226,180,102,0.16)]'
                  : 'warm-card hover:border-[#E2B466]/45'
              }`}
            >
              {active && (
                <span className="absolute top-1.5 right-1.5 z-10 w-4.5 h-4.5 rounded-full bg-[#E2B466] text-[#0E1117] flex items-center justify-center">
                  <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                </span>
              )}
              <div className="relative w-full aspect-[4/4.3] rounded-xl overflow-hidden border border-[#2B3444] mb-2">
                <EditorialImage
                  src={barber.photoUrl}
                  alt={barber.name}
                  className="w-full h-full object-cover object-top"
                />
                <span className="absolute bottom-1 left-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#0E1117]/85 text-[8px] font-semibold text-[#ECC98A] border border-[#E2B466]/25">
                  <Award className="w-2.5 h-2.5" />
                  {exp}
                </span>
              </div>
              <p className="font-display text-[13px] font-bold text-[#F7F5F0] truncate leading-tight">
                {barber.name.split(' ')[0]}
              </p>
              <p className="text-[9px] text-[#9AA6B8] truncate mt-0.5">
                {loc?.specialty || barber.specialty}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Barber Bio + Dedicated Services */}
      {selectedBarber && (
        <div className="space-y-3.5">
          <section className="rounded-[20px] bg-[#151D29] border border-[#2B3749] p-3.5 flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#E2B466]/45 shrink-0">
              <EditorialImage
                src={selectedBarber.photoUrl}
                alt={selectedBarber.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#F7F5F0] truncate">
                  {selectedBarber.name}
                </h2>
                <span className="text-[10px] font-semibold text-[#ECC98A] shrink-0">
                  {locBarber?.experience || selectedBarber.experience}
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#7CB7FF] truncate">
                {locBarber?.specialty || selectedBarber.specialty}
              </p>
              {selectedBarber.bio && (
                <p className="text-[11px] text-[#A7B1C0] leading-snug line-clamp-2 pt-0.5">
                  {selectedBarber.bio}
                </p>
              )}
            </div>
          </section>

          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h3 className="font-display text-base font-bold text-[#F7F5F0]">
                {t.barberServicesLabel}
              </h3>
              <span className="text-[10px] font-semibold text-[#ECC98A] bg-[#161D28] border border-[#273244] px-2.5 py-0.5 rounded-full tabular-nums">
                {barberServices.length}
              </span>
            </div>

            {barberServices.length === 0 ? (
              <div className="rounded-[18px] warm-card p-5 text-center text-xs text-[#9AA6B8]">
                {t.noBarberServices}
              </div>
            ) : (
              <div className="space-y-2.5">
                {barberServices.map((service) => {
                  const locSvc = LOCALIZED_DEFAULT_SERVICES[service.id]?.[lang];
                  const svcName = locSvc?.name || service.name;
                  const svcDesc = locSvc?.description || service.description;

                  return (
                    <div
                      key={service.id}
                      className="rounded-[18px] warm-card p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#1A2130] border border-[#2B3548] flex items-center justify-center text-[#ECC98A] shrink-0">
                            <Scissors className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#F7F5F0] truncate">
                              {svcName}
                            </p>
                            <p className="text-[10px] text-[#9AA6B8] flex items-center gap-1 tabular-nums">
                              <Clock className="w-2.5 h-2.5 text-[#7CB7FF]" />
                              <span>
                                {service.durationMin} {t.minutes}
                              </span>
                            </p>
                          </div>
                        </div>

                        <span className="text-sm font-bold text-[#ECC98A] tabular-nums shrink-0">
                          {service.priceAzn} AZN
                        </span>
                      </div>

                      <p className="text-[11px] text-[#B5C0D0] leading-snug">
                        {svcDesc}
                      </p>

                      <button
                        type="button"
                        onClick={() => onBookWithBarber(selectedBarber, service)}
                        className="cta-gold-btn w-full h-8.5 rounded-full text-[11px] font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{t.selectBtn}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
