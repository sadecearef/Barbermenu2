import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  updateProfile,
  type ConfirmationResult,
} from 'firebase/auth';
import {
  CheckCircle2,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  RotateCcw,
  User as UserIcon,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { useLanguage, type Translations } from '../i18n';
import { ensureUserProfile } from '../services/firestoreService';
import { BarberCrownLogo } from './Icons';

interface AuthPanelProps {
  isModal?: boolean;
  subtitle?: string;
  onClose?: () => void;
  onSuccess?: () => void;
}

const DIAL_PREFIXES = ['+994', '+90', '+7', '+49', '+33'];

export function normalizePhoneNumber(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d+]/g, '');
  if (!digits) return '';
  return digits.startsWith('+') ? digits : `+${digits}`;
}

export function mapAuthError(err: unknown, t: Translations): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return t.errInvalidEmail;
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return t.errWrongCreds;
    case 'auth/email-already-in-use':
      return t.errEmailUsed;
    case 'auth/weak-password':
      return t.errWeakPass;
    case 'auth/popup-closed-by-user':
      return t.errPopupClosed;
    case 'auth/operation-not-allowed':
      return t.errOpNotAllowed;
    case 'auth/invalid-phone-number':
      return t.errInvalidPhone;
    case 'auth/invalid-verification-code':
      return t.errInvalidOtp;
    case 'auth/code-expired':
      return t.errOtpExpired;
    case 'auth/too-many-requests':
      return t.errTooManyReq;
    case 'auth/billing-not-enabled':
      return t.errPhoneBilling;
    default:
      return t.errAuthGeneric;
  }
}

