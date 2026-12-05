import ExcelJS from "exceljs";
import type { StoredSurveyResponse } from "./survey-schema";

export const EXCEL_SHEET_NAME = "Survey Responses";

export interface ExcelColumnSpec {
  colLetter: string;
  group: string;
  heading: string;
  width: number;
  align?: "left" | "center" | "right";
}

export const EXCEL_COLUMNS: readonly ExcelColumnSpec[] = [
  { colLetter: "A", group: "Submission Details", heading: "S.No", width: 8, align: "center" },
  { colLetter: "B", group: "Submission Details", heading: "Submission ID", width: 16, align: "center" },
  { colLetter: "C", group: "Submission Details", heading: "Submission Date & Time", width: 26, align: "center" },
  { colLetter: "D", group: "Submission Details", heading: "Name (Optional)", width: 22, align: "left" },
  { colLetter: "E", group: "Q1", heading: "City", width: 28, align: "left" },
  { colLetter: "F", group: "Q1", heading: "Other City", width: 22, align: "left" },
  { colLetter: "G", group: "Q2", heading: "Age Group", width: 18, align: "center" },
  { colLetter: "H", group: "Q3", heading: "Occupation", width: 24, align: "left" },
  { colLetter: "I", group: "Q4", heading: "Prepared Meal Frequency", width: 24, align: "left" },
  { colLetter: "J", group: "Q5", heading: "Reason for Choosing Regular Food", width: 34, align: "left" },
  { colLetter: "K", group: "Q6", heading: "Healthy Food Purchase Frequency", width: 26, align: "left" },
  { colLetter: "L", group: "Q7", heading: "Regular Meal Spending", width: 20, align: "center" },
  { colLetter: "M", group: "Q8", heading: "Factors Encouraging Healthy Meal", width: 42, align: "left" },
  { colLetter: "N", group: "Q9", heading: "High Prices Rating", width: 18, align: "center" },
  { colLetter: "O", group: "Q9", heading: "Poor Expected Taste Rating", width: 20, align: "center" },
  { colLetter: "P", group: "Q9", heading: "Small/Less Filling Portion Rating", width: 22, align: "center" },
  { colLetter: "Q", group: "Q9", heading: "Limited Menu/Availability Rating", width: 22, align: "center" },
  { colLetter: "R", group: "Q9", heading: "Slow Preparation/Delivery Rating", width: 22, align: "center" },
  { colLetter: "S", group: "Q9", heading: "Quality/Freshness Concern Rating", width: 22, align: "center" },
  { colLetter: "T", group: "Q10", heading: "Maximum Willingness to Pay", width: 28, align: "left" },
  { colLetter: "U", group: "Q10", heading: "Other Amount", width: 18, align: "right" },
  { colLetter: "V", group: "Q11", heading: "Monthly Outside Food Spending", width: 22, align: "center" },
  { colLetter: "W", group: "Q12", heading: "Preferred Ordering Model", width: 38, align: "left" },
] as const;

const MERGED_GROUP_RANGES: readonly { range: string; label: string }[] = [
  { range: "A1:D1", label: "Submission Details" },
  { range: "E1:F1", label: "Q1" },
  { range: "G1:G1", label: "Q2" },
  { range: "H1:H1", label: "Q3" },
  { range: "I1:I1", label: "Q4" },
  { range: "J1:J1", label: "Q5" },
  { range: "K1:K1", label: "Q6" },
  { range: "L1:L1", label: "Q7" },
  { range: "M1:M1", label: "Q8" },
  { range: "N1:S1", label: "Q9" },
  { range: "T1:U1", label: "Q10" },
  { range: "V1:V1", label: "Q11" },
  { range: "W1:W1", label: "Q12" },
];

const DARK_GREEN_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF1B5E20" },
};

const LIGHT_GREEN_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFC8E6C9" },
};

const ZEBRA_GREEN_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFF1F8E9" },
};

const WHITE_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFFFFFFF" },
};

const HEADER_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FF81C784" } },
  left: { style: "thin", color: { argb: "FF81C784" } },
  bottom: { style: "thin", color: { argb: "FF2E7D32" } },
  right: { style: "thin", color: { argb: "FF81C784" } },
};

const DATA_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFD1D5DB" } },
  left: { style: "thin", color: { argb: "FFD1D5DB" } },
  bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
  right: { style: "thin", color: { argb: "FFD1D5DB" } },
};

/**
 * Neutralizes Excel formula injection characters in free-text fields.
 */
function safeExcelText(value: string | null | undefined): string | null {
  if (!value) return null;
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function formatTimestampIST(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return isoTimestamp;
  }

  const formatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return `${formatter.format(date)} IST`;
}

