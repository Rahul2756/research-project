export const SURVEY_TITLE =
  "Consumer Demand and Price Sensitivity for Affordable Healthy Meals";

export const PRIVACY_NOTICE =
  "Participation is voluntary. Your name is optional, and you may leave it blank to respond without identifying yourself by name. A unique submission ID and submission timestamp are automatically recorded for every response. The collected information will be used for academic research.";

export const NAME_FIELD = {
  label: "Name (Optional)",
  instruction:
    "You may leave this field blank to submit your response anonymously.",
} as const;

export interface SurveyOption {
  code: string;
  label: string;
}

export const Q1_CITY = {
  id: "q1",
  section: "Section A: Respondent Profile",
  prompt: "Q1. Which city do you currently live, study or work in?",
  options: [
    { code: "A", label: "Hyderabad" },
    { code: "B", label: "Bengaluru" },
    { code: "C", label: "Mumbai" },
    { code: "D", label: "Delhi NCR" },
    { code: "E", label: "Chennai" },
    { code: "F", label: "Kolkata" },
    { code: "G", label: "Pune" },
    { code: "H", label: "Ahmedabad" },
    { code: "I", label: "Other metropolitan city (please specify)" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q2_AGE_GROUP = {
  id: "q2",
  section: "Section A: Respondent Profile",
  prompt: "Q2. What is your age group?",
  options: [
    { code: "A", label: "18–24" },
    { code: "B", label: "25–34" },
    { code: "C", label: "35–44" },
    { code: "D", label: "45 and above" },
    { code: "E", label: "Prefer not to say" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q3_OCCUPATION = {
  id: "q3",
  section: "Section A: Respondent Profile",
  prompt: "Q3. What is your current occupation?",
  options: [
    { code: "A", label: "Student" },
    { code: "B", label: "Salaried – IT/Corporate" },
    { code: "C", label: "Salaried – Other sector" },
    { code: "D", label: "Business/Self-employed" },
    { code: "E", label: "Other" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q4_ORDER_FREQUENCY = {
  id: "q4",
  section: "Section B: Food Purchasing Behaviour",
  prompt:
    "Q4. How often do you order prepared meals instead of cooking at home?",
  options: [
    { code: "A", label: "Rarely or never" },
    { code: "B", label: "Once a week" },
    { code: "C", label: "2–4 times a week" },
    { code: "D", label: "5–7 times a week" },
    { code: "E", label: "More than 7 times a week" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q5_REGULAR_FOOD_REASON = {
  id: "q5",
  section: "Section B: Food Purchasing Behaviour",
  prompt: "Q5. What usually makes you choose regular food over a healthier option?",
  options: [
    { code: "A", label: "Regular food is cheaper." },
    { code: "B", label: "I prefer its taste." },
    { code: "C", label: "Better portion size or value." },
    { code: "D", label: "It is quicker or more convenient." },
    { code: "E", label: "Healthy options are not easily available." },
    { code: "F", label: "I don't usually consider health when choosing food." },
    { code: "G", label: "I haven't faced this situation / Cannot recall." },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q6_HEALTHY_FREQUENCY = {
  id: "q6",
  section: "Section B: Food Purchasing Behaviour",
  prompt: "Q6. How often do you buy food that you consider healthy?",
  options: [
    { code: "A", label: "Never" },
    { code: "B", label: "Less than once a week" },
    { code: "C", label: "1–2 times a week" },
    { code: "D", label: "3–4 times a week" },
    { code: "E", label: "5 or more times a week" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q7_MEAL_SPEND = {
  id: "q7",
  section: "Section B: Food Purchasing Behaviour",
  prompt:
    "Q7. How much do you usually spend on one meal, excluding delivery charges?",
  options: [
    { code: "A", label: "Below ₹120" },
    { code: "B", label: "₹120–₹200" },
    { code: "C", label: "₹201–₹300" },
    { code: "D", label: "₹301–₹400" },
    { code: "E", label: "Above ₹400" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q8_ENCOURAGING_FACTORS = {
  id: "q8",
  section: "Section C: Consumer Preferences and Barriers",
  prompt: "Q8. Which factors would encourage you to choose a healthy meal?",
  instruction: "Select all that apply (choose at least TWO).",
  options: [
    { code: "A", label: "Affordable price" },
    { code: "B", label: "Good taste and flavour" },
    { code: "C", label: "Filling portion size" },
    { code: "D", label: "Better nutritional value" },
    { code: "E", label: "Faster preparation or delivery" },
    { code: "F", label: "Hygiene and food quality" },
    { code: "G", label: "Greater menu variety" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q9_DISCOURAGING_FACTORS = {
  id: "q9",
  section: "Section C: Consumer Preferences and Barriers",
  prompt:
    "Q9. How much do these factors discourage you from buying healthy meals?",
  instruction: "Rate each from 1 to 5.",
  scale: [
    { value: 1, label: "1 – Not at all" },
    { value: 2, label: "2 – Slightly" },
    { value: 3, label: "3 – Moderately" },
    { value: 4, label: "4 – Very much" },
    { value: 5, label: "5 – Extremely" },
  ] as const,
  factors: [
    { key: "highPrices", code: "A", label: "High prices" },
    { key: "poorExpectedTaste", code: "B", label: "Poor expected taste" },
    { key: "smallPortions", code: "C", label: "Small or less filling portions" },
    { key: "limitedMenu", code: "D", label: "Limited menu or availability" },
    { key: "slowDelivery", code: "E", label: "Slow preparation or delivery" },
    {
      key: "qualityFreshness",
      code: "F",
      label: "Concerns about quality or freshness",
    },
  ] as const,
} as const;

export const Q10_MAX_WILLINGNESS_TO_PAY = {
  id: "q10",
  section: "Section D: Price Sensitivity",
  prompt:
    "Q10. A regular meal costs ₹150. What is the maximum you would pay for a healthy alternative with comparable taste, quality, portion size and convenience?",
  instruction: "Select one option.",
  options: [
    { code: "A", label: "₹150 – Same price" },
    { code: "B", label: "₹165 – 10% more" },
    { code: "C", label: "₹180 – 20% more" },
    { code: "D", label: "₹195 – 30% more" },
    { code: "E", label: "₹210 – 40% more" },
    { code: "F", label: "More than ₹210" },
    { code: "G", label: "Only if it costs less than ₹150" },
    { code: "H", label: "I would not buy it at any price" },
    { code: "I", label: "Other amount" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q11_MONTHLY_SPEND = {
  id: "q11",
  section: "Section E: Spending and Business Model",
  prompt: "Q11. How much do you spend on outside food in a month?",
  options: [
    { code: "A", label: "Below ₹3,000" },
    { code: "B", label: "₹3,000–₹6,000" },
    { code: "C", label: "₹6,001–₹10,000" },
    { code: "D", label: "₹10,001–₹15,000" },
    { code: "E", label: "Above ₹15,000" },
  ] as const satisfies readonly SurveyOption[],
} as const;

export const Q12_PREFERRED_MODEL = {
  id: "q12",
  section: "Section E: Spending and Business Model",
  prompt:
    "Q12. If a food business guarantees good taste, quality ingredients, hygiene and consistent food quality, how would you prefer to order healthy meals?",
  instruction: "Select one option.",
  options: [
    { code: "A", label: "Daily ordering – Order whenever needed." },
    {
      code: "B",
      label:
        "Weekly subscription – Subscribe to a weekly meal package at a discounted price.",
    },
    {
      code: "C",
      label:
        "Monthly subscription – Subscribe to a monthly package at a discounted price.",
    },
    {
      code: "D",
      label:
        "Flexible subscription – Choose packages for a few days whenever needed.",
    },
    {
      code: "E",
      label:
        "Combination – Start with daily orders and consider a subscription later.",
    },
    {
      code: "F",
      label: "None of these – I would not prefer these options.",
    },
  ] as const satisfies readonly SurveyOption[],
} as const;

export type Q9FactorKey =
  (typeof Q9_DISCOURAGING_FACTORS.factors)[number]["key"];

export interface SurveyFormPayload {
  name?: string | null;
  q1: string;
  q1OtherCity?: string | null;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  q6: string;
  q7: string;
  q8: string[];
  q9: Record<Q9FactorKey, number | null>;
  q10: string;
  q10OtherAmount?: string | number | null;
  q11: string;
  q12: string;
  /** Honeypot field for basic anti-spam protection; must remain empty. */
  website?: string;
}

export interface StoredSurveyResponse {
  schemaVersion: 1;
  submissionId: string;
  submittedAt: string;
  name: string | null;
  answers: {
    q1City: string;
    q1OtherCity: string | null;
    q2AgeGroup: string;
    q3Occupation: string;
    q4OrderFrequency: string;
    q5RegularFoodReason: string;
    q6HealthyPurchaseFrequency: string;
    q7MealSpend: string;
    q8EncouragingFactors: string[];
    q9DiscouragingRatings: Record<Q9FactorKey, number>;
    q10MaxWillingnessToPay: string;
    q10OtherAmount: number | null;
    q11MonthlySpend: string;
    q12PreferredModel: string;
  };
}
