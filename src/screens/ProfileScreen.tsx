import { useEffect, useMemo, useRef, useState } from 'react';
import {
  linkWithPhoneNumber,
  PhoneAuthProvider,
  RecaptchaVerifier,
  sendEmailVerification,
  signOut,
  updatePhoneNumber,
  updateProfile,
  type ConfirmationResult,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  LogOut,
  MessageSquare,
  Phone,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { auth } from '../firebase';
import { PROFILE_ADMIN_UI, useLanguage } from '../i18n';
import {
  cancelBookingWithUnlock,
  isAnyAdminEmail,
  isVerifiedAdmin,
  subscribeUserBookings,
  updateUserDisplayName,
  updateVerifiedUserPhone,
} from '../services/firestoreService';
import type { Booking, BookingStatus, UserProfile } from '../types';
import { AuthPanel, mapAuthError, normalizePhoneNumber } from '../components/AuthPanel';

interface ProfileScreenProps {
  user: FirebaseUser | null;
  userProfile: UserProfile | null;
  onProfileUpdated: (name: string, phone: string) => void;
  onGoBooking: () => void;
  onOpenAdmin: () => void;
}

const STATUS_BADGE_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-[#E2B466]/14 text-[#ECC98A] border-[#E2B466]/35',
  confirmed: 'bg-[#10B981]/14 text-[#6EE7B7] border-[#10B981]/35',
  cancelled: 'bg-[#F43F5E]/12 text-[#FDA4AF] border-[#F43F5E]/30',
  completed: 'bg-[#3B82F6]/14 text-[#93C5FD] border-[#3B82F6]/35',
};

const STATUS_LEFT_BORDER: Record<BookingStatus, string> = {
  pending: 'border-l-[#E2B466]',
  confirmed: 'border-l-[#6EE7B7]',
  cancelled: 'border-l-[#F43F5E]',
  completed: 'border-l-[#7CB7FF]',
};

export function ProfileScreen({
  user,
  userProfile,
  onProfileUpdated,
  onGoBooking,
  onOpenAdmin,
}: ProfileScreenProps) {
  const { lang, t } = useLanguage();
  const ui = PROFILE_ADMIN_UI[lang];

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'bookings' | 'account'>('bookings');

  const [editName, setEditName] = useState(userProfile?.displayName || user?.displayName || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [verifyMsg, setVerifyMsg] = useState('');

  // SMS-only phone verification & update state
  const [showSmsFlow, setShowSmsFlow] = useState(false);
  const [smsTargetPhone, setSmsTargetPhone] = useState(user?.phoneNumber || '+994 ');
  const [smsCode, setSmsCode] = useState('');
  const [smsConfirm, setSmsConfirm] = useState<ConfirmationResult | null>(null);
  const [smsVerificationId, setSmsVerificationId] = useState<string | null>(null);
  const [smsBusy, setSmsBusy] = useState(false);
  const [smsError, setSmsError] = useState('');
  const linkRecaptchaDivRef = useRef<HTMLDivElement | null>(null);
  const linkRecaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    const fallbackName = userProfile?.displayName || user?.displayName || '';
    setEditName(fallbackName);
    if (user?.phoneNumber) {
      setSmsTargetPhone(user.phoneNumber);
    }
  }, [userProfile?.displayName, user?.displayName, user?.phoneNumber]);

  useEffect(() => {
    return () => {
      if (linkRecaptchaRef.current) {
        try {
          linkRecaptchaRef.current.clear();
        } catch {
          // Ignore cleanup
        }
        linkRecaptchaRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setBookings([]);
      setActiveSubTab('bookings');
      return;
    }
    const unsub = subscribeUserBookings(user.uid, setBookings);
    return () => unsub();
  }, [user]);

  const adminEligible = isVerifiedAdmin(user);
  const isUnverifiedAdminEmail = Boolean(user && isAnyAdminEmail(user) && !user.emailVerified);

  const todayIso = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  const upcomingBookings = useMemo(
    () =>
      bookings.filter(
        (b) => (b.status === 'pending' || b.status === 'confirmed') && b.date >= todayIso,
      ),
    [bookings, todayIso],
  );

  const pastBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'cancelled' || b.status === 'completed' || b.date < todayIso,
      ),
    [bookings, todayIso],
  );

  const completedCount = useMemo(
    () => bookings.filter((b) => b.status === 'completed').length,
    [bookings],
  );

  const formatDateLocal = (dateIso: string): string => {
    const [y, m, d] = dateIso.split('-').map(Number);
    if (!y || !m || !d) return dateIso;
    return `${d} ${t.months[m - 1]}`;
  };

  if (!user) {
    return (
      <div className="px-3.5 pt-4 pb-8">
        <AuthPanel subtitle={t.profileAuthSubtitle} />
      </div>
    );
  }

  const verifiedPhone = user.phoneNumber || '';
  const displayName = userProfile?.displayName || user.displayName || 'Müştəri';
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleSaveDisplayName = async () => {
    setSavingProfile(true);
    setSavedMsg('');
    try {
      const nextName = editName.trim() || displayName;
      if (user.displayName !== nextName) {
        await updateProfile(user, { displayName: nextName });
      }
      await updateUserDisplayName(user.uid, nextName);
      onProfileUpdated(nextName, verifiedPhone);
      setSavedMsg(t.savedMsg);
      setTimeout(() => setSavedMsg(''), 2500);
    } finally {
      setSavingProfile(false);
    }
  };

  const resetSmsState = () => {
    setSmsConfirm(null);
    setSmsVerificationId(null);
    setSmsCode('');
    setSmsError('');
  };

  const handleStartSmsVerify = async () => {
    setSmsError('');
    const formatted = normalizePhoneNumber(smsTargetPhone);
    if (!formatted || formatted.length < 9) {
      setSmsError(t.errEnterPhone);
      return;
    }
    if (!linkRecaptchaDivRef.current) {
      setSmsError(t.errAuthGeneric);
      return;
    }

    setSmsBusy(true);
    try {
      auth.languageCode = lang;
      if (linkRecaptchaRef.current) {
        try {
          linkRecaptchaRef.current.clear();
        } catch {
          // Ignore
        }
      }
      const verifier = new RecaptchaVerifier(auth, linkRecaptchaDivRef.current, {
        size: 'invisible',
      });
      linkRecaptchaRef.current = verifier;

      if (user.phoneNumber) {
        const provider = new PhoneAuthProvider(auth);
        const verificationId = await provider.verifyPhoneNumber(formatted, verifier);
        setSmsVerificationId(verificationId);
      } else {
        const res = await linkWithPhoneNumber(user, formatted, verifier);
        setSmsConfirm(res);
      }
    } catch (err) {
      setSmsError(mapAuthError(err, t));
    } finally {
      setSmsBusy(false);
    }
  };

  const handleConfirmSmsVerify = async () => {
    setSmsError('');
    const clean = smsCode.replace(/\D/g, '');
    if (clean.length < 6 || (!smsConfirm && !smsVerificationId)) {
      setSmsError(t.errEnterSmsCode);
      return;
    }

    setSmsBusy(true);
    try {
      let confirmedPhone = normalizePhoneNumber(smsTargetPhone);
      if (smsConfirm) {
        const res = await smsConfirm.confirm(clean);
        await res.user.getIdToken(true);
        confirmedPhone = res.user.phoneNumber || confirmedPhone;
      } else if (smsVerificationId) {
        const cred = PhoneAuthProvider.credential(smsVerificationId, clean);
        await updatePhoneNumber(user, cred);
        await user.reload();
        await user.getIdToken(true);
        confirmedPhone = user.phoneNumber || confirmedPhone;
      }

      const currentName = userProfile?.displayName || user.displayName || 'Müştəri';
      await updateVerifiedUserPhone(user.uid, confirmedPhone);
      onProfileUpdated(currentName, confirmedPhone);
      setShowSmsFlow(false);
      resetSmsState();
      setSavedMsg(t.savedMsg);
      setTimeout(() => setSavedMsg(''), 2500);
    } catch (err) {
      setSmsError(mapAuthError(err, t));
    } finally {
      setSmsBusy(false);
    }
  };

  const handleCancelBooking = async (booking: Booking) => {
    setCancellingId(booking.id);
    try {
      await cancelBookingWithUnlock(booking);
    } finally {
      setCancellingId(null);
    }
  };

  const handleSendVerify = async () => {
    setVerifyMsg('');
    try {
      await sendEmailVerification(user);
      setVerifyMsg(t.verifyEmailSent);
    } catch {
      setVerifyMsg(t.verifyEmailErr);
    }
  };

  const handleReloadVerification = async () => {
    await user.reload();
    window.location.reload();
  };

  const awaitingOtp = Boolean(smsConfirm || smsVerificationId);

  return (
    <div className="px-3.5 pt-3.5 pb-8 space-y-4">
      {/* Executive Member Pass Card */}
      <section
        className="rounded-[22px] border border-[#2D3748] p-4 space-y-3.5 relative overflow-hidden shadow-[0_14px_30px_rgba(0,0,0,0.4)]"
        style={{
          background:
            'linear-gradient(145deg, #1B2230 0%, #141923 58%, #10141C 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, #E2B466 0%, transparent 70%)',
          }}
        />

        <div className="relative flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EBC98C]/25 to-[#A9752A]/15 border border-[#E2B466]/50 flex items-center justify-center shrink-0">
              {initials ? (
                <span className="font-display text-base font-bold text-[#ECC98A]">
                  {initials}
                </span>
              ) : (
                <UserIcon className="w-4.5 h-4.5 text-[#ECC98A]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[9px] font-bold tracking-[0.2em] uppercase text-[#E2B466]">
                  <Crown className="w-2.5 h-2.5" />
                  {adminEligible ? 'BARBER ADMIN' : ui.memberPass}
                </span>
                {verifiedPhone && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[8px] font-semibold text-[#6EE7B7]">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    SMS
                  </span>
                )}
              </div>
              <h1 className="font-display text-xl font-bold text-[#F7F5F0] truncate leading-tight mt-0.5">
                {displayName}
              </h1>
              <p className="text-[11px] text-[#9AA6B8] truncate">
                {user.email || verifiedPhone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => signOut(auth)}
            className="h-7.5 px-2.5 rounded-full border border-[#2D3849] bg-[#10141C]/80 text-[10px] font-semibold text-[#CBD5E1] hover:text-[#F7F5F0] hover:border-[#E2B466]/50 flex items-center gap-1 shrink-0 transition-colors"
          >
            <LogOut className="w-3 h-3" />
            <span>{t.logoutBtn}</span>
          </button>
        </div>

        {/* 3 Compact Member Metrics */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-xl bg-[#0E1117]/75 border border-[#252E3D] px-2.5 py-2 text-center">
            <p className="text-sm font-bold text-[#ECC98A] tabular-nums">
              {upcomingBookings.length}
            </p>
            <p className="text-[9px] text-[#9AA6B8] uppercase tracking-wider mt-0.5">
              {ui.upcomingShort}
            </p>
          </div>
          <div className="rounded-xl bg-[#0E1117]/75 border border-[#252E3D] px-2.5 py-2 text-center">
            <p className="text-sm font-bold text-[#6EE7B7] tabular-nums">
              {completedCount}
            </p>
            <p className="text-[9px] text-[#9AA6B8] uppercase tracking-wider mt-0.5">
              {ui.completedShort}
            </p>
          </div>
          <div className="rounded-xl bg-[#0E1117]/75 border border-[#252E3D] px-2.5 py-2 text-center">
            <p className="text-sm font-bold text-[#7CB7FF] tabular-nums">
              {bookings.length}
            </p>
            <p className="text-[9px] text-[#9AA6B8] uppercase tracking-wider mt-0.5">
              {ui.totalShort}
            </p>
          </div>
        </div>
      </section>

      {isUnverifiedAdminEmail && (
        <div className="rounded-[18px] bg-[#1A1F2B] border border-[#E2B466]/45 p-3.5 space-y-2">
          <p className="text-[11px] text-[#F7F5F0] leading-snug">
            {t.adminEmailVerifyPrompt} ({user.email})
          </p>
          {verifyMsg && <p className="text-[10px] text-[#ECC98A]">{verifyMsg}</p>}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSendVerify}
              className="flex-1 h-8 rounded-full cta-gold-btn text-[11px] font-bold"
            >
              {t.sendVerifyEmailBtn}
            </button>
            <button
              type="button"
              onClick={handleReloadVerification}
              className="h-8 px-3 rounded-full border border-[#2D3849] text-[11px] text-[#F7F5F0] flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{t.checkBtn}</span>
            </button>
          </div>
        </div>
      )}

      {adminEligible && (
        <button
          type="button"
          onClick={onOpenAdmin}
          className="w-full rounded-[16px] bg-[#152033] border border-[#7CB7FF]/40 hover:border-[#7CB7FF] px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors active:scale-[0.99]"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-[#93C5FD]">
            <ShieldCheck className="w-4 h-4 text-[#7CB7FF]" />
            <span>{t.openAdminPanel}</span>
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-[#7CB7FF]" />
        </button>
      )}

      {/* Clean 2-Tab Navigation inside Profile (Admin Panel lives separately!) */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#12161F] border border-[#27303F]">
        <button
          type="button"
          onClick={() => setActiveSubTab('bookings')}
          className={`h-8 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeSubTab === 'bookings'
              ? 'bg-[#E2B466] text-[#0E1117]'
              : 'text-[#9AA6B8] hover:text-[#F7F5F0]'
          }`}
        >
          <Calendar className="w-3 h-3" />
          <span>{ui.tabBookings}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('account')}
          className={`h-8 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeSubTab === 'account'
              ? 'bg-[#E2B466] text-[#0E1117]'
              : 'text-[#9AA6B8] hover:text-[#F7F5F0]'
          }`}
        >
          <MessageSquare className="w-3 h-3" />
          <span>{ui.tabSettings}</span>
        </button>
      </div>

      {/* TAB 1: BOOKINGS */}
      {activeSubTab === 'bookings' && (
        <div className="space-y-4">
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="font-display text-base font-bold text-[#F7F5F0]">
                {t.upcomingBookings}
              </h2>
              <button
                type="button"
                onClick={onGoBooking}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E2B466] hover:underline"
              >
                <Sparkles className="w-3 h-3" />
                <span>{t.newBooking}</span>
              </button>
            </div>

            {upcomingBookings.length === 0 ? (
              <div className="rounded-[18px] warm-card p-5 text-center space-y-2.5">
                <Calendar className="w-6 h-6 text-[#E2B466] mx-auto" strokeWidth={1.6} />
                <p className="text-xs text-[#A7B1C0]">{t.noActiveBookings}</p>
                <button
                  type="button"
                  onClick={onGoBooking}
                  className="cta-gold-btn h-8.5 px-5 rounded-full text-[11px] font-bold"
                >
                  {t.reserveNow}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className={`rounded-[16px] warm-card border-l-[3px] ${STATUS_LEFT_BORDER[booking.status]} p-3.5 space-y-2.5`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#F7F5F0] flex items-center gap-1.5">
                          <Scissors className="w-3 h-3 text-[#E2B466] shrink-0" />
                          <span className="truncate">{booking.serviceName}</span>
                        </p>
                        <p className="text-[11px] text-[#9AA6B8] mt-0.5">
                          {t.barberLabel}: {booking.barberName}
                        </p>
                      </div>
                      <span
                        className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${STATUS_BADGE_STYLES[booking.status]}`}
                      >
                        {t.statusLabels[booking.status]}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#252D3B] text-[11px]">
                      <span className="text-[#D6DCE6] inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-3 h-3 text-[#7CB7FF]" />
                        {formatDateLocal(booking.date)} · {booking.time}
                      </span>
                      <span className="font-bold text-[#ECC98A] tabular-nums">
                        {booking.priceAzn} AZN
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancelBooking(booking)}
                      className="w-full h-8 rounded-full border border-[#2B3444] hover:border-[#F43F5E]/45 text-[11px] font-semibold text-[#CBD5E1] hover:text-[#FDA4AF] flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                    >
                      <X className="w-3 h-3" />
                      <span>
                        {cancellingId === booking.id ? t.cancellingBtn : t.cancelBtn}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {pastBookings.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-display text-sm font-bold text-[#9AA6B8] px-0.5">
                {t.pastBookings}
              </h2>
              <div className="space-y-1.5">
                {pastBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className={`rounded-[14px] bg-[#131720] border border-[#242C3A] border-l-[3px] ${STATUS_LEFT_BORDER[booking.status]} px-3 py-2.5 flex items-center justify-between gap-2.5`}
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#D6DCE6] truncate">
                        {booking.serviceName} · {booking.barberName}
                      </p>
                      <p className="text-[10px] text-[#8E98A8] mt-0.5 tabular-nums">
                        {formatDateLocal(booking.date)} · {booking.time} · {booking.priceAzn} AZN
                      </p>
                    </div>
                    <span
                      className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${STATUS_BADGE_STYLES[booking.status]}`}
                    >
                      {t.statusLabels[booking.status]}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: ACCOUNT & SMS */}
      {activeSubTab === 'account' && (
        <div className="space-y-3.5">
          {/* SMS-Only Verified Phone Card */}
          <div className="rounded-[18px] bg-[#151D29] border border-[#2A374A] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#10B981]/12 border border-[#10B981]/30 flex items-center justify-center text-[#6EE7B7] shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#F7F5F0]">{t.smsStatusLabel}</p>
                  <p className="text-[10px] text-[#9AA6B8] tabular-nums truncate">
                    {verifiedPhone || t.smsUnverifiedBadge}
                  </p>
                </div>
              </div>

              {verifiedPhone ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowSmsFlow((prev) => !prev);
                    resetSmsState();
                  }}
                  className="px-2.5 py-1 rounded-full border border-[#10B981]/40 bg-[#10B981]/12 text-[10px] font-semibold text-[#6EE7B7] hover:border-[#E2B466]/55 hover:text-[#ECC98A] transition-colors shrink-0"
                >
                  {t.changePhoneSmsBtn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setShowSmsFlow((prev) => !prev);
                    resetSmsState();
                  }}
                  className="px-3 py-1.5 rounded-full cta-gold-btn text-[10px] font-bold shrink-0"
                >
                  {t.verifyViaSmsBtn}
                </button>
              )}
            </div>

            <p className="text-[10px] text-[#8FA4C2] leading-snug">
              {t.phoneSmsOnlyHint}
            </p>

            {showSmsFlow && (
              <div className="rounded-xl bg-[#0E1117] border border-[#27303F] p-3 space-y-2.5">
                {!awaitingOtp ? (
                  <div className="space-y-2">
                    <input
                      type="tel"
                      value={smsTargetPhone}
                      onChange={(e) => setSmsTargetPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      maxLength={30}
                      className="w-full h-9 px-3 rounded-lg bg-[#151A24] border border-[#2B3444] text-xs text-[#F7F5F0] tabular-nums focus:outline-none focus:border-[#E2B466]/60"
                    />
                    {smsError && <p className="text-[10px] text-[#ECC98A]">{smsError}</p>}
                    <button
                      type="button"
                      disabled={smsBusy}
                      onClick={() => void handleStartSmsVerify()}
                      className="cta-gold-btn w-full h-8.5 rounded-full text-[11px] font-bold disabled:opacity-50"
                    >
                      {smsBusy ? t.sendingSmsBtn : t.sendSmsBtn}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[10px] text-[#6EE7B7] tabular-nums">
                      {t.smsSentHint} {normalizePhoneNumber(smsTargetPhone)}
                    </p>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={smsCode}
                      onChange={(e) =>
                        setSmsCode(e.target.value.replace(/[^\d]/g, '').slice(0, 6))
                      }
                      placeholder={t.smsCodePlaceholder}
                      maxLength={6}
                      className="w-full h-9 px-3 rounded-lg bg-[#151A24] border border-[#2B3444] text-xs font-bold tracking-[0.25em] text-[#F7F5F0] tabular-nums focus:outline-none focus:border-[#E2B466]/60"
                    />
                    {smsError && <p className="text-[10px] text-[#ECC98A]">{smsError}</p>}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={resetSmsState}
                        className="h-8.5 px-3 rounded-full border border-[#2B3444] text-[10px] text-[#9AA6B8]"
                      >
                        {t.changeNumberBtn}
                      </button>
                      <button
                        type="button"
                        disabled={smsBusy}
                        onClick={() => void handleConfirmSmsVerify()}
                        className="cta-gold-btn flex-1 h-8.5 rounded-full text-[11px] font-bold disabled:opacity-50"
                      >
                        {smsBusy ? t.verifyingSmsBtn : t.confirmBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Personal Info Edit Card */}
          <div className="rounded-[18px] warm-card p-4 space-y-3">
            <p className="text-xs font-bold text-[#F7F5F0]">{ui.personalInfo}</p>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[10px] text-[#9AA6B8] mb-1">
                  {ui.displayNameLabel}
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={80}
                  className="w-full h-9.5 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] focus:outline-none focus:border-[#E2B466]/60"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#9AA6B8] mb-1">
                  {ui.phoneLabel}
                </label>
                <div className="w-full h-9.5 px-3 rounded-xl bg-[#0E1117]/65 border border-[#242D3C] flex items-center justify-between gap-2">
                  <span
                    className={`text-xs tabular-nums truncate ${
                      verifiedPhone ? 'text-[#F7F5F0]' : 'text-[#64748B]'
                    }`}
                  >
                    {verifiedPhone || t.smsUnverifiedBadge}
                  </span>
                  {verifiedPhone && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-[#6EE7B7] shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.smsVerifiedBadge}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {savedMsg && <p className="text-[11px] text-[#6EE7B7]">{savedMsg}</p>}

            <button
              type="button"
              disabled={savingProfile}
              onClick={handleSaveDisplayName}
              className="cta-gold-btn w-full h-9.5 rounded-full text-xs font-bold disabled:opacity-50"
            >
              {savingProfile ? '...' : t.saveBtn}
            </button>
          </div>
          <div ref={linkRecaptchaDivRef} />
        </div>
      )}
    </div>
  );
}
