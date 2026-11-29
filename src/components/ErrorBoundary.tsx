"use client";

import React from "react";
import type { Locale } from "@/lib/i18n";

interface Props {
  locale: Locale;
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    try {
      const payload = {
        platform: "web",
        locale: this.props.locale,
        path: typeof window !== "undefined" ? window.location.pathname : "/",
        message: String(error?.message || "Unknown render error").slice(0, 300),
        stack: String(info?.componentStack || error?.stack || "").slice(0, 600),
      };
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          "https://api.finvalio.com/v1/telemetry/error",
          new Blob([JSON.stringify(payload)], { type: "application/json" })
        );
      } else if (typeof fetch === "function") {
        fetch("https://api.finvalio.com/v1/telemetry/error", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Never throw inside error boundary
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isTr = this.props.locale === "tr";
    return (
      <div className="mx-auto my-12 max-w-xl rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-center dark:border-amber-900 dark:bg-amber-950/30">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          {isTr ? "Beklenmeyen bir görüntüleme hatası oluştu" : "Something went wrong displaying this tool"}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {isTr
            ? "Verileriniz cihazınızda güvende. Sayfayı yenileyerek kaldığınız yerden devam edebilirsiniz."
            : "Your inputs stay safely on your device. Reload the page to continue right where you left off."}
        </p>
        <button
          type="button"
          onClick={() => {
            this.setState({ hasError: false });
            if (typeof window !== "undefined") window.location.reload();
          }}
          className="mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
        >
          {isTr ? "Sayfayı Yenile" : "Reload Page"}
        </button>
      </div>
    );
  }
}
