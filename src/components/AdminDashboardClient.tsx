"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Clock,
  FileSpreadsheet,
  Loader2,
  LogOut,
  RefreshCw,
  Users,
} from "lucide-react";
import { SURVEY_TITLE } from "@/lib/survey-schema";
import type { SurveySummaryStats } from "@/lib/blob-storage";

interface AdminDashboardClientProps {
  initialStats: SurveySummaryStats | null;
  initialError: string | null;
  adminUsername: string;
}

function formatIST(iso: string | null): string {
  if (!iso) return "No submissions yet";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date)} IST`;
}

export default function AdminDashboardClient({
  initialStats,
  initialError,
  adminUsername,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [stats, setStats] = useState<SurveySummaryStats | null>(initialStats);
  const [error, setError] = useState<string | null>(initialError);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/summary", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = (await res.json().catch(() => null)) as
        | (SurveySummaryStats & { error?: string })
        | null;
      if (!res.ok || !data || typeof data.totalResponses !== "number") {
        setError(data?.error ?? "Unable to refresh response statistics.");
        return;
      }
      setStats({
        totalResponses: data.totalResponses,
        firstSubmissionAt: data.firstSubmissionAt,
        latestSubmissionAt: data.latestSubmissionAt,
      });
    } catch {
      setError("Network error while refreshing response statistics.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDownloadExcel = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/export", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(errData?.error ?? "Failed to generate Excel export.");
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get("content-disposition") ?? "";
      const filenameMatch = disposition.match(/filename="([^"]+)"/);
      const filename =
        filenameMatch?.[1] ?? "Survey_Responses.xlsx";

      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Network error while downloading the Excel workbook.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <header className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Private Administrator Dashboard
          </p>
          <h1 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
            {SURVEY_TITLE}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Signed in as <span className="font-medium">{adminUsername}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <Users className="h-4 w-4 text-emerald-700" />
            Total Submissions
          </div>
          <div className="mt-3 text-3xl font-bold text-gray-900">
            {stats ? stats.totalResponses : "—"}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <Calendar className="h-4 w-4 text-emerald-700" />
            First Submission Date
          </div>
          <div className="mt-3 text-sm font-semibold text-gray-900">
            {stats ? formatIST(stats.firstSubmissionAt) : "—"}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <Clock className="h-4 w-4 text-emerald-700" />
            Latest Submission Date
          </div>
          <div className="mt-3 text-sm font-semibold text-gray-900">
            {stats ? formatIST(stats.latestSubmissionAt) : "—"}
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="text-lg font-bold text-gray-900">
          Export Collected Responses
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Generates a fresh consolidated Excel workbook (<code>.xlsx</code>) from
          all individual records currently stored in private Vercel Blob storage.
        </p>

        <div className="mt-5">
          <button
            type="button"
            onClick={handleDownloadExcel}
            disabled={isDownloading}
            className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDownloading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Generating Excel Workbook...
              </>
            ) : (
              <>
                <FileSpreadsheet className="h-5 w-5" />
                Download Excel
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
