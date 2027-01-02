'use client';

import { useState } from 'react';
import { Check, Eye, EyeOff, X } from 'lucide-react';

export function checkPasswordRules(password: string, confirmPassword: string) {
  const hasMinLength = password.length >= 8;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const matches = password.length > 0 && password === confirmPassword;

  const isValid =
    hasMinLength && hasLower && hasUpper && hasNumber && hasSymbol && matches;

  const passedCount = [
    hasMinLength,
    hasLower,
    hasUpper,
    hasNumber,
    hasSymbol,
  ].filter(Boolean).length;

  return {
    hasMinLength,
    hasLower,
    hasUpper,
    hasNumber,
    hasSymbol,
    matches,
    passedCount,
    isValid,
  };
}

type Props = {
  password: string;
  confirmPassword: string;
  onPasswordChange: (val: string) => void;
  onConfirmPasswordChange: (val: string) => void;
};

export function PasswordStrengthFields({
  password,
  confirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
}: Props) {
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const rules = checkPasswordRules(password, confirmPassword);
  const strengthPct = (rules.passedCount / 5) * 100;

  const strengthLabel =
    rules.passedCount <= 2
      ? 'Lemah'
      : rules.passedCount <= 4
        ? 'Sedang'
        : 'Kuat';

  const barColor =
    rules.passedCount <= 2
      ? 'bg-rose-500'
      : rules.passedCount <= 4
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  const items = [
    { ok: rules.hasMinLength, label: 'Minimal 8 karakter' },
    { ok: rules.hasLower, label: 'Huruf kecil (a–z)' },
    { ok: rules.hasUpper, label: 'Huruf besar (A–Z)' },
    { ok: rules.hasNumber, label: 'Angka (0–9)' },
    { ok: rules.hasSymbol, label: 'Simbol / karakter khusus (cth: !@#$%^&*)' },
    { ok: rules.matches, label: 'Ulangi kata sandi sama persis' },
  ];

  return (
    <div className="space-y-3">
      {/* Input Kata Sandi */}
      <div className="relative">
        <input
          type={showPass ? 'text' : 'password'}
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          placeholder="Kata Sandi"
          required
          autoComplete="new-password"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-11 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
        />
        <button
          type="button"
          onClick={() => setShowPass((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          aria-label="Tampilkan atau sembunyikan kata sandi"
        >
          {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {/* Input Ulangi Kata Sandi */}
      <div className="relative">
        <input
          type={showConfirm ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => onConfirmPasswordChange(e.target.value)}
          placeholder="Ulangi Kata Sandi"
          required
          autoComplete="new-password"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-11 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
        />
        <button
          type="button"
          onClick={() => setShowConfirm((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          aria-label="Tampilkan atau sembunyikan konfirmasi kata sandi"
        >
          {showConfirm ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Indikator Kekuatan & Checklist */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold text-slate-700">
            Kekuatan kata sandi:
          </span>
          <span
            className={`font-bold ${
              rules.passedCount <= 2
                ? 'text-rose-600'
                : rules.passedCount <= 4
                  ? 'text-amber-600'
                  : 'text-emerald-600'
            }`}
          >
            {password ? strengthLabel : '-'}
          </span>
        </div>

        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full transition-all duration-300 ${barColor}`}
            style={{ width: `${strengthPct}%` }}
          />
        </div>

        <ul className="space-y-1.5">
          {items.map((item) => (
            <li
              key={item.label}
              className={`flex items-center gap-2 ${
                item.ok ? 'text-emerald-700 font-medium' : 'text-slate-500'
              }`}
            >
              {item.ok ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              ) : (
                <X className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              )}
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
