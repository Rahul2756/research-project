import { beforeEach, describe, expect, it, vi } from "vitest";
import ExcelJS from "exceljs";
import { hashPassword } from "@/lib/auth";
import { EXCEL_COLUMNS, EXCEL_SHEET_NAME } from "@/lib/excel-export";
import { validateSurveySubmission } from "@/lib/validation";

// In-memory mock of private Vercel Blob storage enforcing access: 'private',
// allowOverwrite: false, and cursor pagination.
interface MockBlobEntry {
  pathname: string;
  body: string;
  contentType: string;
  uploadedAt: Date;
  access: "private" | "public";
}

const mockStore = new Map<string, MockBlobEntry>();
let mockPageLimitOverride: number | null = null;

vi.mock("@vercel/blob", () => {
  return {
    put: vi.fn(
      async (
        pathname: string,
        body: string,
        options: {
          access: "private" | "public";
          allowOverwrite?: boolean;
          contentType?: string;
        },
      ) => {
        if (options.access !== "private") {
          throw new Error("Expected private access");
        }
        if (options.allowOverwrite === false && mockStore.has(pathname)) {
          throw new Error("Blob already exists (Precondition failed)");
        }
        const entry: MockBlobEntry = {
          pathname,
          body,
          contentType: options.contentType ?? "application/json",
          uploadedAt: new Date(Date.now() + mockStore.size * 1000),
          access: options.access,
        };
        mockStore.set(pathname, entry);
        return {
          pathname,
          url: `https://mock.private.blob.vercel-storage.com/${pathname}`,
          downloadUrl: `https://mock.private.blob.vercel-storage.com/${pathname}?download=1`,
          contentType: entry.contentType,
          contentDisposition: "inline",
          etag: `"etag-${mockStore.size}"`,
        };
      },
    ),
    list: vi.fn(
      async (options?: {
        prefix?: string;
        limit?: number;
        cursor?: string;
      }) => {
        const prefix = options?.prefix ?? "";
        const all = Array.from(mockStore.values()).filter((e) =>
          e.pathname.startsWith(prefix),
        );
        const pageSize = mockPageLimitOverride ?? options?.limit ?? 1000;
        const start = options?.cursor ? Number(options.cursor) : 0;
        const slice = all.slice(start, start + pageSize);
        const nextCursor = start + slice.length;
        const hasMore = nextCursor < all.length;

        return {
          blobs: slice.map((e) => ({
            pathname: e.pathname,
            url: `https://mock.private.blob.vercel-storage.com/${e.pathname}`,
            downloadUrl: `https://mock.private.blob.vercel-storage.com/${e.pathname}?download=1`,
            size: Buffer.byteLength(e.body, "utf8"),
            uploadedAt: e.uploadedAt,
            etag: `"etag-${e.pathname}"`,
          })),
          hasMore,
          cursor: hasMore ? String(nextCursor) : undefined,
        };
      },
    ),
    get: vi.fn(
      async (
        pathname: string,
        options: { access: "private" | "public"; useCache?: boolean },
      ) => {
        if (options.access !== "private") {
          throw new Error("Expected private access on get()");
        }
        const entry = mockStore.get(pathname);
        if (!entry) return null;

        const bytes = new TextEncoder().encode(entry.body);
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(bytes);
            controller.close();
          },
        });

        return {
          statusCode: 200 as const,
          stream,
          headers: new Headers({ "content-type": entry.contentType }),
          blob: {
            pathname: entry.pathname,
            url: `https://mock.private.blob.vercel-storage.com/${entry.pathname}`,
            downloadUrl: `https://mock.private.blob.vercel-storage.com/${entry.pathname}?download=1`,
            contentDisposition: "inline",
            cacheControl: "private, no-store",
            uploadedAt: entry.uploadedAt,
            etag: `"etag-${entry.pathname}"`,
            contentType: entry.contentType,
            size: bytes.byteLength,
          },
        };
      },
    ),
  };
});

// Mock next/headers cookies() so route handlers can read the signed session cookie.
let currentSessionCookie: string | undefined = undefined;
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) =>
      name === "survey_admin_session" && currentSessionCookie
        ? { name, value: currentSessionCookie }
        : undefined,
  })),
}));