export async function generateSurveyExcelBuffer(
  responses: StoredSurveyResponse[],
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "MBA Research Survey Application";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(EXCEL_SHEET_NAME, {
    views: [
      {
        state: "frozen",
        xSplit: 4,
        ySplit: 2,
        topLeftCell: "E3",
      },
    ],
  });

  // Sort chronologically ascending so S.No 1 is the earliest submission.
  const sorted = [...responses].sort(
    (a, b) =>
      new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime(),
  );

  // Set column widths upfront.
  EXCEL_COLUMNS.forEach((col, index) => {
    const wsCol = worksheet.getColumn(index + 1);
    wsCol.width = col.width;
  });

  // Row 1: Group identifiers ("Submission Details", "Q1" .. "Q12").
  const row1 = worksheet.getRow(1);
  row1.height = 24;

  for (const group of MERGED_GROUP_RANGES) {
    const [startCell, endCell] = group.range.split(":");
    worksheet.getCell(startCell).value = group.label;
    if (startCell !== endCell) {
      worksheet.mergeCells(group.range);
    }
  }

  for (let colIdx = 1; colIdx <= EXCEL_COLUMNS.length; colIdx++) {
    const cell = row1.getCell(colIdx);
    cell.fill = DARK_GREEN_FILL;
    cell.font = {
      name: "Calibri",
      size: 11,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
    };
    cell.border = {
      top: { style: "thin", color: { argb: "FF144A18" } },
      left: { style: "thin", color: { argb: "FF2E7D32" } },
      bottom: { style: "thin", color: { argb: "FF144A18" } },
      right: { style: "thin", color: { argb: "FF2E7D32" } },
    };
  }

  // Prepare data rows.
  const tableRows: (string | number | null)[][] = sorted.map((item, idx) => {
    const a = item.answers;
    const r = a.q9DiscouragingRatings;
    return [
      idx + 1,
      item.submissionId,
      formatTimestampIST(item.submittedAt),
      safeExcelText(item.name),
      a.q1City,
      safeExcelText(a.q1OtherCity),
      a.q2AgeGroup,
      a.q3Occupation,
      a.q4OrderFrequency,
      a.q5RegularFoodReason,
      a.q6HealthyPurchaseFrequency,
      a.q7MealSpend,
      a.q8EncouragingFactors.join(", "),
      r.highPrices,
      r.poorExpectedTaste,
      r.smallPortions,
      r.limitedMenu,
      r.slowDelivery,
      r.qualityFreshness,
      a.q10MaxWillingnessToPay,
      a.q10OtherAmount,
      a.q11MonthlySpend,
      a.q12PreferredModel,
    ];
  });

  // Row 2: Real Excel Table header row with filter dropdowns on all columns.
  if (tableRows.length > 0) {
    worksheet.addTable({
      name: "SurveyResponsesTable",
      ref: "A2",
      headerRow: true,
      totalsRow: false,
      columns: EXCEL_COLUMNS.map((col) => ({
        name: col.heading,
        filterButton: true,
      })),
      rows: tableRows,
    });
  } else {
    const row2 = worksheet.getRow(2);
    EXCEL_COLUMNS.forEach((col, idx) => {
      row2.getCell(idx + 1).value = col.heading;
    });
    worksheet.autoFilter = "A2:W2";
  }

  // Style Row 2 explicitly so light green header & dark text override table defaults.
  const row2 = worksheet.getRow(2);
  row2.height = 36;
  EXCEL_COLUMNS.forEach((col, idx) => {
    const cell = row2.getCell(idx + 1);
    cell.fill = LIGHT_GREEN_FILL;
    cell.font = {
      name: "Calibri",
      size: 11,
      bold: true,
      color: { argb: "FF111827" },
    };
    cell.alignment = {
      horizontal: col.align ?? "left",
      vertical: "middle",
      wrapText: true,
    };
    cell.border = HEADER_BORDER;
  });

  // Style every data row explicitly (zebra striping, subtle borders, wrapText, middle align).
  for (let rowOffset = 0; rowOffset < tableRows.length; rowOffset++) {
    const rowNumber = 3 + rowOffset;
    const row = worksheet.getRow(rowNumber);
    const isEven = rowOffset % 2 === 1;
    row.height = 24;

    EXCEL_COLUMNS.forEach((col, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.fill = isEven ? ZEBRA_GREEN_FILL : WHITE_FILL;
      cell.font = {
        name: "Calibri",
        size: 10.5,
        color: { argb: "FF1F2937" },
      };
      cell.alignment = {
        horizontal: col.align ?? "left",
        vertical: "middle",
        wrapText: true,
      };
      cell.border = DATA_BORDER;

      // Format Q10 custom amount column as integer/decimal currency number when present.
      if (col.colLetter === "U" && typeof cell.value === "number") {
        cell.numFmt = "#,##0.##";
      }
    });
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
