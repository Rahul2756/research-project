import { describe, expect, it } from "vitest";
import {
  calculateSurveyProgress,
  getEncouragementMessage,
  type SurveyProgressInput,
} from "@/lib/progress";

function emptyForm(): SurveyProgressInput {
  return {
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
  };
}

describe("Survey Progress Calculation", () => {
  it("starts at 0 of 12 (0%) with initial encouragement message", () => {
    const res = calculateSurveyProgress(emptyForm());
    expect(res).toEqual({
      completedCount: 0,
      totalQuestions: 12,
      percentage: 0,
      message: "Let's get started!",
    });
  });

  it("handles Q8 (>= 2 selections) and Q9 (all 6 ratings) accurately", () => {
    const form = emptyForm();
    form.q8 = ["A"];
    expect(calculateSurveyProgress(form).completedCount).toBe(0);

    form.q8 = ["A", "B"];
    expect(calculateSurveyProgress(form).completedCount).toBe(1);

    // Selecting more than 2 in Q8 still counts Q8 only once
    form.q8 = ["A", "B", "C", "D"];
    expect(calculateSurveyProgress(form).completedCount).toBe(1);

    // Partial Q9 does not count
    form.q9.highPrices = 4;
    form.q9.poorExpectedTaste = 3;
    expect(calculateSurveyProgress(form).completedCount).toBe(1);

    // Complete all 6 Q9 ratings
    form.q9.smallPortions = 2;
    form.q9.limitedMenu = 5;
    form.q9.slowDelivery = 1;
    form.q9.qualityFreshness = 4;
    expect(calculateSurveyProgress(form).completedCount).toBe(2);
  });

  it("enforces Q1 Other city and Q10 Other amount conditional completion", () => {
    const form = emptyForm();

    // Q1 Option I without city name
    form.q1 = "I";
    expect(calculateSurveyProgress(form).completedCount).toBe(0);

    form.q1OtherCity = "Kochi";
    expect(calculateSurveyProgress(form).completedCount).toBe(1);

    // Removing city name decreases progress
    form.q1OtherCity = "";
    expect(calculateSurveyProgress(form).completedCount).toBe(0);

    // Switching to standard city completes Q1
    form.q1 = "A";
    expect(calculateSurveyProgress(form).completedCount).toBe(1);

    // Q10 Option I requires valid positive numeric amount
    form.q10 = "I";
    expect(calculateSurveyProgress(form).completedCount).toBe(1);

    form.q10OtherAmount = "-10";
    expect(calculateSurveyProgress(form).completedCount).toBe(1);

    form.q10OtherAmount = "220";
    expect(calculateSurveyProgress(form).completedCount).toBe(2);
  });

  it("reaches 12 of 12 (100%) when all questions are answered and maps encouragement messages across ranges", () => {
    const form: SurveyProgressInput = {
      q1: "B",
      q1OtherCity: "",
      q2: "B",
      q3: "A",
      q4: "C",
      q5: "A",
      q6: "C",
      q7: "B",
      q8: ["A", "B"],
      q9: {
        highPrices: 5,
        poorExpectedTaste: 4,
        smallPortions: 3,
        limitedMenu: 2,
        slowDelivery: 4,
        qualityFreshness: 5,
      },
      q10: "C",
      q10OtherAmount: "",
      q11: "B",
      q12: "A",
    };

    expect(calculateSurveyProgress(form)).toEqual({
      completedCount: 12,
      totalQuestions: 12,
      percentage: 100,
      message: "All done! You're ready to submit.",
    });

    expect(getEncouragementMessage(0)).toBe("Let's get started!");
    expect(getEncouragementMessage(8)).toBe("You're off to a good start!");
    expect(getEncouragementMessage(25)).toBe("You're off to a good start!");
    expect(getEncouragementMessage(33)).toBe("You're making good progress!");
    expect(getEncouragementMessage(50)).toBe("You're making good progress!");
    expect(getEncouragementMessage(58)).toBe("You're getting closer!");
    expect(getEncouragementMessage(75)).toBe("You're getting closer!");
    expect(getEncouragementMessage(83)).toBe("Just a little more!");
    expect(getEncouragementMessage(92)).toBe("Just a little more!");
    expect(getEncouragementMessage(100)).toBe(
      "All done! You're ready to submit.",
    );
  });
});
