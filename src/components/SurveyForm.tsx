"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  IndianRupee,
  Loader2,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Utensils,
  Wallet,
} from "lucide-react";
import CityLandmarkIcon from "@/components/CityLandmarkIcon";
import SurveyHero from "@/components/SurveyHero";
import SurveyProgressBar from "@/components/SurveyProgressBar";
import { calculateSurveyProgress } from "@/lib/progress";
import {
  NAME_FIELD,
  PRIVACY_NOTICE,
  Q1_CITY,
  Q2_AGE_GROUP,
  Q3_OCCUPATION,
  Q4_ORDER_FREQUENCY,
  Q5_REGULAR_FOOD_REASON,
  Q6_HEALTHY_FREQUENCY,
  Q7_MEAL_SPEND,
  Q8_ENCOURAGING_FACTORS,
  Q9_DISCOURAGING_FACTORS,
  Q10_MAX_WILLINGNESS_TO_PAY,
  Q11_MONTHLY_SPEND,
  Q12_PREFERRED_MODEL,
  type Q9FactorKey,
  type SurveyOption,
} from "@/lib/survey-schema";
import {
  validateSurveySubmission,
  type FieldErrorKey,
  type ValidationErrors,
} from "@/lib/validation";

interface FormState {
  name: string;
  q1: string;
  q1OtherCity: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  q6: string;
  q7: string;
  q8: string[];
  q9: Record<Q9FactorKey, number | null>;
  q10: string;
  q10OtherAmount: string;
  q11: string;
  q12: string;
  website: string;
}

const INITIAL_FORM_STATE: FormState = {
  name: "",
  q1: "",
  q1OtherCity: "",
  q2: "",
  q3: "",
  q4: "",
  q5: "",
  q6: "",
  q7: "",
  q8: [],
  q9: {
    highPrices: null,
    poorExpectedTaste: null,
    smallPortions: null,
    limitedMenu: null,
    slowDelivery: null,
    qualityFreshness: null,
  },
  q10: "",
  q10OtherAmount: "",
  q11: "",
  q12: "",
  website: "",
};

interface SubmissionConfirmation {
  submissionId: string;
  submittedAt: string;
}

const QUESTION_META: Record<
  number,
  { section: string; key: FieldErrorKey }
> = {
  1: { section: Q1_CITY.section, key: "q1" },
  2: { section: Q2_AGE_GROUP.section, key: "q2" },
  3: { section: Q3_OCCUPATION.section, key: "q3" },
  4: { section: Q4_ORDER_FREQUENCY.section, key: "q4" },
  5: { section: Q5_REGULAR_FOOD_REASON.section, key: "q5" },
  6: { section: Q6_HEALTHY_FREQUENCY.section, key: "q6" },
  7: { section: Q7_MEAL_SPEND.section, key: "q7" },
  8: { section: Q8_ENCOURAGING_FACTORS.section, key: "q8" },
  9: { section: Q9_DISCOURAGING_FACTORS.section, key: "q9" },
  10: { section: Q10_MAX_WILLINGNESS_TO_PAY.section, key: "q10" },
  11: { section: Q11_MONTHLY_SPEND.section, key: "q11" },
  12: { section: Q12_PREFERRED_MODEL.section, key: "q12" },
};

function getSectionIcon(section: string) {
  if (section.startsWith("Section A")) {
    return <UserCheck className="h-4 w-4 shrink-0" />;
  }
  if (section.startsWith("Section B")) {
    return <Utensils className="h-4 w-4 shrink-0" />;
  }
  if (section.startsWith("Section C")) {
    return <SlidersHorizontal className="h-4 w-4 shrink-0" />;
  }
  if (section.startsWith("Section D")) {
    return <IndianRupee className="h-4 w-4 shrink-0" />;
  }
  return <Wallet className="h-4 w-4 shrink-0" />;
}