export function AuthPanel({
  isModal = false,
  subtitle,
  onClose,
  onSuccess,
}: AuthPanelProps) {
  const { lang, t } = useLanguage();
  const [mode, setMode] = useState<'sms' | 'login' | 'register'>('sms');

  // Email / Password fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // SMS OTP state
  const [smsPhone, setSmsPhone] = useState('+994 ');
  const [smsName, setSmsName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const recaptchaDivRef = useRef<HTMLDivElement | null>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    return () => {
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch {
          // Ignore cleanup errors
        }
        recaptchaVerifierRef.current = null;
      }
    };
  }, []);

  const resetRecaptcha = () => {
    if (recaptchaVerifierRef.current) {
      try {
        recaptchaVerifierRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      recaptchaVerifierRef.current = null;
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(cred.user);
      onSuccess?.();
    } catch (err) {
      setError(mapAuthError(err, t));
    } finally {
      setLoading(false);
    }
  };

  const handleSendSms = async (e?: FormEvent) => {
    e?.preventDefault();
    setError('');

    const formatted = normalizePhoneNumber(smsPhone);
    if (!formatted || formatted.length < 9) {
      setError(t.errEnterPhone);
      return;
    }

    if (!recaptchaDivRef.current) {
      setError(t.errAuthGeneric);
      return;
    }

    setLoading(true);
    try {
      auth.languageCode = lang;
      resetRecaptcha();
      const verifier = new RecaptchaVerifier(auth, recaptchaDivRef.current, {
        size: 'invisible',
      });
      recaptchaVerifierRef.current = verifier;

      const result = await signInWithPhoneNumber(auth, formatted, verifier);
      setConfirmationResult(result);
      setResendCooldown(60);
    } catch (err) {
      resetRecaptcha();
      setError(mapAuthError(err, t));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySms = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanCode = otpCode.replace(/\D/g, '');
    if (cleanCode.length < 6 || !confirmationResult) {
      setError(t.errEnterSmsCode);
      return;
    }

    setLoading(true);
    try {
      const cred = await confirmationResult.confirm(cleanCode);
      if (smsName.trim() && !cred.user.displayName) {
        await updateProfile(cred.user, { displayName: smsName.trim() });
      }
      await ensureUserProfile(
        cred.user,
        smsName.trim() || cred.user.displayName || undefined,
      );
      onSuccess?.();
    } catch (err) {
      setError(mapAuthError(err, t));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError(t.errEnterEmailPass);
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError(t.errEnterName);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        await ensureUserProfile(cred.user);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: name.trim() });
        await ensureUserProfile(cred.user, name.trim());
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Best-effort
        }
      }
      onSuccess?.();
    } catch (err) {
      setError(mapAuthError(err, t));
    } finally {
      setLoading(false);
    }
  };

  const titleText =
    mode === 'sms'
      ? t.authSmsTitle
      : mode === 'login'
        ? t.authLoginTitle
        : t.authRegisterTitle;

  const content = (
    <div className="w-full rounded-[22px] warm-card p-5 space-y-4 relative">
      {isModal && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full border border-[#2B3444] bg-[#141821] flex items-center justify-center text-[#A7B1C0] hover:text-[#F7F5F0] hover:border-[#E2B466]/50 transition-colors"
          aria-label={t.menuClose}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      <div className="text-center space-y-1.5 pt-0.5">
        <div className="flex justify-center">
          <BarberCrownLogo className="w-9 h-9" />
        </div>
        <h2 className="font-display text-xl font-bold gold-gradient-text">
          {titleText}
        </h2>
        <p className="text-[11px] text-[#A7B1C0] max-w-[260px] mx-auto leading-snug">
          {subtitle || t.authDefaultSubtitle}
        </p>
      </div>

      {/* 3-Tab Mode Switcher: SMS | Login | Register */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[#0E1117] border border-[#27303F]">
        {(
          [
            { key: 'sms', label: t.tabSms },
            { key: 'login', label: t.tabLogin },
            { key: 'register', label: t.tabRegister },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setMode(tab.key);
              setError('');
            }}
            className={`h-8.5 rounded-full text-[11px] font-semibold transition-all ${
              mode === tab.key
                ? 'bg-[#E2B466] text-[#0E1117]'
                : 'text-[#9AA6B8] hover:text-[#F7F5F0]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === 'sms' ? (
        <div className="space-y-3">
          {!confirmationResult ? (
            <form onSubmit={handleSendSms} className="space-y-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {DIAL_PREFIXES.map((prefix) => {
                  const active = smsPhone.startsWith(prefix);
                  return (
                    <button
                      key={prefix}
                      type="button"
                      onClick={() => setSmsPhone(`${prefix} `)}
                      className={`px-2.5 h-6.5 rounded-full text-[10px] font-semibold tabular-nums border transition-colors shrink-0 ${
                        active
                          ? 'bg-[#E2B466]/18 border-[#E2B466]/60 text-[#ECC98A]'
                          : 'bg-[#0E1117] border-[#27303F] text-[#9AA6B8] hover:text-[#F7F5F0]'
                      }`}
                    >
                      {prefix}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-[#8C96A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={smsPhone}
                  onChange={(e) => setSmsPhone(e.target.value)}
                  placeholder={t.phonePlaceholder}
                  maxLength={30}
                  className="w-full h-10.5 pl-10 pr-3.5 rounded-xl bg-[#0E1117] border border-[#2B3444] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60 tabular-nums"
                />
              </div>

              <p className="text-[10px] text-[#8E98A8] leading-snug px-0.5">
                {t.smsInfoNote}
              </p>

              {error && (
                <p className="text-[11px] text-[#ECC98A] bg-[#D4A359]/12 border border-[#D4A359]/30 rounded-xl px-3 py-2 leading-snug">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="cta-gold-btn w-full h-10.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{loading ? t.sendingSmsBtn : t.sendSmsBtn}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifySms} className="space-y-2.5">
              <div className="rounded-xl bg-[#11221C] border border-[#23523F] px-3 py-2 flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-[#A7F3D0]">{t.smsSentHint}</p>
                  <p className="text-xs font-semibold text-[#F7F5F0] tabular-nums truncate">
                    {normalizePhoneNumber(smsPhone)}
                  </p>
                </div>
              </div>

              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-[#8C96A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                  placeholder={t.smsCodePlaceholder}
                  maxLength={6}
                  className="w-full h-10.5 pl-10 pr-3.5 rounded-xl bg-[#0E1117] border border-[#2B3444] text-sm font-bold tracking-[0.28em] text-[#F7F5F0] placeholder:tracking-normal placeholder:font-normal placeholder:text-xs placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60 tabular-nums"
                />
              </div>

              <div className="relative">
                <UserIcon className="w-3.5 h-3.5 text-[#8C96A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={smsName}
                  onChange={(e) => setSmsName(e.target.value)}
                  placeholder={`${t.fullNamePlaceholder} (${t.notesOptional.replace(/.*?\((.*)\)/, '$1')})`}
                  maxLength={80}
                  className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[#0E1117] border border-[#2B3444] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
                />
              </div>

              {error && (
                <p className="text-[11px] text-[#ECC98A] bg-[#D4A359]/12 border border-[#D4A359]/30 rounded-xl px-3 py-2 leading-snug">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="cta-gold-btn w-full h-10.5 rounded-full text-xs font-bold active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading ? t.verifyingSmsBtn : t.verifySmsBtn}
              </button>

              <div className="flex items-center justify-between text-[11px] pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmationResult(null);
                    setOtpCode('');
                    setError('');
                  }}
                  className="text-[#9AA6B8] hover:text-[#F7F5F0] transition-colors"
                >
                  {t.changeNumberBtn}
                </button>
                <button
                  type="button"
                  disabled={loading || resendCooldown > 0}
                  onClick={() => void handleSendSms()}
                  className="inline-flex items-center gap-1 text-[#ECC98A] disabled:text-[#5B6576] transition-colors tabular-nums"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>
                    {resendCooldown > 0
                      ? `${t.resendSmsBtn} (${resendCooldown}s)`
                      : t.resendSmsBtn}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <form onSubmit={handleEmailSubmit} className="space-y-2.5">
          {mode === 'register' && (
            <div className="space-y-2">
              <div className="relative">
                <UserIcon className="w-3.5 h-3.5 text-[#8C96A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  maxLength={80}
                  className="w-full h-10.5 pl-10 pr-3.5 rounded-xl bg-[#0E1117] border border-[#2B3444] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
                />
              </div>
              <p className="text-[10px] text-[#8E98A8] leading-snug px-0.5">
                {t.phoneSmsOnlyHint}
              </p>
            </div>
          )}

          <div className="relative">
            <Mail className="w-3.5 h-3.5 text-[#8C96A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              maxLength={160}
              className="w-full h-10.5 pl-10 pr-3.5 rounded-xl bg-[#0E1117] border border-[#2B3444] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
            />
          </div>

          <div className="relative">
            <Lock className="w-3.5 h-3.5 text-[#8C96A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.passwordPlaceholder}
              minLength={6}
              className="w-full h-10.5 pl-10 pr-3.5 rounded-xl bg-[#0E1117] border border-[#2B3444] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
            />
          </div>

          {error && (
            <p className="text-[11px] text-[#ECC98A] bg-[#D4A359]/12 border border-[#D4A359]/30 rounded-xl px-3 py-2 leading-snug">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="cta-gold-btn w-full h-10.5 rounded-full text-xs font-bold active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? t.waitBtn : mode === 'login' ? t.tabLogin : t.completeRegBtn}
          </button>
        </form>
      )}

      <div className="flex items-center gap-3">
        <span className="h-[1px] flex-1 bg-[#252D3B]" />
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D8798]">{t.orDivider}</span>
        <span className="h-[1px] flex-1 bg-[#252D3B]" />
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleSignIn}
        className="w-full h-10 rounded-full border border-[#2B3444] bg-[#161C26] hover:border-[#E2B466]/55 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 text-xs font-semibold text-[#F7F5F0] disabled:opacity-50"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2.1 3v2.5h3.4c2-1.8 3-4.5 3-7.3Z"
          />
          <path
            fill="#34A853"
            d="M12 22c2.7 0 5-.9 6.6-2.4l-3.4-2.5c-.9.6-2 .9-3.2.9-2.5 0-4.6-1.7-5.4-4H3.1v2.6C4.8 19.8 8.1 22 12 22Z"
          />
          <path
            fill="#FBBC05"
            d="M6.6 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1C2.4 8.8 2 10.3 2 12s.4 3.2 1.1 4.6L6.6 14Z"
          />
          <path
            fill="#EA4335"
            d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.8 4.2 3.1 7.4L6.6 10c.8-2.3 2.9-4 5.4-4Z"
          />
        </svg>
        <span>{t.continueGoogle}</span>
      </button>

      {/* Invisible reCAPTCHA mount node */}
      <div ref={recaptchaDivRef} />
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="w-full max-w-[390px]">{content}</div>
      </div>
    );
  }

  return content;
}
