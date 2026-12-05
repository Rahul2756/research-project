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
  type SurveyOption,
} from "./survey-schema";
import { sanitizeText } from "./validation";

export const TOTAL_SURVEY_QUESTIONS = 12;

export interface SurveyProgressInput {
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
}

export interface SurveyProgressResult {
  completedCount: number;
  totalQuestions: number;
  percentage: number;
  message: string;
}

function hasValidOption(
  value: string,
  options: readonly SurveyOption[],
): boolean {
  const trimmed = value.trim();
  return options.some((opt) => opt.code === trimmed || opt.label === trimmed);
}

export function getEncouragementMessage(percentage: number): string {
  if (percentage <= 0) return "Let's get started!";
  if (percentage <= 25) return "You're off to a good start!";
  if (percentage <= 50) return "You're making good progress!";
  if (percentage <= 75) return "You're getting closer!";
  if (percentage < 100) return "Just a little more!";
  return "All done! You're ready to submit.";
}

export function calculateSurveyProgress(
  form: SurveyProgressInput,
): SurveyProgressResult {
  let completedCount = 0;

  // Q1: One city selected; if Other ("I"), city name must also be entered.
  if (hasValidOption(form.q1, Q1_CITY.options)) {
    if (form.q1.trim() === "I") {
      const cleanedCity = sanitizeText(form.q1OtherCity, 80);
      if (cleanedCity && cleanedCity.length >= 2) {
        completedCount += 1;
      }
    } else {
      completedCount += 1;
    }
  }

  // Q2–Q7: Single-choice questions.
  if (hasValidOption(form.q2, Q2_AGE_GROUP.options)) completedCount += 1;
  if (hasValidOption(form.q3, Q3_OCCUPATION.options)) completedCount += 1;
  if (hasValidOption(form.q4, Q4_ORDER_FREQUENCY.options)) completedCount += 1;
  if (hasValidOption(form.q5, Q5_REGULAR_FOOD_REASON.options))
    completedCount += 1;
  if (hasValidOption(form.q6, Q6_HEALTHY_FREQUENCY.options))
    completedCount += 1;
  if (hasValidOption(form.q7, Q7_MEAL_SPEND.options)) completedCount += 1;

  // Q8: At least two distinct valid options selected.
  const validQ8Codes = new Set<string>();
  for (const item of form.q8) {
    if (hasValidOption(item, Q8_ENCOURAGING_FACTORS.options)) {
      validQ8Codes.add(item.trim());
    }
  }
  if (validQ8Codes.size >= 2) {
    completedCount += 1;
  }

  // Q9: All six rating statements answered (1 to 5).
  const allQ9Answered = Q9_DISCOURAGING_FACTORS.factors.every((factor) => {
    const val = form.q9[factor.key];
    return typeof val === "number" && Number.isInteger(val) && val >= 1 && val <= 5;
  });
  if (allQ9Answered) {
    completedCount += 1;
  }

  // Q10: One price option selected; if Other ("I"), valid positive custom amount required.
  if (hasValidOption(form.q10, Q10_MAX_WILLINGNESS_TO_PAY.options)) {
    if (form.q10.trim() === "I") {
      const trimmedAmount = form.q10OtherAmount.trim();
      const parsed = trimmedAmount !== "" ? Number(trimmedAmount) : NaN;
      if (Number.isFinite(parsed) && parsed > 0 && parsed <= 100000) {
        completedCount += 1;
      }
    } else {
      completedCount += 1;
    }
  }

  // Q11–Q12: Single-choice questions.
  if (hasValidOption(form.q11, Q11_MONTHLY_SPEND.options)) completedCount += 1;
  if (hasValidOption(form.q12, Q12_PREFERRED_MODEL.options)) completedCount += 1;

  const percentage = Math.round(
    (completedCount / TOTAL_SURVEY_QUESTIONS) * 100,
  );

  return {
    completedCount,
    totalQuestions: TOTAL_SURVEY_QUESTIONS,
    percentage,
    message: getEncouragementMessage(percentage),
  };
}