import { POST as submitSurveyPOST } from "@/app/api/survey/submit/route";
import { POST as adminLoginPOST } from "@/app/api/admin/login/route";
import { GET as adminSummaryGET } from "@/app/api/admin/summary/route";
import { GET as adminExportGET } from "@/app/api/admin/export/route";
import { POST as adminLogoutPOST } from "@/app/api/admin/logout/route";

function makeValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    name: "",
    q1: "B",
    q1OtherCity: "",
    q2: "B",
    q3: "B",
    q4: "C",
    q5: "A",
    q6: "C",
    q7: "B",
    q8: ["A", "B", "F"],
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
    q12: "D",
    website: "",
    ...overrides,
  };
}

describe("Survey Validation", () => {
  it("rejects incomplete submissions and preserves specific field errors", () => {
    const res = validateSurveySubmission({
      name: "",
      q1: "I",
      q1OtherCity: " ",
      q2: "",
      q8: ["A"], // only 1 selected; needs >= 2
      q9: { highPrices: 5, poorExpectedTaste: 6 }, // incomplete + out of range
      q10: "I",
      q10OtherAmount: "-50",
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.q1OtherCity).toBeDefined();
      expect(res.errors.q2).toBeDefined();
      expect(res.errors.q8).toBeDefined();
      expect(res.errors.q9).toBeDefined();
      expect(res.errors.q10OtherAmount).toBeDefined();
      expect(res.errors.q11).toBeDefined();
      expect(res.errors.q12).toBeDefined();
    }
  });

  it("rejects honeypot spam submissions", () => {
    const res = validateSurveySubmission(
      makeValidPayload({ website: "http://spam.example" }),
    );
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.spamDetected).toBe(true);
    }
  });
});

