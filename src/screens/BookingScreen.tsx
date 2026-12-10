import { useEffect, useMemo, useRef, useState } from 'react';
import {
  linkWithPhoneNumber,
  RecaptchaVerifier,
  type ConfirmationResult,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageCircle,
  MessageSquare,
  Phone,
  Scissors,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_BARBERS, WORKING_HOURS } from '../data/defaults';
import { auth } from '../firebase';
import {
  LOCALIZED_DEFAULT_BARBERS,
  LOCALIZED_DEFAULT_SERVICES,
  useLanguage,
} from '../i18n';
import {
  buildWhatsAppUrl,
  createBookingWithLock,
  subscribeReservedSlots,
  updateVerifiedUserPhone,
} from '../services/firestoreService';
import type { Barber, Booking, Service, UserProfile } from '../types';
import { AuthPanel, mapAuthError, normalizePhoneNumber } from '../components/AuthPanel';
import { EditorialImage } from '../components/Icons';

interface BookingScreenProps {
  user: FirebaseUser | null;
  userProfile: UserProfile | null;
  services: Service[];
  barbers: Barber[];
  initialServiceId?: string | null;
  initialBarberId?: string | null;
  initialTime?: string | null;
  onPhoneVerified?: (phone: string) => void;
  onViewMyBookings: () => void;
}

