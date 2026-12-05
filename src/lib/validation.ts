import {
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
  type StoredSurveyResponse,
  type SurveyOption,
} from "./survey-schema";

export type FieldErrorKey =
  | "name"
  | "q1"
  | "q1OtherCity"
  | "q2"
  | "q3"
  | "q4"
  | "q5"
  | "q6"
  | "q7"
  | "q8"
  | "q9"
  | "q10"
  | "q10OtherAmount"
  | "q11"
  | "q12"
  | "form";

export type ValidationErrors = Partial<Record<FieldErrorKey, string>>;

/**
 * Strips ASCII control characters and collapses excessive whitespace,
 * returning null if the resulting string is empty.
 */
export function sanitizeText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return null;
  return cleaned.slice(0, maxLength);
}

function resolveOption(
  input: unknown,
  options: readonly SurveyOption[],
): SurveyOption | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  return (
    options.find((opt) => opt.code === trimmed || opt.label === trimmed) ?? null
  );
}

export interface ValidatedSurveyInput {
  name: string | null;
  answers: StoredSurveyResponse["answers"];
}

export type ValidationResult =
  | { ok: true; data: ValidatedSurveyInput }
  | { ok: false; errors: ValidationErrors; spamDetected?: boolean };

export function validateSurveySubmission(payload: unknown): ValidationResult {
  if (!payload || typeof payload !== "object") {
    return { ok: false, errors: { form: "Invalid submission payload." } };
  }

  const body = payload as Record<string, unknown>;

  // Honeypot check: automated bots often fill hidden fields.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return {
      ok: false,
      spamDetected: true,
      errors: { form: "Submission rejected." },
    };
  }

  const errors: ValidationErrors = {};

  let name: string | null = null;
  if (body.name !== undefined && body.name !== null && body.name !== "") {
    if (typeof body.name !== "string") {
      errors.name = "Name must be plain text.";
    } else {
      const sanitized = sanitizeText(body.name, 100);
      if (body.name.trim().length > 100) {
        errors.name = "Name must be 100 characters or fewer.";
      } else {
        name = sanitized;
      }
    }
  }

  const q1Opt = resolveOption(body.q1, Q1_CITY.options);
  if (!q1Opt) {
    errors.q1 = "Please select your city for Q1.";
  }

  let q1OtherCity: string | null = null;
  if (q1Opt?.code === "I") {
    const cleanedOther = sanitizeText(body.q1OtherCity, 80);
    if (!cleanedOther) {
      errors.q1OtherCity = "Please specify your metropolitan city.";
    } else if (cleanedOther.length < 2) {
      errors.q1OtherCity = "Please enter a valid city name.";
    } else {
      q1OtherCity = cleanedOther;
    }
  }

  const q2Opt = resolveOption(body.q2, Q2_AGE_GROUP.options);
  if (!q2Opt) errors.q2 = "Please select an age group for Q2.";

  const q3Opt = resolveOption(body.q3, Q3_OCCUPATION.options);
  if (!q3Opt) errors.q3 = "Please select your occupation for Q3.";

  const q4Opt = resolveOption(body.q4, Q4_ORDER_FREQUENCY.options);
  if (!q4Opt) errors.q4 = "Please select an option for Q4.";

  const q5Opt = resolveOption(body.q5, Q5_REGULAR_FOOD_REASON.options);
  if (!q5Opt) errors.q5 = "Please select an option for Q5.";

  const q6Opt = resolveOption(body.q6, Q6_HEALTHY_FREQUENCY.options);
  if (!q6Opt) errors.q6 = "Please select an option for Q6.";

  const q7Opt = resolveOption(body.q7, Q7_MEAL_SPEND.options);
  if (!q7Opt) errors.q7 = "Please select an option for Q7.";

  const q8SelectedLabels: string[] = [];
  if (!Array.isArray(body.q8)) {
    errors.q8 = "Please select at least two factors for Q8.";
  } else {
    const seenCodes = new Set<string>();
    for (const item of body.q8) {
      const opt = resolveOption(item, Q8_ENCOURAGING_FACTORS.options);
      if (!opt) {
        errors.q8 = "One or more selected options in Q8 are invalid.";
        break;
      }
      if (!seenCodes.has(opt.code)) {
        seenCodes.add(opt.code);
        q8SelectedLabels.push(opt.label);
      }
    }
    if (!errors.q8 && q8SelectedLabels.length < 2) {
      errors.q8 = "Please select at least two factors for Q8.";
    }
  }

  const q9Ratings = {} as Record<Q9FactorKey, number>;
  if (!body.q9 || typeof body.q9 !== "object" || Array.isArray(body.q9)) {
    errors.q9 = "Please rate all six factors (1 to 5) for Q9.";
  } else {
    const q9Input = body.q9 as Record<string, unknown>;
    const missingOrInvalid: string[] = [];
    for (const factor of Q9_DISCOURAGING_FACTORS.factors) {
      const raw = q9Input[factor.key];
      const num = typeof raw === "string" ? Number(raw) : raw;
      if (typeof num !== "number" || !Number.isInteger(num) || num < 1 || num > 5) {
        missingOrInvalid.push(factor.code);
      } else {
        q9Ratings[factor.key] = num;
      }
    }
    if (missingOrInvalid.length > 0) {
      errors.q9 = `Please rate all six factors (1–5) in Q9 (missing/invalid: ${missingOrInvalid.join(", ")}).`;
    }
  }

  const q10Opt = resolveOption(body.q10, Q10_MAX_WILLINGNESS_TO_PAY.options);
  if (!q10Opt) {
    errors.q10 = "Please select an option for Q10.";
  }

  let q10OtherAmount: number | null = null;
  if (q10Opt?.code === "I") {
    const rawAmount = body.q10OtherAmount;
    const parsed =
      typeof rawAmount === "number"
        ? rawAmount
        : typeof rawAmount === "string" && rawAmount.trim() !== ""
          ? Number(rawAmount.trim())
          : NaN;

    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 100000) {
      errors.q10OtherAmount =
        "Please enter a valid positive numeric amount (up to ₹1,00,000) for Q10 Option I.";
    } else {
      q10OtherAmount = Math.round(parsed * 100) / 100;
    }
  }

  const q11Opt = resolveOption(body.q11, Q11_MONTHLY_SPEND.options);
  if (!q11Opt) errors.q11 = "Please select an option for Q11.";

  const q12Opt = resolveOption(body.q12, Q12_PREFERRED_MODEL.options);
  if (!q12Opt) errors.q12 = "Please select an option for Q12.";

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      name,
      answers: {
        q1City: q1Opt!.label,
        q1OtherCity,
        q2AgeGroup: q2Opt!.label,
        q3Occupation: q3Opt!.label,
        q4OrderFrequency: q4Opt!.label,
        q5RegularFoodReason: q5Opt!.label,
        q6HealthyPurchaseFrequency: q6Opt!.label,
        q7MealSpend: q7Opt!.label,
        q8EncouragingFactors: q8SelectedLabels,
        q9DiscouragingRatings: q9Ratings,
        q10MaxWillingnessToPay: q10Opt!.label,
        q10OtherAmount,
        q11MonthlySpend: q11Opt!.label,
        q12PreferredModel: q12Opt!.label,
      },
    },
  };
}
