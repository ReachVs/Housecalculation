import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Languages,
} from 'lucide-react';
import { Language } from '../types/ledger';
import { TRANSLATIONS } from '../utils/i18n';
import {
  FirebaseWebConfig,
  signInStaffWithEmailPassword,
} from '../services/firebaseSync';

interface LoginScreenProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  firebaseConfig: FirebaseWebConfig | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  language,
  onLanguageChange,
  firebaseConfig,
}) => {
  const t = TRANSLATIONS[language];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseConfig) {
      setErrorMessage(t.loginConfigMissing);
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage(t.loginInvalidCredentials);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await signInStaffWithEmailPassword(firebaseConfig, trimmedEmail, password);
      setPassword('');
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';

      if (code === 'auth/too-many-requests') {
        setErrorMessage(t.loginTooManyAttempts);
      } else if (code === 'auth/network-request-failed') {
        setErrorMessage(t.loginNetworkError);
      } else {
        // Always return generic invalid-credentials message (prevents email enumeration)
        setErrorMessage(t.loginInvalidCredentials);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      lang={language}
      className="min-h-dvh w-full bg-[#f5f5f9] flex flex-col items-center justify-center p-4"
    >
      {/* Top Language Switcher */}
      <div className="mb-4">
        <div
          className="inline-flex items-center bg-white border border-[#dcdaf0] rounded-full p-0.5 shadow-2xs"
          role="group"
          aria-label="Language Selector"
        >
          <Languages className="w-3.5 h-3.5 text-[#564ec2] ml-2.5 mr-1" />
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            aria-pressed={language === 'en'}
            className={`apple-press px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
              language === 'en' ? 'bg-[#252340] text-white' : 'text-slate-700'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('km')}
            aria-pressed={language === 'km'}
            className={`apple-press px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
              language === 'km' ? 'bg-[#252340] text-white' : 'text-slate-700'
            }`}
          >
            ខ្មែរ
          </button>
        </div>
      </div>

      {/* Login Card */}
      <div className="animate-apple-materialize w-full max-w-sm bg-white rounded-3xl border border-[#dcdaf0] shadow-xl overflow-hidden">
        <div className="bloom-lavender-card px-6 py-6 border-b border-[#d0d2ef] text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#252340] text-white flex items-center justify-center shadow-md">
            <ShieldCheck className="w-6 h-6 text-[#d8daf9]" />
          </div>
          <h1 className="mt-3 text-lg font-bold text-[#1c1a30]">{t.loginTitle}</h1>
          <p className="mt-1 text-xs text-[#2e2959]/85 leading-relaxed">
            {t.loginSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="staff-email"
              className="block text-xs font-bold text-[#1c1a30] mb-1.5"
            >
              {t.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="staff-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                disabled={submitting}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-[#1c1a30] bg-[#fafafe] border border-[#d5d3e8] rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="staff-password"
              className="block text-xs font-bold text-[#1c1a30] mb-1.5"
            >
              {t.passwordLabel}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="staff-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                disabled={submitting}
                className="w-full pl-10 pr-10 py-2.5 text-sm text-[#1c1a30] bg-[#fafafe] border border-[#d5d3e8] rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="apple-press absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-[#1c1a30] rounded-full cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !firebaseConfig}
            className="apple-press w-full py-2.5 px-4 rounded-full bg-[#252340] hover:bg-[#35325a] disabled:opacity-60 text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t.signingInBtn}
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                {t.signInBtn}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