function toDateIso(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function BookingScreen({
  user,
  userProfile,
  services,
  barbers,
  initialServiceId,
  initialBarberId,
  initialTime,
  onPhoneVerified,
  onViewMyBookings,
}: BookingScreenProps) {
  const { lang, t } = useLanguage();

  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(
    () => toDateIso(today.getFullYear(), today.getMonth(), today.getDate()),
    [today],
  );

  const [selectedBarberId, setSelectedBarberId] = useState<string>(
    initialBarberId || barbers[0]?.id || '',
  );
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId || services[0]?.id || '',
  );
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [selectedTime, setSelectedTime] = useState<string>(initialTime || '');
  const [notes, setNotes] = useState('');

  const [bookedTimes, setBookedTimes] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Inline mandatory SMS verification for logged-in users missing a verified phone
  const [verifiedPhoneLocal, setVerifiedPhoneLocal] = useState<string>(
    user?.phoneNumber || '',
  );
  const [smsPhoneInput, setSmsPhoneInput] = useState('+994 ');
  const [smsCodeInput, setSmsCodeInput] = useState('');
  const [smsConfirmation, setSmsConfirmation] = useState<ConfirmationResult | null>(null);
  const [smsBusy, setSmsBusy] = useState(false);
  const [smsError, setSmsError] = useState('');
  const smsRecaptchaDivRef = useRef<HTMLDivElement | null>(null);
  const smsRecaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    setVerifiedPhoneLocal(user?.phoneNumber || '');
  }, [user?.phoneNumber, user?.uid]);

  useEffect(() => {
    return () => {
      if (smsRecaptchaRef.current) {
        try {
          smsRecaptchaRef.current.clear();
        } catch {
          // Ignore cleanup
        }
        smsRecaptchaRef.current = null;
      }
    };
  }, []);

  const formatDateLocal = (dateIso: string): string => {
    const [y, m, d] = dateIso.split('-').map(Number);
    if (!y || !m || !d) return dateIso;
    return `${d} ${t.months[m - 1]} ${y}`;
  };

  useEffect(() => {
    if (initialBarberId && barbers.some((b) => b.id === initialBarberId)) {
      setSelectedBarberId(initialBarberId);
    } else if (initialServiceId && !initialBarberId) {
      const matchingBarber = barbers.find(
        (b) => !b.serviceIds || b.serviceIds.length === 0 || b.serviceIds.includes(initialServiceId),
      );
      if (matchingBarber) {
        setSelectedBarberId(matchingBarber.id);
      }
    }
  }, [initialBarberId, initialServiceId, barbers]);

  useEffect(() => {
    if (initialServiceId && services.some((s) => s.id === initialServiceId)) {
      setSelectedServiceId(initialServiceId);
    }
  }, [initialServiceId, services]);

  useEffect(() => {
    if (initialTime) {
      setSelectedDate(todayIso);
      setSelectedTime(initialTime);
    }
  }, [initialTime, todayIso]);

  useEffect(() => {
    if (!selectedBarberId && barbers.length > 0) {
      setSelectedBarberId(barbers[0].id);
    }
  }, [barbers, selectedBarberId]);

  const selectedBarber = useMemo(
    () => barbers.find((b) => b.id === selectedBarberId) || barbers[0],
    [barbers, selectedBarberId],
  );

  // Per-barber filtered services
  const barberServices = useMemo(() => {
    if (!selectedBarber) return services;
    const assigned = selectedBarber.serviceIds;
    if (!assigned || assigned.length === 0) return services;
    return services.filter((svc) => assigned.includes(svc.id));
  }, [selectedBarber, services]);

  useEffect(() => {
    if (
      barberServices.length > 0 &&
      !barberServices.some((s) => s.id === selectedServiceId)
    ) {
      setSelectedServiceId(barberServices[0].id);
    }
  }, [barberServices, selectedServiceId]);

  const selectedService = useMemo(
    () => barberServices.find((s) => s.id === selectedServiceId) || barberServices[0],
    [barberServices, selectedServiceId],
  );

  useEffect(() => {
    if (!selectedBarberId || !selectedDate) {
      setBookedTimes([]);
      return;
    }

    setSlotsLoading(true);
    const unsub = subscribeReservedSlots(selectedBarberId, selectedDate, (times) => {
      setBookedTimes(times);
      setSlotsLoading(false);
    });
    return () => unsub();
  }, [selectedBarberId, selectedDate]);

  useEffect(() => {
    if (selectedTime && bookedTimes.includes(selectedTime)) {
      setSelectedTime('');
    }
  }, [bookedTimes, selectedTime]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const leadingEmpty = (firstDay.getDay() + 6) % 7;

    const cells: (number | null)[] = [];
    for (let i = 0; i < leadingEmpty; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isTimePassedToday = (timeStr: string): boolean => {
    if (selectedDate !== todayIso) return false;
    const [hh] = timeStr.split(':').map(Number);
    const nowHour = new Date().getHours();
    return hh <= nowHour;
  };

  const handleSendBookingSms = async () => {
    if (!user) return;
    setSmsError('');
    const formatted = normalizePhoneNumber(smsPhoneInput);
    if (!formatted || formatted.length < 9) {
      setSmsError(t.errEnterPhone);
      return;
    }
    if (!smsRecaptchaDivRef.current) {
      setSmsError(t.errAuthGeneric);
      return;
    }

    setSmsBusy(true);
    try {
      auth.languageCode = lang;
      if (smsRecaptchaRef.current) {
        try {
          smsRecaptchaRef.current.clear();
        } catch {
          // Ignore cleanup
        }
      }
      const verifier = new RecaptchaVerifier(auth, smsRecaptchaDivRef.current, {
        size: 'invisible',
      });
      smsRecaptchaRef.current = verifier;
      const result = await linkWithPhoneNumber(user, formatted, verifier);
      setSmsConfirmation(result);
    } catch (err) {
      setSmsError(mapAuthError(err, t));
    } finally {
      setSmsBusy(false);
    }
  };

  const handleConfirmBookingSms = async () => {
    if (!user || !smsConfirmation) return;
    setSmsError('');
    const clean = smsCodeInput.replace(/\D/g, '');
    if (clean.length < 6) {
      setSmsError(t.errEnterSmsCode);
      return;
    }

    setSmsBusy(true);
    try {
      const cred = await smsConfirmation.confirm(clean);
      await cred.user.getIdToken(true);
      const confirmedPhone = cred.user.phoneNumber || normalizePhoneNumber(smsPhoneInput);
      await updateVerifiedUserPhone(user.uid, confirmedPhone);
      setVerifiedPhoneLocal(confirmedPhone);
      setSmsConfirmation(null);
      setSmsCodeInput('');
      setErrorMsg('');
      onPhoneVerified?.(confirmedPhone);
    } catch (err) {
      setSmsError(mapAuthError(err, t));
    } finally {
      setSmsBusy(false);
    }
  };

  const effectivePhone = user?.phoneNumber || verifiedPhoneLocal;

  const handleConfirmBooking = async () => {
    setErrorMsg('');
    if (!selectedService || !selectedBarber) {
      setErrorMsg(t.errSelectServiceBarber);
      return;
    }
    if (!selectedDate) {
      setErrorMsg(t.errSelectDate);
      return;
    }
    if (!selectedTime) {
      setErrorMsg(t.errSelectTime);
      return;
    }
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!effectivePhone || effectivePhone.length < 7) {
      setErrorMsg(t.errSmsRequiredBooking);
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBookingWithLock({
        user,
        customerName: userProfile?.displayName || user.displayName || 'Müştəri',
        customerPhone: effectivePhone,
        barber: selectedBarber,
        service: selectedService,
        date: selectedDate,
        time: selectedTime,
        notes,
      });
      setConfirmedBooking(booking);
      setSelectedTime('');
      setNotes('');
    } catch (err) {
      if (err instanceof Error && err.message === 'SMS_REQUIRED') {
        setErrorMsg(t.errSmsRequiredBooking);
      } else {
        setErrorMsg(err instanceof Error ? err.message : t.errBookingFailed);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    const matchedBarber =
      barbers.find((b) => b.id === confirmedBooking.barberId) ||
      DEFAULT_BARBERS.find((b) => b.id === confirmedBooking.barberId);
    const barberWhatsappPhone = matchedBarber?.whatsappPhone || '';
    const whatsappMsgLines = [
      `Salam ${confirmedBooking.barberName}! Barber Club-da yeni rezervasiya var:`,
      `Xidmət: ${confirmedBooking.serviceName} (${confirmedBooking.priceAzn} AZN)`,
      `Tarix və Saat: ${formatDateLocal(confirmedBooking.date)} · ${confirmedBooking.time}`,
      `Müştəri: ${confirmedBooking.customerName}`,
      `SMS Təsdiqli Nömrə: ${confirmedBooking.customerPhone}`,
      ...(confirmedBooking.notes ? [`Qeyd: ${confirmedBooking.notes}`] : []),
    ];
    const whatsappNotifyUrl = buildWhatsAppUrl(
      barberWhatsappPhone,
      whatsappMsgLines.join('\n'),
    );

    return (
      <div className="px-3.5 pt-6 pb-8">
        <div className="rounded-[22px] warm-card p-5 text-center space-y-5">
          <div className="w-14 h-14 rounded-full mx-auto border border-[#6EE7B7]/60 bg-[#10B981]/15 flex items-center justify-center">
            <Check className="w-7 h-7 text-[#6EE7B7]" strokeWidth={2.4} />
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-semibold tracking-[0.28em] text-[#6EE7B7] uppercase">
              {t.confirmedBadge}
            </p>
            <h1 className="font-display text-2xl font-bold gold-gradient-text">
              {t.bookingAccepted}
            </h1>
            <p className="text-xs text-[#A7B1C0] leading-relaxed max-w-[270px] mx-auto">
              {t.bookingAcceptedDesc}
            </p>
          </div>

          <div className="rounded-2xl bg-[#0E1117] border border-[#27303F] p-3.5 space-y-2.5 text-left text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-[#9AA6B8]">{t.barberLabel}</span>
              <span className="font-semibold text-[#F7F5F0] text-right">{confirmedBooking.barberName}</span>
            </div>
            <div className="h-[1px] bg-[#232B38]" />
            <div className="flex justify-between gap-3">
              <span className="text-[#9AA6B8]">{t.serviceLabel}</span>
              <span className="font-semibold text-[#F7F5F0] text-right">{confirmedBooking.serviceName}</span>
            </div>
            <div className="h-[1px] bg-[#232B38]" />
            <div className="flex justify-between gap-3">
              <span className="text-[#9AA6B8]">{t.dateTimeLabel}</span>
              <span className="font-semibold text-[#F7F5F0] tabular-nums text-right">
                {formatDateLocal(confirmedBooking.date)} · {confirmedBooking.time}
              </span>
            </div>
            <div className="h-[1px] bg-[#232B38]" />
            <div className="flex justify-between gap-3">
              <span className="text-[#9AA6B8]">{t.phoneLabel}</span>
              <span className="font-semibold text-[#6EE7B7] tabular-nums text-right">
                {confirmedBooking.customerPhone}
              </span>
            </div>
            <div className="h-[1px] bg-[#232B38]" />
            <div className="flex justify-between gap-3">
              <span className="text-[#9AA6B8]">{t.priceLabel}</span>
              <span className="font-bold text-[#ECC98A] tabular-nums">
                {confirmedBooking.priceAzn} AZN
              </span>
            </div>
          </div>

          {/* WhatsApp Barber Notification Card */}
          <div className="rounded-2xl bg-[#0E241C] border border-[#10B981]/35 p-3.5 space-y-2.5 text-left">
            <p className="text-[11px] text-[#A7F3D0] leading-snug">
              {t.whatsappHint}
            </p>
            {whatsappNotifyUrl ? (
              <a
                href={whatsappNotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-full bg-[#25D366] hover:bg-[#22C35E] text-[#082214] font-bold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-[0_8px_20px_rgba(37,211,102,0.25)]"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
                <span>{t.sendWhatsappNotifyBtn}</span>
              </a>
            ) : (
              <p className="text-[10px] text-[#9AA6B8]">{t.whatsappNoNumber}</p>
            )}
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={onViewMyBookings}
              className="cta-gold-btn w-full h-10.5 rounded-full text-xs font-bold active:scale-[0.98] transition-transform"
            >
              {t.viewMyBookings}
            </button>
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="w-full h-10 rounded-full border border-[#2B3444] text-xs font-semibold text-[#D6DCE6] hover:text-[#F7F5F0] transition-colors"
            >
              {t.newBooking}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3.5 pt-4 pb-8 space-y-5">
      <div className="text-center space-y-0.5">
        <p className="text-[9px] font-semibold tracking-[0.26em] text-[#E2B466] uppercase">
          {t.onlineBooking}
        </p>
        <h1 className="font-display text-2xl font-bold gold-gradient-text">
          {t.bookingTitle}
        </h1>
      </div>

      {/* STEP 1: BARBER */}
      <section className="space-y-2.5">
        <h2 className="font-display text-base font-bold text-[#F7F5F0]">
          {t.step1Barber}
        </h2>

        <div className="space-y-2">
          {barbers.map((barber) => {
            const active = barber.id === selectedBarber?.id;
            const loc = LOCALIZED_DEFAULT_BARBERS[barber.id]?.[lang];
            const specialty = loc?.specialty || barber.specialty;
            const experience = loc?.experience || barber.experience;

            return (
              <button
                key={barber.id}
                type="button"
                onClick={() => {
                  setSelectedBarberId(barber.id);
                  setSelectedTime('');
                }}
                className={`w-full p-2.5 rounded-[16px] flex items-center gap-3 text-left transition-all active:scale-[0.99] border ${
                  active
                    ? 'bg-[#1D2432] border-[#E2B466] shadow-[0_0_16px_rgba(226,180,102,0.12)]'
                    : 'warm-card'
                }`}
              >
                <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#0E1117] border border-[#2B3444] shrink-0">
                  <EditorialImage
                    src={barber.photoUrl}
                    alt={barber.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#F7F5F0] truncate">{barber.name}</p>
                  <p className="text-[11px] text-[#9AA6B8] truncate">{specialty}</p>
                  <p className="text-[10px] font-medium text-[#E2B466]">{experience}</p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    active ? 'bg-[#E2B466] border-[#E2B466] text-[#0E1117]' : 'border-[#394457]'
                  }`}
                >
                  {active && <Check className="w-3 h-3" strokeWidth={2.5} />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* STEP 2: SELECTED BARBER'S SERVICES */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#F7F5F0]">
            {t.step2Service}
          </h2>
          <span className="text-xs font-semibold text-[#ECC98A] tabular-nums">
            {selectedService ? `${selectedService.priceAzn} AZN` : ''}
          </span>
        </div>

        {barberServices.length === 0 ? (
          <div className="rounded-[16px] warm-card p-4 text-center text-xs text-[#9AA6B8]">
            {t.noBarberServices}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {barberServices.map((service) => {
              const active = service.id === selectedService?.id;
              const loc = LOCALIZED_DEFAULT_SERVICES[service.id]?.[lang];
              const svcName = loc?.name || service.name;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`p-3 rounded-[16px] text-left transition-all active:scale-[0.98] border ${
                    active
                      ? 'bg-[#1D2432] border-[#E2B466] shadow-[0_0_16px_rgba(226,180,102,0.12)]'
                      : 'warm-card'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Scissors
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        active ? 'text-[#E2B466]' : 'text-[#8C96A6]'
                      }`}
                    />
                    <span className="text-[11px] font-bold text-[#ECC98A] tabular-nums">
                      {service.priceAzn} AZN
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#F7F5F0] mt-2 truncate">
                    {svcName}
                  </p>
                  <p className="text-[10px] text-[#9AA6B8] mt-0.5 tabular-nums">
                    {service.durationMin} {t.minutes}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* STEP 3: DATE */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#F7F5F0]">
            {t.step3Date}
          </h2>
          <span className="text-[11px] font-medium text-[#7CB7FF]">
            {formatDateLocal(selectedDate)}
          </span>
        </div>

        <div className="rounded-[18px] warm-card p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={!canGoPrevMonth}
              onClick={handlePrevMonth}
              className="w-8 h-8 rounded-full border border-[#2B3444] flex items-center justify-center text-[#F7F5F0] disabled:opacity-30 hover:border-[#E2B466]/60 transition-colors"
              aria-label={t.prevMonth}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <p className="font-display text-base font-bold text-[#F7F5F0]">
              {t.months[viewMonth]} {viewYear}
            </p>
            <button
              type="button"
              onClick={handleNextMonth}
              className="w-8 h-8 rounded-full border border-[#2B3444] flex items-center justify-center text-[#F7F5F0] hover:border-[#E2B466]/60 transition-colors"
              aria-label={t.nextMonth}
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {t.weekdaysShort.map((day) => (
              <div key={day} className="text-[10px] font-semibold text-[#8C96A6] py-0.5">
                {day}
              </div>
            ))}
            {calendarDays.map((day, idx) => {
              if (!day) {
                return <div key={`empty_${idx}`} className="h-8.5" />;
              }
              const dateIso = toDateIso(viewYear, viewMonth, day);
              const isPast = dateIso < todayIso;
              const isSelected = dateIso === selectedDate;
              const isToday = dateIso === todayIso;

              return (
                <button
                  key={dateIso}
                  type="button"
                  disabled={isPast}
                  onClick={() => {
                    setSelectedDate(dateIso);
                    setSelectedTime('');
                  }}
                  className={`h-8.5 rounded-full text-[11px] font-semibold tabular-nums transition-all ${
                    isPast
                      ? 'text-[#3D4555] cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#E2B466] text-[#0E1117] font-bold shadow-[0_0_12px_rgba(226,180,102,0.35)]'
                        : isToday
                          ? 'border border-[#7CB7FF]/60 text-[#F7F5F0] hover:bg-[#7CB7FF]/15'
                          : 'text-[#D6DCE6] hover:bg-white/[0.06]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* STEP 4: TIME */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#F7F5F0]">
            {t.step4Time}
          </h2>
          <span className="text-[10px] text-[#9AA6B8] flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#6EE7B7]" />
            {slotsLoading ? t.checkingSlots : '10:00 – 18:00'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {WORKING_HOURS.map((time) => {
            const isBooked = bookedTimes.includes(time);
            const isPast = isTimePassedToday(time);
            const disabled = isBooked || isPast;
            const active = selectedTime === time && !disabled;

            return (
              <button
                key={time}
                type="button"
                disabled={disabled}
                onClick={() => setSelectedTime(time)}
                className={`h-9.5 rounded-full text-[11px] font-semibold tabular-nums transition-all border flex items-center justify-center gap-1 ${
                  disabled
                    ? 'bg-[#10131A] border-[#212733] text-[#4B5566] cursor-not-allowed line-through'
                    : active
                      ? 'bg-[#E2B466] text-[#0E1117] border-[#E2B466] font-bold shadow-[0_0_12px_rgba(226,180,102,0.3)]'
                      : 'bg-[#161B24] border-[#2B3444] text-[#F7F5F0] hover:border-[#E2B466]/60 active:scale-95'
                }`}
              >
                <span>{time}</span>
                {isBooked && <span className="text-[9px] no-underline">({t.slotFull})</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* STEP 5: MANDATORY SMS VERIFICATION & CONFIRM */}
      <section className="space-y-2.5 pt-1">
        <h2 className="font-display text-base font-bold text-[#F7F5F0]">
          {t.step5Confirm}
        </h2>

        <div className="rounded-[18px] warm-card p-3.5 space-y-3">
          {/* Mandatory SMS Phone Gate */}
          {effectivePhone ? (
            <div className="rounded-xl bg-[#0F241C] border border-[#10B981]/35 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Phone className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-[#A7F3D0]">{t.smsStatusLabel}</p>
                  <p className="text-xs font-semibold text-[#F7F5F0] tabular-nums truncate">
                    {effectivePhone}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-[#6EE7B7] shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                {t.smsVerifiedBadge}
              </span>
            </div>
          ) : user ? (
            <div className="rounded-xl bg-[#191F2C] border border-[#E2B466]/45 p-3 space-y-2.5">
              <div className="flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-[#ECC98A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#ECC98A]">{t.smsRequiredTitle}</p>
                  <p className="text-[10px] text-[#BAC3D0] leading-snug mt-0.5">
                    {t.smsRequiredHint}
                  </p>
                </div>
              </div>

              {!smsConfirmation ? (
                <div className="space-y-2">
                  <input
                    type="tel"
                    value={smsPhoneInput}
                    onChange={(e) => setSmsPhoneInput(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    maxLength={30}
                    className="w-full h-9 px-3 rounded-lg bg-[#0E1117] border border-[#2B3444] text-xs text-[#F7F5F0] tabular-nums focus:outline-none focus:border-[#E2B466]/60"
                  />
                  {smsError && <p className="text-[10px] text-[#ECC98A]">{smsError}</p>}
                  <button
                    type="button"
                    disabled={smsBusy}
                    onClick={() => void handleSendBookingSms()}
                    className="cta-gold-btn w-full h-8.5 rounded-full text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{smsBusy ? t.sendingSmsBtn : t.sendSmsBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[10px] text-[#6EE7B7] tabular-nums">
                    {t.smsSentHint} {normalizePhoneNumber(smsPhoneInput)}
                  </p>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={smsCodeInput}
                    onChange={(e) =>
                      setSmsCodeInput(e.target.value.replace(/[^\d]/g, '').slice(0, 6))
                    }
                    placeholder={t.smsCodePlaceholder}
                    maxLength={6}
                    className="w-full h-9 px-3 rounded-lg bg-[#0E1117] border border-[#2B3444] text-xs font-bold tracking-[0.25em] text-[#F7F5F0] tabular-nums focus:outline-none focus:border-[#E2B466]/60"
                  />
                  {smsError && <p className="text-[10px] text-[#ECC98A]">{smsError}</p>}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSmsConfirmation(null);
                        setSmsCodeInput('');
                        setSmsError('');
                      }}
                      className="h-8.5 px-3 rounded-full border border-[#2B3444] text-[10px] text-[#9AA6B8]"
                    >
                      {t.changeNumberBtn}
                    </button>
                    <button
                      type="button"
                      disabled={smsBusy}
                      onClick={() => void handleConfirmBookingSms()}
                      className="cta-gold-btn flex-1 h-8.5 rounded-full text-[11px] font-bold disabled:opacity-50"
                    >
                      {smsBusy ? t.verifyingSmsBtn : t.confirmBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-[#161D2A] border border-[#E2B466]/35 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#ECC98A]">{t.smsRequiredTitle}</p>
                <p className="text-[10px] text-[#9AA6B8] leading-snug mt-0.5">
                  {t.smsRequiredHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="px-3 h-7.5 rounded-full cta-gold-btn text-[10px] font-bold shrink-0"
              >
                {t.verifyViaSmsBtn}
              </button>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-medium text-[#9AA6B8] mb-1">
              {t.notesOptional}
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              maxLength={240}
              placeholder={t.notesPlaceholder}
              className="w-full p-2.5 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60 resize-none"
            />
          </div>

          {selectedService && selectedBarber && (
            <div className="pt-2 border-t border-[#252D3B] flex items-center justify-between text-[11px]">
              <span className="text-[#B4C0D1] truncate pr-2">
                {(LOCALIZED_DEFAULT_SERVICES[selectedService.id]?.[lang]?.name || selectedService.name)} · {selectedBarber.name}
              </span>
              <span className="font-bold text-[#ECC98A] tabular-nums shrink-0">
                {selectedService.priceAzn} AZN
              </span>
            </div>
          )}
        </div>

        {errorMsg && (
          <p className="text-[11px] text-[#ECC98A] bg-[#D4A359]/12 border border-[#D4A359]/30 rounded-2xl px-3.5 py-2.5 leading-snug">
            {errorMsg}
          </p>
        )}

        <button
          type="button"
          disabled={submitting}
          onClick={handleConfirmBooking}
          className="cta-gold-btn w-full h-11 rounded-full text-xs font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{submitting ? t.submittingBooking : t.confirmBookingBtn}</span>
        </button>
      </section>

      <div ref={smsRecaptchaDivRef} />

      {showAuthModal && (
        <AuthPanel
          isModal
          subtitle={t.authModalSubtitle}
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
}