describe("End-to-End Survey Submission, Admin Auth, Storage, and Excel Export", () => {
  beforeEach(() => {
    mockStore.clear();
    mockPageLimitOverride = null;
    currentSessionCookie = undefined;
    process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_test_token";
    process.env.ADMIN_USERNAME = "research_admin";
    process.env.ADMIN_PASSWORD_HASH = hashPassword("StrongMbaPass!2026");
    process.env.ADMIN_SESSION_SECRET =
      "0123456789abcdef0123456789abcdef0123456789abcdef";
  });

  it("handles anonymous + named submissions, rejects unauthenticated admin access, and exports properly formatted Excel across paginated blobs", async () => {
    // 1. Unauthenticated visitor cannot view summary or download Excel
    const unauthSummary = await adminSummaryGET();
    expect(unauthSummary.status).toBe(401);

    const unauthExport = await adminExportGET();
    expect(unauthExport.status).toBe(401);

    // 2. Submit anonymous response (Option I city + Option I custom amount)
    const anonReq = new Request("http://localhost/api/survey/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.1",
      },
      body: JSON.stringify(
        makeValidPayload({
          name: "",
          q1: "I",
          q1OtherCity: "Kochi",
          q10: "I",
          q10OtherAmount: "235",
        }),
      ),
    });
    const anonRes = await submitSurveyPOST(anonReq);
    expect(anonRes.status).toBe(201);
    const anonBody = (await anonRes.json()) as {
      ok: boolean;
      submissionId: string;
      submittedAt: string;
    };
    expect(anonBody.ok).toBe(true);
    expect(anonBody.submissionId).toMatch(/^SUR-[0-9A-F]{8}$/);

    // 3. Submit named response (standard options)
    const namedReq = new Request("http://localhost/api/survey/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.2",
      },
      body: JSON.stringify(
        makeValidPayload({
          name: "Aarav Sharma",
          q1: "A",
          q8: ["B", "D"],
          q10: "B",
        }),
      ),
    });
    const namedRes = await submitSurveyPOST(namedReq);
    expect(namedRes.status).toBe(201);
    const namedBody = (await namedRes.json()) as {
      ok: boolean;
      submissionId: string;
    };
    expect(namedBody.submissionId).toMatch(/^SUR-[0-9A-F]{8}$/);
    expect(namedBody.submissionId).not.toBe(anonBody.submissionId);

    // 4. Verify separate private JSON records exist
    expect(mockStore.size).toBe(2);
    const paths = Array.from(mockStore.keys());
    expect(paths).toContain(`survey-responses/${anonBody.submissionId}.json`);
    expect(paths).toContain(`survey-responses/${namedBody.submissionId}.json`);
    for (const entry of mockStore.values()) {
      expect(entry.access).toBe("private");
    }

    // 5. Wrong admin login fails with 401
    const badLoginRes = await adminLoginPOST(
      new Request("http://localhost/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.3",
        },
        body: JSON.stringify({
          username: "research_admin",
          password: "wrong-password",
        }),
      }),
    );
    expect(badLoginRes.status).toBe(401);

    // 6. Valid admin login sets HTTP-only cookie
    const goodLoginRes = await adminLoginPOST(
      new Request("http://localhost/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.4",
        },
        body: JSON.stringify({
          username: "research_admin",
          password: "StrongMbaPass!2026",
        }),
      }),
    );
    expect(goodLoginRes.status).toBe(200);
    const cookie = goodLoginRes.cookies.get("survey_admin_session");
    expect(cookie?.value).toBeTruthy();
    expect(cookie?.httpOnly).toBe(true);
    currentSessionCookie = cookie!.value;

    // 7. Force small cursor page size to verify pagination works across pages
    mockPageLimitOverride = 1;

    // Summary shows 2 responses
    const summaryRes = await adminSummaryGET();
    expect(summaryRes.status).toBe(200);
    const summaryJson = (await summaryRes.json()) as {
      totalResponses: number;
      firstSubmissionAt: string;
      latestSubmissionAt: string;
    };
    expect(summaryJson.totalResponses).toBe(2);
    expect(summaryJson.firstSubmissionAt).toBeTruthy();
    expect(summaryJson.latestSubmissionAt).toBeTruthy();

    // 8. Download Excel workbook and verify exact layout and contents
    const excelRes1 = await adminExportGET();
    expect(excelRes1.status).toBe(200);
    expect(excelRes1.headers.get("content-type")).toContain(
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    expect(excelRes1.headers.get("content-disposition")).toBe(
      'attachment; filename="Survey_Responses.xlsx"',
    );
    const ab1 = await excelRes1.arrayBuffer();

    const wb1 = new ExcelJS.Workbook();
    await wb1.xlsx.load(ab1);
    const ws1 = wb1.getWorksheet(EXCEL_SHEET_NAME);
    expect(ws1).toBeDefined();

    // Verify freeze panes (Rows 1-2 & Cols A-D)
    expect(ws1!.views[0]).toMatchObject({
      state: "frozen",
      xSplit: 4,
      ySplit: 2,
    });

    // Verify Row 1 merged headers and colors
    expect(ws1!.getCell("A1").value).toBe("Submission Details");
    expect(ws1!.getCell("E1").value).toBe("Q1");
    expect(ws1!.getCell("N1").value).toBe("Q9");
    expect(ws1!.getCell("T1").value).toBe("Q10");
    expect(ws1!.getCell("W1").value).toBe("Q12");

    // Verify Row 2 unique headings
    EXCEL_COLUMNS.forEach((col, i) => {
      expect(ws1!.getRow(2).getCell(i + 1).value).toBe(col.heading);
    });

    // Verify Row 3 (anonymous respondent)
    expect(ws1!.getCell("A3").value).toBe(1);
    expect(ws1!.getCell("B3").value).toBe(anonBody.submissionId);
    expect(String(ws1!.getCell("C3").value)).toContain("IST");
    expect(ws1!.getCell("D3").value).toBeNull();
    expect(ws1!.getCell("E3").value).toBe(
      "Other metropolitan city (please specify)",
    );
    expect(ws1!.getCell("F3").value).toBe("Kochi");
    expect(ws1!.getCell("M3").value).toBe(
      "Affordable price, Good taste and flavour, Hygiene and food quality",
    );
    expect(ws1!.getCell("N3").value).toBe(5);
    expect(ws1!.getCell("S3").value).toBe(5);
    expect(ws1!.getCell("T3").value).toBe("Other amount");
    expect(ws1!.getCell("U3").value).toBe(235);

    // Verify Row 4 (named respondent)
    expect(ws1!.getCell("A4").value).toBe(2);
    expect(ws1!.getCell("B4").value).toBe(namedBody.submissionId);
    expect(ws1!.getCell("D4").value).toBe("Aarav Sharma");
    expect(ws1!.getCell("E4").value).toBe("Hyderabad");
    expect(ws1!.getCell("F4").value).toBeNull();
    expect(ws1!.getCell("U4").value).toBeNull();

    // 9. Submit a 3rd response and re-download Excel to confirm updated workbook
    const thirdRes = await submitSurveyPOST(
      new Request("http://localhost/api/survey/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.5",
        },
        body: JSON.stringify(
          makeValidPayload({
            name: "=HYPERLINK(\"http://bad\")", // test Excel formula neutralization
            q1: "C",
          }),
        ),
      }),
    );
    expect(thirdRes.status).toBe(201);
    const thirdBody = (await thirdRes.json()) as { submissionId: string };

    const excelRes2 = await adminExportGET();
    expect(excelRes2.status).toBe(200);
    const ab2 = await excelRes2.arrayBuffer();
    const wb2 = new ExcelJS.Workbook();
    await wb2.xlsx.load(ab2);
    const ws2 = wb2.getWorksheet(EXCEL_SHEET_NAME)!;

    expect(ws2.getCell("A5").value).toBe(3);
    expect(ws2.getCell("B5").value).toBe(thirdBody.submissionId);
    expect(ws2.getCell("D5").value).toBe("'=HYPERLINK(\"http://bad\")");
    expect(ws2.getCell("E5").value).toBe("Mumbai");

    // 10. Logout clears cookie
    const logoutRes = await adminLogoutPOST();
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.cookies.get("survey_admin_session")?.value).toBe("");
  });

  it("returns 503 when BLOB_READ_WRITE_TOKEN is missing without false success", async () => {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.VERCEL_OIDC_TOKEN;
    delete process.env.BLOB_STORE_ID;
    delete process.env.VERCEL;

    const res = await submitSurveyPOST(
      new Request("http://localhost/api/survey/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "10.0.0.99",
        },
        body: JSON.stringify(makeValidPayload()),
      }),
    );

    expect(res.status).toBe(503);
    const body = (await res.json()) as { ok?: boolean; error?: string };
    expect(body.ok).toBeUndefined();
    expect(body.error).toContain("Response storage is not configured");
    expect(mockStore.size).toBe(0);
  });

  it("supports custom-prefixed *_READ_WRITE_TOKEN and Vercel OIDC BLOB_STORE_ID configurations", async () => {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.VERCEL_OIDC_TOKEN;
    delete process.env.BLOB_STORE_ID;
    delete process.env.VERCEL;

    process.env.SURVEY_BLOB_READ_WRITE_TOKEN =
      "vercel_blob_rw_custom_prefix_token";

    try {
      const customPrefixRes = await submitSurveyPOST(
        new Request("http://localhost/api/survey/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "10.0.0.101",
          },
          body: JSON.stringify(makeValidPayload({ q1: "A" })),
        }),
      );
      expect(customPrefixRes.status).toBe(201);
      const customPrefixBody = (await customPrefixRes.json()) as {
        ok: boolean;
        submissionId: string;
      };
      expect(customPrefixBody.ok).toBe(true);
      expect(customPrefixBody.submissionId).toMatch(/^SUR-[0-9A-F]{8}$/);
    } finally {
      delete process.env.SURVEY_BLOB_READ_WRITE_TOKEN;
    }

    process.env.VERCEL = "1";
    process.env.BLOB_STORE_ID = "store_test123456";
    try {
      const oidcRes = await submitSurveyPOST(
        new Request("http://localhost/api/survey/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "10.0.0.102",
          },
          body: JSON.stringify(makeValidPayload({ q1: "D" })),
        }),
      );
      expect(oidcRes.status).toBe(201);
      const oidcBody = (await oidcRes.json()) as {
        ok: boolean;
        submissionId: string;
      };
      expect(oidcBody.ok).toBe(true);
      expect(mockStore.size).toBe(2);
    } finally {
      delete process.env.VERCEL;
      delete process.env.BLOB_STORE_ID;
    }
  });
});
