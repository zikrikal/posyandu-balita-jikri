"use client";

import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import {
  ApiError,
  loginPlaceholder,
  type LoginPlaceholderData,
} from "@/services/api";

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Username atau email wajib diisi."),
  password: z.string().min(1, "Password wajib diisi."),
});

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [result, setResult] = useState<{
    message: string;
    data?: LoginPlaceholderData;
  } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setResult(null);

    const parsed = loginSchema.safeParse({ identifier, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        identifier: flat.identifier?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginPlaceholder(parsed.data);
      setResult({ message: res.message, data: res.data });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Terjadi kesalahan saat menghubungi server API.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-maroon-700 hover:text-maroon-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Ringkasan
        </Link>

        <div className="rounded-2xl border border-border-default bg-surface-card p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-maroon-800 text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text-primary">
                Masuk Posyandu Balita
              </h1>
              <p className="text-xs text-text-secondary">
                Validasi login placeholder (Fase 1)
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="identifier"
                className="mb-1.5 block text-[13px] font-medium text-text-primary"
              >
                Username / Email
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="contoh: admin"
                className="w-full rounded-lg border border-border-default bg-white px-3.5 py-2.5 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-maroon-800 focus:ring-2 focus:ring-maroon-200"
              />
              {fieldErrors.identifier && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {fieldErrors.identifier}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[13px] font-medium text-text-primary"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full rounded-lg border border-border-default bg-white px-3.5 py-2.5 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-maroon-800 focus:ring-2 focus:ring-maroon-200"
              />
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-maroon-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-maroon-700 active:bg-maroon-900 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? "Memvalidasi..." : "Uji Login ke API"}
            </button>
          </form>

          {errorMessage && (
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <p className="text-xs text-[#991B1B]">{errorMessage}</p>
            </div>
          )}

          {result && (
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              <div className="space-y-1 text-xs text-[#166534]">
                <p className="font-semibold">{result.message}</p>
                {result.data?.note && <p>{result.data.note}</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
