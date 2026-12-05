"use client";

import React from "react";
import { Clock, GraduationCap, Lock, Utensils } from "lucide-react";

export default function SurveyHero() {
  return (
    <header className="relative overflow-hidden rounded-[28px] border border-[#245C38]/10 bg-gradient-to-br from-[#FFF9EF] via-[#FFFDF8] to-[#F5EBDD]/80 px-5 py-6 shadow-[0_14px_40px_-22px_rgba(36,92,56,0.22)] sm:px-9 sm:py-8">
      {/* Subtle decorative leaf & soft gradient blobs (non-interactive) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -left-14 h-44 w-44 rounded-full bg-[#E5F0DF]/70 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-12 h-48 w-48 rounded-full bg-[#F7E7A8]/45 blur-2xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 80 80"
        className="pointer-events-none absolute top-4 right-5 hidden h-12 w-12 text-[#76C94B]/30 sm:block"
        fill="currentColor"
      >
        <path d="M62 14C38 14 20 30 18 56c24-2 42-20 44-42zm-34 34c7-11 17-19 28-23-5 11-15 19-28 23z" />
      </svg>

      <div className="relative grid items-center gap-6 md:grid-cols-[1.25fr_0.9fr] md:gap-8">
        {/* Left copy block */}
        <div className="min-w-0">
          {/* Handwritten label */}
          <div className="inline-flex items-center gap-1.5">
            <span className="font-handwritten text-2xl font-bold tracking-wide text-[#292B27] sm:text-[26px]">
              Consumer Survey
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 text-[#E5B84B]"
              fill="none"
            >
              <path
                d="M4 14L8 7M11 16L17 11M13 20L20 19"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Main Heading */}
          <h1 className="mt-1.5 text-[28px] font-extrabold leading-[1.15] tracking-tight text-[#292B27] sm:text-[36px] lg:text-[40px]">
            Consumer Demand &amp; Price Sensitivity for{" "}
            <span className="relative inline-block text-[#245C38]">
              Affordable Healthy Meals
              <svg
                aria-hidden="true"
                viewBox="0 0 300 16"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full text-[#F7E7A8]"
              >
                <path
                  d="M3 11 Q150 2 297 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* Subtitle pill */}
          <div className="mt-4 inline-flex max-w-full flex-wrap items-center gap-2 rounded-2xl bg-[#E5F0DF] px-4 py-2 text-sm font-bold text-[#245C38] sm:text-[15px]">
            <span>Help us understand your food choices and preferences!</span>
            <Utensils className="h-4 w-4 shrink-0 text-[#245C38]" />
          </div>

          {/* Purpose statement */}
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#292B27]/80 sm:text-[15px]">
            This survey is conducted for academic research to understand consumer
            preferences, demand, and price sensitivity towards affordable healthy
            meals in Hyderabad.
          </p>
        </div>

        {/* Right visual block */}
        <div className="relative mx-auto flex w-full max-w-[240px] items-center justify-center sm:max-w-[270px] md:max-w-[290px]">
          <div
            aria-hidden="true"
            className="absolute inset-3 rounded-full bg-gradient-to-tr from-[#E5F0DF] via-[#F7E7A8]/50 to-[#FFF9EF] blur-md"
          />
          {/* Subtle hand-drawn accent rays */}
          <svg
            aria-hidden="true"
            viewBox="0 0 60 32"
            className="pointer-events-none absolute -top-2 left-2 h-7 w-14 text-[#292B27]/60"
            fill="none"
          >
            <path
              d="M8 24 C16 14, 24 10, 32 8 M26 24 L31 14 M38 22 L45 16"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <div className="relative aspect-square w-full overflow-hidden rounded-full border-4 border-white bg-[#FFF9EF] shadow-[0_18px_40px_-14px_rgba(36,92,56,0.28)]">
            <img
              src="/images/healthy-meal-bowl.jpg"
              alt="Fresh, affordable healthy meal bowl with grains, greens, vegetables, and protein"
              className="h-full w-full object-cover"
            />
          </div>
          {/* Floating leaf accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 36 36"
            className="animate-gentle-float pointer-events-none absolute -bottom-1 -left-2 h-9 w-9 text-[#76C94B] drop-shadow-xs"
            fill="currentColor"
          >
            <path d="M29 7C17 7 8 15 7 29c13-1 21-10 22-22zm-16 16c3-6 8-10 14-12-3 6-8 10-14 12z" />
          </svg>
        </div>
      </div>

      {/* Three information indicators */}
      <div className="relative mt-6 grid grid-cols-1 gap-2.5 border-t border-[#245C38]/10 pt-4 sm:grid-cols-3 sm:gap-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-[#292B27] ring-1 ring-[#245C38]/10 sm:text-sm">
          <Clock className="h-4 w-4 shrink-0 text-[#245C38]" />
          <span>Takes approximately 5 minutes</span>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-[#292B27] ring-1 ring-[#245C38]/10 sm:text-sm">
          <Lock className="h-4 w-4 shrink-0 text-[#245C38]" />
          <span>Your responses are confidential</span>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-[#292B27] ring-1 ring-[#245C38]/10 sm:text-sm">
          <GraduationCap className="h-4 w-4 shrink-0 text-[#245C38]" />
          <span>For academic research only</span>
        </div>
      </div>
    </header>
  );
}