function formatISTDisplay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(date)} IST`;
}

function getStepErrorKeys(step: number): FieldErrorKey[] {
  if (step === 0) return ["name"];
  if (step === 1) return ["q1", "q1OtherCity"];
  if (step === 10) return ["q10", "q10OtherAmount"];
  const meta = QUESTION_META[step];
  return meta ? [meta.key] : [];
}

function findFirstInvalidStep(errors: ValidationErrors): number {
  for (let step = 1; step <= 12; step++) {
    const keys = getStepErrorKeys(step);
    if (keys.some((k) => Boolean(errors[k]))) {
      return step;
    }
  }
  if (errors.name) return 0;
  return 1;
}

interface SelectableOptionGridProps {
  name: FieldErrorKey;
  options: readonly SurveyOption[];
  value: string;
  onChange: (code: string) => void;
  onReselect?: (code: string) => void;
  columns?: 1 | 2;
}

function SelectableOptionGrid({
  name,
  options,
  value,
  onChange,
  onReselect,
  columns = 2,
}: SelectableOptionGridProps) {
  const gridClass =
    columns === 2
      ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
      : "grid grid-cols-1 gap-3";

  return (
    <div className={gridClass} role="radiogroup" aria-labelledby={`legend-${name}`}>
      {options.map((opt) => {
        const selected = value === opt.code;
        return (
          <label
            key={opt.code}
            className={`group relative flex min-h-[54px] cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition-all duration-200 ${
              selected
                ? "border-2 border-[#245C38] bg-[#E5F0DF]/60 shadow-[0_6px_18px_-10px_rgba(36,92,56,0.45)]"
                : "border-[#292B27]/12 bg-[#FFFDF9] hover:border-[#76C94B] hover:bg-[#E5F0DF]/30"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.code}
              checked={selected}
              onChange={() => onChange(opt.code)}
              onClick={() => {
                if (selected) {
                  onReselect?.(opt.code);
                }
              }}
              className="sr-only"
            />
            <div className="flex min-w-0 items-start gap-3">
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  selected
                    ? "bg-[#245C38] text-white"
                    : "bg-[#F5EBDD] text-[#292B27]/80 group-hover:bg-[#E5F0DF] group-hover:text-[#245C38]"
                }`}
              >
                {opt.code}
              </span>
              <span
                className={`text-[15px] leading-snug sm:text-base ${
                  selected
                    ? "font-bold text-[#245C38]"
                    : "font-medium text-[#292B27]"
                }`}
              >
                {opt.label}
              </span>
            </div>

            <span
              aria-hidden="true"
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
                selected
                  ? "animate-check-pop border-[#245C38] bg-[#245C38] text-white"
                  : "border-[#292B27]/20 bg-white group-hover:border-[#76C94B]"
              }`}
            >
              {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export default function SurveyForm() {
  const [step, setStep] = useState<number>(0);
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] =
    useState<SubmissionConfirmation | null>(null);
  const [showFiftyMilestone, setShowFiftyMilestone] = useState(false);

  const submitLockRef = useRef(false);
  const hasCelebrated50Ref = useRef(false);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  const clearAutoAdvance = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  const progress = useMemo(() => calculateSurveyProgress(form), [form]);

  useEffect(() => {
    if (
      progress.percentage >= 50 &&
      progress.percentage < 100 &&
      !hasCelebrated50Ref.current
    ) {
      hasCelebrated50Ref.current = true;
      setShowFiftyMilestone(true);
      const timer = window.setTimeout(() => {
        setShowFiftyMilestone(false);
      }, 2600);
      return () => window.clearTimeout(timer);
    }
  }, [progress.percentage]);

  const scrollToWorkspace = () => {
    if (workspaceRef.current) {
      workspaceRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const clearFieldError = (...keys: FieldErrorKey[]) => {
    setFieldErrors((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const k of keys) {
        if (next[k]) {
          delete next[k];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  };

  const validateCurrentStep = (targetStep: number): boolean => {
    const validation = validateSurveySubmission(form);
    if (validation.ok) {
      return true;
    }

    const stepKeys = getStepErrorKeys(targetStep);
    const stepErrors: ValidationErrors = {};
    for (const key of stepKeys) {
      if (validation.errors[key]) {
        stepErrors[key] = validation.errors[key];
      }
    }

    if (Object.keys(stepErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...stepErrors }));
      return false;
    }
    return true;
  };

  const scheduleAutoAdvance = (fromStep: number, delayMs = 260) => {
    clearAutoAdvance();
    if (fromStep < 1 || fromStep >= 12) return;
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      autoAdvanceTimerRef.current = null;
      setSubmitError(null);
      setStep((prev) => (prev === fromStep ? Math.min(12, prev + 1) : prev));
      window.requestAnimationFrame(scrollToWorkspace);
    }, delayMs);
  };

  const handleStart = () => {
    clearAutoAdvance();
    if (!validateCurrentStep(0)) return;
    setSubmitError(null);
    setStep(1);
    window.requestAnimationFrame(scrollToWorkspace);
  };

  const handlePrevious = () => {
    clearAutoAdvance();
    setSubmitError(null);
    setStep((prev) => Math.max(0, prev - 1));
    window.requestAnimationFrame(scrollToWorkspace);
  };

  const handleNext = () => {
    clearAutoAdvance();
    setSubmitError(null);
    if (!validateCurrentStep(step)) {
      return;
    }
    setStep((prev) => Math.min(12, prev + 1));
    window.requestAnimationFrame(scrollToWorkspace);
  };

  const handleToggleQ8 = (code: string) => {
    clearFieldError("q8");
    setForm((prev) => {
      const exists = prev.q8.includes(code);
      return {
        ...prev,
        q8: exists ? prev.q8.filter((c) => c !== code) : [...prev.q8, code],
      };
    });
  };

  const handleSetQ9 = (factorKey: Q9FactorKey, rating: number) => {
    clearFieldError("q9");
    const wasAllRated = Q9_DISCOURAGING_FACTORS.factors.every((f) => {
      const val = form.q9[f.key];
      return typeof val === "number" && val >= 1 && val <= 5;
    });
    const nextQ9 = {
      ...form.q9,
      [factorKey]: rating,
    };
    const isNowAllRated = Q9_DISCOURAGING_FACTORS.factors.every((f) => {
      const val = nextQ9[f.key];
      return typeof val === "number" && val >= 1 && val <= 5;
    });

    setForm((prev) => ({
      ...prev,
      q9: {
        ...prev.q9,
        [factorKey]: rating,
      },
    }));

    if (!wasAllRated && isNowAllRated) {
      scheduleAutoAdvance(9, 320);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 12) {
      if (step === 0) {
        handleStart();
      } else {
        handleNext();
      }
      return;
    }

    if (submitLockRef.current || isSubmitting) return;
    setSubmitError(null);

    const validation = validateSurveySubmission(form);
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      const firstInvalid = findFirstInvalidStep(validation.errors);
      if (firstInvalid !== step) {
        setStep(firstInvalid);
        setSubmitError(
          `Please complete Question ${firstInvalid} before submitting your answers.`,
        );
      } else {
        setSubmitError("Please complete this required question before submitting.");
      }
      window.requestAnimationFrame(scrollToWorkspace);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});

    try {
      const response = await fetch("/api/survey/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        submissionId?: string;
        submittedAt?: string;
        error?: string;
        fieldErrors?: ValidationErrors;
      } | null;

      if (!response.ok || !data?.ok || !data.submissionId) {
        if (data?.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
          setFieldErrors(data.fieldErrors);
          const firstInvalid = findFirstInvalidStep(data.fieldErrors);
          setStep(firstInvalid);
        }
        setSubmitError(
          data?.error ??
            "Submission failed. Your entered answers have been kept—please try again.",
        );
        return;
      }

      setConfirmation({
        submissionId: data.submissionId,
        submittedAt: data.submittedAt ?? new Date().toISOString(),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        "Network error while submitting your response. Your entered answers are preserved—please check your connection and try again.",
      );
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResetForNewResponse = () => {
    clearAutoAdvance();
    setForm(INITIAL_FORM_STATE);
    setFieldErrors({});
    setSubmitError(null);
    setConfirmation(null);
    setStep(0);
    hasCelebrated50Ref.current = false;
    setShowFiftyMilestone(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Thank You Screen (shown only after backend confirms storage)
  if (confirmation) {
    return (
      <div className="relative min-h-screen overflow-x-clip bg-gradient-to-b from-[#FFF9EF] via-[#F5EBDD]/40 to-[#E5F0DF]/40 px-4 py-10 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#76C94B]/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-2xl">
          <div className="animate-card-enter rounded-[30px] border border-[#245C38]/12 bg-white p-6 text-center shadow-[0_20px_50px_-20px_rgba(36,92,56,0.22)] sm:p-11">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E5F0DF] text-[#245C38] ring-8 ring-[#E5F0DF]/50">
              <CheckCircle2 className="animate-check-pop h-9 w-9 text-[#245C38]" />
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#F7E7A8]/70 px-3.5 py-1 text-xs font-bold text-[#245C38]">
              <Sparkles className="h-3.5 w-3.5" />
              Response Recorded
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#245C38] sm:text-4xl">
              You&apos;re Awesome! Thank You.
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-[#292B27]/85">
              Your response has been successfully recorded. Your contribution
              helps us understand consumer preferences for affordable healthy
              meals.
            </p>

            <div className="mt-7 rounded-2xl border border-[#245C38]/15 bg-[#FFF9EF] p-5 text-left sm:p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-[#245C38]">
                Submission Confirmation
              </div>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="block text-xs font-semibold text-[#292B27]/70">
                    Submission ID
                  </span>
                  <span className="font-mono text-xl font-extrabold text-[#245C38]">
                    {confirmation.submissionId}
                  </span>
                </div>
                <div className="sm:text-right">
                  <span className="block text-xs font-semibold text-[#292B27]/70">
                    Recorded Timestamp
                  </span>
                  <span className="text-sm font-semibold text-[#292B27]">
                    {formatISTDisplay(confirmation.submittedAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-[#245C38]/10 pt-6">
              <button
                type="button"
                onClick={handleResetForNewResponse}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#245C38]/20 bg-[#FFF9EF] px-6 py-3 text-sm font-bold text-[#245C38] transition-all hover:bg-[#E5F0DF] active:scale-[0.98]"
              >
                Submit Another Response
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentMeta = step >= 1 ? QUESTION_META[step] : null;
  const activeStepError =
    step === 1
      ? fieldErrors.q1 ?? fieldErrors.q1OtherCity
      : step === 10
        ? fieldErrors.q10 ?? fieldErrors.q10OtherAmount
        : currentMeta
          ? fieldErrors[currentMeta.key]
          : fieldErrors.name;

  const q9RatedCount = Q9_DISCOURAGING_FACTORS.factors.filter((f) => {
    const v = form.q9[f.key];
    return typeof v === "number" && v >= 1 && v <= 5;
  }).length;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-gradient-to-b from-[#FFF9EF] via-[#F5EBDD]/45 to-[#E5F0DF]/35">
      {/* Ambient decorative shapes (strictly non-interactive) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -right-24 h-80 w-80 rounded-full bg-[#E5F0DF]/55 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#F7E7A8]/35 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl px-3.5 pt-4 pb-14 sm:px-6 sm:pt-8 sm:pb-20">
        {/* Hero Section */}
        <SurveyHero />

        {/* Survey Workspace (Progress Bar + Active Card) */}
        <div
          id="survey-workspace"
          ref={workspaceRef}
          className="mt-5 scroll-mt-3 space-y-5 sm:mt-6 sm:space-y-6"
        >
          <SurveyProgressBar
            progress={progress}
            showFiftyMilestone={showFiftyMilestone}
          />

          <form onSubmit={handleSubmit} noValidate>
            {/* Honeypot anti-spam field */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "-9999px",
                width: "1px",
                height: "1px",
                overflow: "hidden",
              }}
            >
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, website: e.target.value }))
                }
              />
            </div>

            {/* Decorative sticky note on wide desktop margin */}
            <div className="relative">
              <aside
                aria-hidden="true"
                className="pointer-events-none absolute top-14 -right-36 hidden w-32 rotate-3 rounded-lg bg-[#F7E7A8] p-3 text-[#292B27] shadow-md xl:block"
              >
                <div className="mx-auto -mt-5 mb-1.5 h-3 w-8 rounded-xs bg-[#E8C65B]/70" />
                <p className="font-handwritten text-center text-lg leading-tight font-bold">
                  Healthy
                  <br />
                  Tasty
                  <br />
                  Convenient
                  <br />
                  Affordable ♡
                </p>
              </aside>

              {/* Step 0: Welcome & Optional Name Card */}
              {step === 0 && (
                <section
                  key="step-0"
                  aria-label="Survey Introduction and Optional Name"
                  className="animate-card-enter rounded-[28px] border border-[#245C38]/12 bg-white p-5 shadow-[0_18px_45px_-20px_rgba(36,92,56,0.2)] sm:p-8 lg:p-10"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#E5F0DF] px-3.5 py-1.5 text-xs font-bold text-[#245C38] sm:text-sm">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      Before You Begin
                    </span>
                    <span className="rounded-full bg-[#F5EBDD] px-3.5 py-1.5 text-xs font-bold text-[#292B27] sm:text-sm">
                      12 Quick Questions
                    </span>
                  </div>

                  <div className="mt-5 rounded-2xl border border-[#245C38]/10 bg-[#FFF9EF] p-4 text-sm leading-relaxed text-[#292B27]/85 sm:p-5 sm:text-[15px]">
                    {PRIVACY_NOTICE}
                  </div>

                  <div className="mt-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="respondent-name"
                        className="text-lg font-bold text-[#292B27]"
                      >
                        {NAME_FIELD.label}
                      </label>
                      <span className="rounded-full bg-[#E5F0DF] px-2.5 py-0.5 text-xs font-bold text-[#245C38]">
                        Optional
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#292B27]/75">
                      {NAME_FIELD.instruction}
                    </p>
                    <input
                      id="respondent-name"
                      type="text"
                      maxLength={100}
                      autoComplete="name"
                      placeholder="Leave blank to respond anonymously"
                      value={form.name}
                      onChange={(e) => {
                        clearFieldError("name");
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                      }}
                      className="mt-3 w-full rounded-2xl border border-[#292B27]/15 bg-[#FFFDF9] px-4 py-3.5 text-base text-[#292B27] placeholder:text-[#292B27]/45 focus:border-[#245C38] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#76C94B]/40"
                    />
                    {fieldErrors.name && (
                      <p
                        role="alert"
                        className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-red-700"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="mt-8 flex flex-col items-stretch justify-between gap-3 border-t border-[#245C38]/10 pt-6 sm:flex-row sm:items-center">
                    <p className="text-xs font-medium text-[#292B27]/65 sm:text-sm">
                      All 12 questions marked{" "}
                      <span className="font-bold text-red-600">*</span> are
                      required.
                    </p>
                    <button
                      type="button"
                      onClick={handleStart}
                      className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#245C38] px-7 py-3 text-base font-bold text-white shadow-[0_10px_24px_-8px_rgba(36,92,56,0.55)] transition-all hover:bg-[#1C4A2C] active:scale-[0.98]"
                    >
                      <span>Let&apos;s Start</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </section>
              )}

              {/* Steps 1–12: Question Cards */}
              {step >= 1 && step <= 12 && currentMeta && (
                <section
                  key={`step-${step}`}
                  id={`question-q${step}`}
                  aria-label={`Question ${step} of 12`}
                  className={`animate-card-enter rounded-[28px] border bg-white p-5 shadow-[0_18px_45px_-20px_rgba(36,92,56,0.2)] transition-colors sm:p-8 lg:p-10 ${
                    activeStepError
                      ? "border-red-400 ring-2 ring-red-100"
                      : "border-[#245C38]/12"
                  }`}
                >
                  {/* Card Top Pills: Section & Question Counter */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#E5F0DF] px-3.5 py-1.5 text-xs font-bold text-[#245C38] sm:text-sm">
                      {getSectionIcon(currentMeta.section)}
                      <span>{currentMeta.section}</span>
                    </span>
                    <span className="rounded-full bg-[#F5EBDD] px-3.5 py-1.5 text-xs font-bold text-[#292B27] sm:text-sm">
                      Question {step} of 12
                    </span>
                  </div>

                  {/* Q1: City with illustrated landmark cards */}
                  {step === 1 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q1"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q1_CITY.prompt}{" "}
                        <span className="text-red-500" aria-hidden="true">
                          *
                        </span>
                      </legend>

                      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5">
                        {Q1_CITY.options.slice(0, 8).map((opt) => {
                          const selected = form.q1 === opt.code;
                          return (
                            <label
                              key={opt.code}
                              className={`group relative flex min-h-[112px] cursor-pointer flex-col items-center justify-between rounded-2xl border px-3 py-3.5 text-center transition-all duration-200 ${
                                selected
                                  ? "border-2 border-[#245C38] bg-[#E5F0DF]/55 shadow-[0_8px_20px_-10px_rgba(36,92,56,0.45)]"
                                  : "border-[#292B27]/12 bg-[#FFFDF9] hover:border-[#76C94B] hover:bg-[#E5F0DF]/25"
                              }`}
                            >
                              <input
                                type="radio"
                                name="q1"
                                value={opt.code}
                                checked={selected}
                                onChange={() => {
                                  clearFieldError("q1", "q1OtherCity");
                                  setForm((prev) => ({
                                    ...prev,
                                    q1: opt.code,
                                    q1OtherCity: "",
                                  }));
                                  scheduleAutoAdvance(1);
                                }}
                                onClick={() => {
                                  if (selected) {
                                    scheduleAutoAdvance(1);
                                  }
                                }}
                                className="sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full transition-all ${
                                  selected
                                    ? "animate-check-pop bg-[#245C38] text-white"
                                    : "border border-[#292B27]/15 bg-white"
                                }`}
                              >
                                {selected && (
                                  <Check className="h-3 w-3 stroke-[3]" />
                                )}
                              </span>

                              <CityLandmarkIcon
                                code={opt.code}
                                selected={selected}
                              />

                              <div className="mt-2 flex items-center gap-1.5">
                                <span
                                  className={`text-[11px] font-bold ${
                                    selected
                                      ? "text-[#245C38]"
                                      : "text-[#292B27]/55"
                                  }`}
                                >
                                  {opt.code}.
                                </span>
                                <span
                                  className={`text-sm leading-tight ${
                                    selected
                                      ? "font-extrabold text-[#245C38]"
                                      : "font-semibold text-[#292B27]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </div>
                            </label>
                          );
                        })}
                      </div>

                      {/* Option I: Other metropolitan city */}
                      {(() => {
                        const otherOpt = Q1_CITY.options[8];
                        const isOtherSelected = form.q1 === otherOpt.code;
                        return (
                          <div
                            className={`mt-3.5 rounded-2xl border p-3.5 transition-all duration-200 sm:p-4 ${
                              isOtherSelected
                                ? "border-2 border-[#245C38] bg-[#E5F0DF]/50 shadow-xs"
                                : "border-[#292B27]/12 bg-[#FFFDF9] hover:border-[#76C94B]"
                            }`}
                          >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <label className="flex cursor-pointer items-center gap-3">
                                <input
                                  type="radio"
                                  name="q1"
                                  value={otherOpt.code}
                                  checked={isOtherSelected}
                                  onChange={() => {
                                    clearAutoAdvance();
                                    clearFieldError("q1", "q1OtherCity");
                                    setForm((prev) => ({
                                      ...prev,
                                      q1: otherOpt.code,
                                    }));
                                  }}
                                  className="sr-only"
                                />
                                <span
                                  aria-hidden="true"
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
                                    isOtherSelected
                                      ? "animate-check-pop border-[#245C38] bg-[#245C38] text-white"
                                      : "border-[#292B27]/25 bg-white"
                                  }`}
                                >
                                  {isOtherSelected && (
                                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                                  )}
                                </span>
                                <span className="flex items-center gap-2 text-sm font-semibold text-[#292B27] sm:text-base">
                                  <MapPin className="h-4 w-4 shrink-0 text-[#245C38]" />
                                  <span>
                                    <span className="font-bold text-[#245C38]">
                                      {otherOpt.code}.
                                    </span>{" "}
                                    {otherOpt.label}
                                  </span>
                                </span>
                              </label>

                              <div className="sm:w-72">
                                <label
                                  htmlFor="q1-other-city"
                                  className="sr-only"
                                >
                                  Specify your metropolitan city
                                </label>
                                <input
                                  id="q1-other-city"
                                  type="text"
                                  maxLength={80}
                                  placeholder="Please specify your city"
                                  value={form.q1OtherCity}
                                  onFocus={() => {
                                    if (form.q1 !== "I") {
                                      clearFieldError("q1", "q1OtherCity");
                                      setForm((prev) => ({
                                        ...prev,
                                        q1: "I",
                                      }));
                                    }
                                  }}
                                  onChange={(e) => {
                                    clearFieldError("q1", "q1OtherCity");
                                    setForm((prev) => ({
                                      ...prev,
                                      q1: "I",
                                      q1OtherCity: e.target.value,
                                    }));
                                  }}
                                  className="w-full rounded-xl border border-[#292B27]/15 bg-white px-3.5 py-2.5 text-sm text-[#292B27] placeholder:text-[#292B27]/45 focus:border-[#245C38] focus:outline-none focus:ring-2 focus:ring-[#76C94B]/40 sm:text-base"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </fieldset>
                  )}

                  {/* Q2: Age Group */}
                  {step === 2 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q2"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q2_AGE_GROUP.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q2"
                          options={Q2_AGE_GROUP.options}
                          value={form.q2}
                          onChange={(code) => {
                            clearFieldError("q2");
                            setForm((prev) => ({ ...prev, q2: code }));
                            scheduleAutoAdvance(2);
                          }}
                          onReselect={() => scheduleAutoAdvance(2)}
                        />
                      </div>
                    </fieldset>
                  )}

                  {/* Q3: Occupation */}
                  {step === 3 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q3"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q3_OCCUPATION.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q3"
                          options={Q3_OCCUPATION.options}
                          value={form.q3}
                          onChange={(code) => {
                            clearFieldError("q3");
                            setForm((prev) => ({ ...prev, q3: code }));
                            scheduleAutoAdvance(3);
                          }}
                          onReselect={() => scheduleAutoAdvance(3)}
                        />
                      </div>
                    </fieldset>
                  )}

                  {/* Q4: Order Frequency */}
                  {step === 4 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q4"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q4_ORDER_FREQUENCY.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q4"
                          options={Q4_ORDER_FREQUENCY.options}
                          value={form.q4}
                          onChange={(code) => {
                            clearFieldError("q4");
                            setForm((prev) => ({ ...prev, q4: code }));
                            scheduleAutoAdvance(4);
                          }}
                          onReselect={() => scheduleAutoAdvance(4)}
                        />
                      </div>
                    </fieldset>
                  )}

                  {/* Q5: Reason for choosing regular food */}
                  {step === 5 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q5"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q5_REGULAR_FOOD_REASON.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q5"
                          options={Q5_REGULAR_FOOD_REASON.options}
                          value={form.q5}
                          columns={1}
                          onChange={(code) => {
                            clearFieldError("q5");
                            setForm((prev) => ({ ...prev, q5: code }));
                            scheduleAutoAdvance(5);
                          }}
                          onReselect={() => scheduleAutoAdvance(5)}
                        />
                      </div>
                    </fieldset>
                  )}

                  {/* Q6: Healthy food purchase frequency */}
                  {step === 6 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q6"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q6_HEALTHY_FREQUENCY.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q6"
                          options={Q6_HEALTHY_FREQUENCY.options}
                          value={form.q6}
                          onChange={(code) => {
                            clearFieldError("q6");
                            setForm((prev) => ({ ...prev, q6: code }));
                            scheduleAutoAdvance(6);
                          }}
                          onReselect={() => scheduleAutoAdvance(6)}
                        />
                      </div>
                    </fieldset>
                  )}

                  {/* Q7: Meal spend */}
                  {step === 7 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q7"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q7_MEAL_SPEND.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q7"
                          options={Q7_MEAL_SPEND.options}
                          value={form.q7}
                          onChange={(code) => {
                            clearFieldError("q7");
                            setForm((prev) => ({ ...prev, q7: code }));
                            scheduleAutoAdvance(7);
                          }}
                          onReselect={() => scheduleAutoAdvance(7)}
                        />
                      </div>
                    </fieldset>
                  )}

                  {/* Q8: Multi-select encouraging factors */}
                  {step === 8 && (
                    <fieldset className="mt-5">
                      <legend className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]">
                        {Q8_ENCOURAGING_FACTORS.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <div className="mt-2 flex flex-wrap items-center gap-2.5">
                        <p className="text-sm font-medium text-[#292B27]/75">
                          {Q8_ENCOURAGING_FACTORS.instruction}
                        </p>
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold transition-colors ${
                            form.q8.length >= 2
                              ? "bg-[#E5F0DF] text-[#245C38]"
                              : "bg-[#F7E7A8]/80 text-[#292B27]"
                          }`}
                        >
                          Selected: {form.q8.length}
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {Q8_ENCOURAGING_FACTORS.options.map((opt) => {
                          const checked = form.q8.includes(opt.code);
                          return (
                            <label
                              key={opt.code}
                              className={`group flex min-h-[54px] cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition-all duration-200 ${
                                checked
                                  ? "border-2 border-[#245C38] bg-[#E5F0DF]/60 shadow-[0_6px_18px_-10px_rgba(36,92,56,0.45)]"
                                  : "border-[#292B27]/12 bg-[#FFFDF9] hover:border-[#76C94B] hover:bg-[#E5F0DF]/30"
                              }`}
                            >
                              <input
                                type="checkbox"
                                value={opt.code}
                                checked={checked}
                                onChange={() => handleToggleQ8(opt.code)}
                                className="sr-only"
                              />
                              <div className="flex min-w-0 items-start gap-3">
                                <span
                                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                                    checked
                                      ? "bg-[#245C38] text-white"
                                      : "bg-[#F5EBDD] text-[#292B27]/80 group-hover:bg-[#E5F0DF] group-hover:text-[#245C38]"
                                  }`}
                                >
                                  {opt.code}
                                </span>
                                <span
                                  className={`text-[15px] leading-snug sm:text-base ${
                                    checked
                                      ? "font-bold text-[#245C38]"
                                      : "font-medium text-[#292B27]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </div>

                              <span
                                aria-hidden="true"
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-all ${
                                  checked
                                    ? "animate-check-pop border-[#245C38] bg-[#245C38] text-white"
                                    : "border-[#292B27]/20 bg-white group-hover:border-[#76C94B]"
                                }`}
                              >
                                {checked && (
                                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                                )}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  )}

                  {/* Q9: 6-factor 1–5 rating matrix */}
                  {step === 9 && (
                    <div className="mt-5">
                      <h2 className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]">
                        {Q9_DISCOURAGING_FACTORS.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2.5">
                        <p className="text-sm font-medium text-[#292B27]/75">
                          {Q9_DISCOURAGING_FACTORS.instruction}
                        </p>
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                            q9RatedCount === 6
                              ? "bg-[#E5F0DF] text-[#245C38]"
                              : "bg-[#F7E7A8]/80 text-[#292B27]"
                          }`}
                        >
                          {q9RatedCount} of 6 rated
                        </span>
                      </div>

                      {/* Scale Legend */}
                      <div className="mt-4 flex flex-wrap gap-2 rounded-2xl border border-[#245C38]/10 bg-[#FFF9EF] p-3">
                        {Q9_DISCOURAGING_FACTORS.scale.map((s) => (
                          <span
                            key={s.value}
                            className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#292B27] ring-1 ring-[#245C38]/10 sm:text-[13px]"
                          >
                            {s.label}
                          </span>
                        ))}
                      </div>

                      {/* Rating Rows */}
                      <div className="mt-5 space-y-3.5">
                        {Q9_DISCOURAGING_FACTORS.factors.map((factor) => {
                          const selectedVal = form.q9[factor.key];
                          const isRated =
                            typeof selectedVal === "number" &&
                            selectedVal >= 1 &&
                            selectedVal <= 5;
                          return (
                            <div
                              key={factor.key}
                              className={`rounded-2xl border p-4 transition-colors sm:flex sm:items-center sm:justify-between sm:gap-4 ${
                                isRated
                                  ? "border-[#245C38]/30 bg-[#E5F0DF]/35"
                                  : "border-[#292B27]/12 bg-[#FFFDF9]"
                              }`}
                            >
                              <div className="flex items-start gap-2.5 text-[15px] font-bold text-[#292B27] sm:text-base">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5EBDD] text-xs font-extrabold text-[#245C38]">
                                  {factor.code}
                                </span>
                                <span className="leading-snug">
                                  {factor.label}
                                </span>
                              </div>

                              <div
                                role="radiogroup"
                                aria-label={factor.label}
                                className="mt-3 grid grid-cols-5 gap-2 sm:mt-0 sm:shrink-0"
                              >
                                {Q9_DISCOURAGING_FACTORS.scale.map((s) => {
                                  const isSelected = selectedVal === s.value;
                                  return (
                                    <button
                                      key={s.value}
                                      type="button"
                                      role="radio"
                                      aria-checked={isSelected}
                                      aria-label={`${factor.label}: ${s.label}`}
                                      title={s.label}
                                      onClick={() =>
                                        handleSetQ9(factor.key, s.value)
                                      }
                                      className={`flex h-11 w-full items-center justify-center rounded-xl border text-sm font-extrabold transition-all duration-150 sm:w-12 ${
                                        isSelected
                                          ? "scale-[1.03] border-[#245C38] bg-[#245C38] text-white shadow-[0_6px_14px_-6px_rgba(36,92,56,0.6)]"
                                          : "border-[#292B27]/15 bg-white text-[#292B27] hover:border-[#76C94B] hover:bg-[#E5F0DF]/50"
                                      }`}
                                    >
                                      {s.value}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Q10: Max willingness to pay + Other amount */}
                  {step === 10 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q10"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q10_MAX_WILLINGNESS_TO_PAY.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <p className="mt-1.5 text-sm font-medium text-[#292B27]/75">
                        {Q10_MAX_WILLINGNESS_TO_PAY.instruction}
                      </p>

                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q10"
                          options={Q10_MAX_WILLINGNESS_TO_PAY.options.slice(
                            0,
                            8,
                          )}
                          value={form.q10}
                          onChange={(code) => {
                            clearFieldError("q10", "q10OtherAmount");
                            setForm((prev) => ({
                              ...prev,
                              q10: code,
                              q10OtherAmount: "",
                            }));
                            scheduleAutoAdvance(10);
                          }}
                          onReselect={() => scheduleAutoAdvance(10)}
                        />

                        {/* Option I: Other amount */}
                        {(() => {
                          const otherOpt =
                            Q10_MAX_WILLINGNESS_TO_PAY.options[8];
                          const isOtherSelected = form.q10 === otherOpt.code;
                          return (
                            <div
                              className={`mt-3 rounded-2xl border p-3.5 transition-all duration-200 sm:p-4 ${
                                isOtherSelected
                                  ? "border-2 border-[#245C38] bg-[#E5F0DF]/55 shadow-xs"
                                  : "border-[#292B27]/12 bg-[#FFFDF9] hover:border-[#76C94B]"
                              }`}
                            >
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <label className="flex cursor-pointer items-center gap-3">
                                  <input
                                    type="radio"
                                    name="q10"
                                    value={otherOpt.code}
                                    checked={isOtherSelected}
                                    onChange={() => {
                                      clearAutoAdvance();
                                      clearFieldError("q10", "q10OtherAmount");
                                      setForm((prev) => ({
                                        ...prev,
                                        q10: otherOpt.code,
                                      }));
                                    }}
                                    className="sr-only"
                                  />
                                  <span
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                      isOtherSelected
                                        ? "bg-[#245C38] text-white"
                                        : "bg-[#F5EBDD] text-[#292B27]/80"
                                    }`}
                                  >
                                    {otherOpt.code}
                                  </span>
                                  <span
                                    className={`text-[15px] sm:text-base ${
                                      isOtherSelected
                                        ? "font-bold text-[#245C38]"
                                        : "font-medium text-[#292B27]"
                                    }`}
                                  >
                                    {otherOpt.label}
                                  </span>
                                </label>

                                <div className="relative sm:w-56">
                                  <label
                                    htmlFor="q10-other-amount"
                                    className="sr-only"
                                  >
                                    Enter custom amount in rupees
                                  </label>
                                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-bold text-[#245C38]">
                                    ₹
                                  </span>
                                  <input
                                    id="q10-other-amount"
                                    type="number"
                                    inputMode="decimal"
                                    min="1"
                                    max="100000"
                                    step="any"
                                    placeholder="e.g., 225"
                                    value={form.q10OtherAmount}
                                    onFocus={() => {
                                      if (form.q10 !== "I") {
                                        clearFieldError(
                                          "q10",
                                          "q10OtherAmount",
                                        );
                                        setForm((prev) => ({
                                          ...prev,
                                          q10: "I",
                                        }));
                                      }
                                    }}
                                    onChange={(e) => {
                                      clearFieldError("q10", "q10OtherAmount");
                                      setForm((prev) => ({
                                        ...prev,
                                        q10: "I",
                                        q10OtherAmount: e.target.value,
                                      }));
                                    }}
                                    className="w-full rounded-xl border border-[#292B27]/15 bg-white py-2.5 pr-3.5 pl-8 text-base text-[#292B27] placeholder:text-[#292B27]/45 focus:border-[#245C38] focus:outline-none focus:ring-2 focus:ring-[#76C94B]/40"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </fieldset>
                  )}

                  {/* Q11: Monthly outside food spend */}
                  {step === 11 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q11"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q11_MONTHLY_SPEND.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q11"
                          options={Q11_MONTHLY_SPEND.options}
                          value={form.q11}
                          onChange={(code) => {
                            clearFieldError("q11");
                            setForm((prev) => ({ ...prev, q11: code }));
                            scheduleAutoAdvance(11);
                          }}
                          onReselect={() => scheduleAutoAdvance(11)}
                        />
                      </div>
                    </fieldset>
                  )}

                  {/* Q12: Preferred ordering model */}
                  {step === 12 && (
                    <fieldset className="mt-5">
                      <legend
                        id="legend-q12"
                        className="text-lg font-extrabold leading-snug text-[#292B27] sm:text-[21px]"
                      >
                        {Q12_PREFERRED_MODEL.prompt}{" "}
                        <span className="text-red-500">*</span>
                      </legend>
                      <p className="mt-1.5 text-sm font-medium text-[#292B27]/75">
                        {Q12_PREFERRED_MODEL.instruction}
                      </p>
                      <div className="mt-5">
                        <SelectableOptionGrid
                          name="q12"
                          options={Q12_PREFERRED_MODEL.options}
                          value={form.q12}
                          columns={1}
                          onChange={(code) => {
                            clearFieldError("q12");
                            setForm((prev) => ({ ...prev, q12: code }));
                          }}
                        />
                      </div>
                    </fieldset>
                  )}

                  {/* Friendly Validation Message */}
                  {activeStepError && (
                    <div
                      role="alert"
                      className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm font-semibold text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <span>{activeStepError}</span>
                    </div>
                  )}

                  {/* Submission error (network/server failure) */}
                  {submitError && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2.5 rounded-2xl border border-red-300 bg-red-50 px-4 py-3.5 text-sm font-semibold text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#245C38]/10 pt-6">
                    <button
                      type="button"
                      onClick={handlePrevious}
                      disabled={isSubmitting}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#292B27]/15 bg-[#FFF9EF] px-5 py-2.5 text-sm font-bold text-[#292B27] transition-all hover:bg-[#F5EBDD] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:px-6 sm:text-base"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Previous</span>
                    </button>

                    {step < 12 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#245C38] px-7 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_-8px_rgba(36,92,56,0.55)] transition-all hover:bg-[#1C4A2C] active:scale-[0.98] sm:px-8 sm:text-base"
                      >
                        <span>Next</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#245C38] px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(36,92,56,0.6)] transition-all hover:bg-[#1C4A2C] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:px-8 sm:text-base"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit My Answers</span>
                            <CheckCircle2 className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </section>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
