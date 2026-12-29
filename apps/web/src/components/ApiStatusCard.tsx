"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  RefreshCw,
  Server,
} from "lucide-react";
import { checkHealth, getApiBaseUrl, type HealthData } from "@/services/api";

type StatusState =
  | { state: "loading" }
  | { state: "ok"; data: HealthData; message: string }
  | { state: "error"; message: string };

export function ApiStatusCard() {
  const [status, setStatus] = useState<StatusState>({ state: "loading" });

  const loadHealth = useCallback(async () => {
    setStatus({ state: "loading" });
    try {
      const res = await checkHealth();
      if (res.data) {
        setStatus({ state: "ok", data: res.data, message: res.message });
      } else {
        setStatus({ state: "error", message: "Respons health check kosong." });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Tidak dapat terhubung ke API.";
      setStatus({ state: "error", message });
    }
  }, []);

  useEffect(() => {
    void loadHealth();
  }, [loadHealth]);

  return (
    <section className="rounded-xl border border-border-default bg-surface-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-text-secondary">
            <Server className="h-4 w-4 text-maroon-800" />
            <span className="text-[13px] font-medium">
              Status Koneksi Backend API
            </span>
          </div>
          <p className="font-mono text-xs text-text-muted">{getApiBaseUrl()}/health</p>
        </div>

        <button
          type="button"
          onClick={() => void loadHealth()}
          className="inline-flex items-center gap-2 rounded-lg border border-border-default bg-surface-card px-3 py-2 text-[13px] font-medium text-text-primary transition hover:border-border-strong hover:bg-surface-subtle cursor-pointer"
        >
          <RefreshCw
            className={`h-4 w-4 ${status.state === "loading" ? "animate-spin" : ""}`}
          />
          Cek Ulang
        </button>
      </div>

      <div className="mt-5">
        {status.state === "loading" && (
          <div className="rounded-lg border border-border-default bg-surface-subtle px-4 py-3 text-sm text-text-secondary">
            Memeriksa koneksi ke Flask API dan database MySQL...
          </div>
        )}

        {status.state === "ok" && (
          <div className="flex flex-col gap-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
              <div>
                <p className="text-sm font-semibold text-[#15803D]">
                  API Sehat &amp; Terhubung
                </p>
                <p className="text-xs text-[#166534]">{status.message}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 font-mono text-xs text-text-primary border border-[#BBF7D0]">
                {status.data.service} ({status.data.version})
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 font-mono text-xs text-[#15803D] border border-[#BBF7D0]">
                <Database className="h-3.5 w-3.5" />
                DB: {status.data.database}
              </span>
            </div>
          </div>
        )}

        {status.state === "error" && (
          <div className="flex items-start gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
            <div>
              <p className="text-sm font-semibold text-[#DC2626]">
                Gagal Terhubung ke Backend API
              </p>
              <p className="mt-0.5 text-xs text-[#991B1B]">{status.message}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
