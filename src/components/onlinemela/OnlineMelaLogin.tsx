import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { onlineMelaApi } from './api';
import type { OnlineMelaUser } from './types';

interface OnlineMelaLoginProps {
  needsOwnerSetup: boolean;
  ownerUsername: string;
  onAuthenticated: (token: string, user: OnlineMelaUser) => void;
  onBackToWebsiteAdmin: () => void;
}

export function OnlineMelaLogin({
  needsOwnerSetup,
  ownerUsername,
  onAuthenticated,
  onBackToWebsiteAdmin,
}: OnlineMelaLoginProps) {
  const [username, setUsername] = useState(needsOwnerSetup ? ownerUsername : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (needsOwnerSetup) {
      if (password.length < 6) {
        setErrorMsg('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('পাসওয়ার্ড দুটি মিলছে না।');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = needsOwnerSetup
        ? await onlineMelaApi.claimOwner(username.trim(), password)
        : await onlineMelaApi.login(username.trim(), password);
      onAuthenticated(res.token, res.user);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : 'লগইন সম্পন্ন করতে সমস্যা হয়েছে।'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{ fontFamily: '"Hind Siliguri", var(--font-sans)' }}
      className="min-h-screen w-full flex flex-col justify-between p-4 sm:p-6 bg-gradient-to-br from-[#4F46E5] via-[#4338CA] to-[#3B82F6] text-slate-900"
    >
      <div className="flex items-center justify-between max-w-6xl w-full mx-auto">
        <button
          type="button"
          onClick={onBackToWebsiteAdmin}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded-lg backdrop-blur-sm transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          ওয়েবসাইট অ্যাডমিনে ফিরুন
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center py-6">
        <div className="w-full max-w-[400px] bg-white rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.28)] px-7 py-8 sm:px-8 sm:py-9 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-44 h-28 mx-auto rounded-2xl bg-[#050608] border border-amber-400/45 shadow-[0_12px_30px_rgba(15,23,42,0.22)] overflow-hidden p-1.5 flex items-center justify-center">
              <img
                src="/assets/aistudio/image_610f3d0d_5a3ef1fe.jpg"
                alt="Online Mela & Mobile Exchange Logo"
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Online Mela
              </h1>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-700 mt-0.5">
                Mobile Exchange &amp; Shop Management
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {needsOwnerSetup
                  ? 'প্রথমবার ওনারশিপ অ্যাকাউন্ট সেটআপ করুন'
                  : 'আপনার অ্যাকাউন্টে লগইন করুন'}
              </p>
            </div>
          </div>

          {needsOwnerSetup && (
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex items-start gap-2 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span>
                ওনারশিপ আইডি <strong className="font-mono">{ownerUsername}</strong> এর জন্য
                পাসওয়ার্ড সেট করুন। সেটআপ সম্পন্ন হলে প্যানেল সরাসরি ওপেন হবে।
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="om-login-username"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                {needsOwnerSetup ? 'ওনারশিপ ইউজার আইডি' : 'ইউজারনেম বা ইমেইল'}
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="om-login-username"
                  type="text"
                  required
                  readOnly={needsOwnerSetup}
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ইউজারনেম লিখুন"
                  className={`w-full min-h-[42px] pl-10 pr-3.5 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                    needsOwnerSetup ? 'bg-slate-50 font-mono' : 'bg-white'
                  }`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="om-login-password"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="om-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={needsOwnerSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[42px] pl-10 pr-10 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {needsOwnerSetup && (
              <div>
                <label
                  htmlFor="om-login-confirm-password"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  পাসওয়ার্ড নিশ্চিত করুন
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="om-login-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="পুনরায় পাসওয়ার্ড লিখুন"
                    className="w-full min-h-[42px] pl-10 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#2563EB] hover:from-[#4338CA] hover:to-[#1D4ED8] disabled:opacity-60 rounded-lg shadow-md shadow-indigo-500/25 transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {submitting
                ? 'অপেক্ষা করুন...'
                : needsOwnerSetup
                  ? 'সেটআপ ও লগইন করুন'
                  : 'লগইন করুন'}
            </button>
          </form>

          <p className="text-center text-[11px] text-slate-400 pt-1">
            © 2026 Online Mela ম্যানেজমেন্ট
          </p>
        </div>
      </div>

      <div className="h-4" />
    </div>
  );
}
