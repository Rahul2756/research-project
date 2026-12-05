"use client";

import React from "react";
import { Sparkles, Sprout, CheckCircle2 } from "lucide-react";
import type { SurveyProgressResult } from "@/lib/progress";

interface SurveyProgressBarProps {
  progress: SurveyProgressResult;
  showFiftyMilestone?: boolean;
}

export default function SurveyProgressBar({
  progress,
  showFiftyMilestone = false,
}: SurveyProgressBarProps) {
  const isComplete = progress.percentage === 100;

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div
        className={`relative overflow-hidden rounded-2xl bg-[#245C38] px-4 py-3.5 text-white shadow-[0_12px_30px_-10px_rgba(36,92,56,0.45)] ring-1 ring-white/15 transition-all duration-300 sm:rounded-3xl sm:px-6 sm:py-4 ${
          isComplete ? "ring-2 ring-[#76C94B]/80" : ""
        }`}
        role="region"
        aria-label="Survey progress"
      >
        {/* Subtle 50% one-time celebration shimmer */}
        {showFiftyMilestone && !isComplete && (
          <div
            aria-hidden="true"
            className="animate-milestone-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F7E7A8]/25 to-transparent"
          />
        )}

        {/* Top row: Label + X of 12 + Percentage badge */}
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/12 text-[#76C94B]">
              {isComplete ? (
                <CheckCircle2 className="h-4 w-4 animate-check-pop text-[#76C94B]" />
              ) : (
                <Sprout className="h-4 w-4 text-[#76C94B]" />
              )}
            </span>
            <span className="text-sm font-bold tracking-wide text-white sm:text-base">
              Your Progress
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {showFiftyMilestone && !isComplete && (
              <span className="animate-sparkle-burst hidden items-center gap-1 rounded-full bg-[#F7E7A8] px-2.5 py-0.5 text-xs font-bold text-[#245C38] sm:inline-flex">
                <Sparkles className="h-3 w-3" />
                Halfway milestone!
              </span>
            )}
            <span className="text-sm font-bold tabular-nums text-white/95 sm:text-base">
              {progress.completedCount} of {progress.totalQuestions}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums transition-transform duration-300 sm:text-sm ${
                isComplete
                  ? "scale-105 bg-[#76C94B] text-[#1A3F27]"
                  : "bg-[#E5F0DF] text-[#245C38]"
              }`}
            >
              {progress.percentage}%
            </span>
          </div>
        </div>

        {/* Animated progress track */}
        <div
          className="relative mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#FFF9EF]/90 p-0.5 shadow-inner"
          role="progressbar"
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Survey completion percentage"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-500 ease-out ${
              isComplete
                ? "bg-gradient-to-r from-[#76C94B] via-[#8FE063] to-[#76C94B]"
                : "bg-gradient-to-r from-[#5EB839] to-[#76C94B]"
            }`}
            style={{ width: `${progress.percentage}%` }}
          />
        </div>

        {/* Encouraging message */}
        <div className="relative mt-2 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#E5F0DF] sm:text-sm">
            {(showFiftyMilestone || isComplete) && (
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F7E7A8]" />
            )}
            <span>{progress.message}</span>
          </p>
          {isComplete && (
            <span className="animate-check-pop rounded-full bg-[#F7E7A8]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#F7E7A8]">
              Ready!
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
