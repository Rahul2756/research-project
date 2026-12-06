import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import {
  get,
  list,
  put,
  type ListBlobResult,
  type ListBlobResultBlob,
} from "@vercel/blob";
import { generateSurveyExcelBuffer } from "./excel-export";
import type { StoredSurveyResponse } from "./survey-schema";
import type { ValidatedSurveyInput } from "./validation";

export const SURVEY_BLOB_PREFIX = "survey-responses/";

const LOCAL_RESPONSES_DIR = path.join(
  process.cwd(),
  ".local-survey-responses",
);
const LOCAL_EXCEL_FILE = path.join(
  process.cwd(),
  "src",
  "lib",
  "Survey data.xlsx",
);

export class BlobStorageConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BlobStorageConfigError";
  }
}

export function getBlobToken(): string | undefined {
  const direct = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (direct) return direct;

  for (const [key, value] of Object.entries(process.env)) {
    if (
      key.endsWith("_READ_WRITE_TOKEN") &&
      typeof value === "string" &&
      value.trim().startsWith("vercel_blob_rw_")
    ) {
      return value.trim();
    }
  }
  return undefined;
}

export function getBlobStoreId(): string | undefined {
  const direct = process.env.BLOB_STORE_ID?.trim();
  if (direct) return direct;

  for (const [key, value] of Object.entries(process.env)) {
    if (
      key.endsWith("_STORE_ID") &&
      typeof value === "string" &&
      value.trim().startsWith("store_")
    ) {
      return value.trim();
    }
  }
  return undefined;
}

export function isBlobConfigured(): boolean {
  if (getBlobToken()) {
    return true;
  }
  const storeId = getBlobStoreId();
  if (!storeId) {
    return false;
  }
  return Boolean(
    process.env.VERCEL_OIDC_TOKEN?.trim() || process.env.VERCEL === "1",
  );
}

function getBlobAuthOptions(): { token?: string; storeId?: string } {
  const token = getBlobToken();
  if (token) {
    return { token };
  }
  const storeId = getBlobStoreId();
  if (storeId) {
    return { storeId };
  }
  return {};
}

function isMissingBlobCredentialsError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    msg.includes("no blob credentials found") ||
    msg.includes("no read-write token found") ||
    msg.includes("blob_read_write_token")
  );
}

export function isLocalExcelStorageEnabled(): boolean {
  return (
    process.env.LOCAL_EXCEL_STORAGE === "true" &&
    !process.env.VERCEL &&
    process.env.NODE_ENV !== "test"
  );
}

function assertStorageConfigured(): "blob" | "local" {
  if (isBlobConfigured()) {
    return "blob";
  }
  if (isLocalExcelStorageEnabled()) {
    return "local";
  }
  throw new BlobStorageConfigError(
    "Private Vercel Blob storage is not configured (missing BLOB_READ_WRITE_TOKEN).",
  );
}

export function generateSubmissionId(): string {
  const hex = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `SUR-${hex}`;
}

export function buildSubmissionPathname(submissionId: string): string {
  return `${SURVEY_BLOB_PREFIX}${submissionId}.json`;
}

async function readAllLocalResponses(): Promise<StoredSurveyResponse[]> {
  try {
    const entries = await fs.readdir(LOCAL_RESPONSES_DIR, {
      withFileTypes: true,
    });
    const jsonFiles = entries
      .filter((e) => e.isFile() && e.name.endsWith(".json"))
      .map((e) => path.join(LOCAL_RESPONSES_DIR, e.name));

    const results: StoredSurveyResponse[] = [];
    for (const filePath of jsonFiles) {
      try {
        const raw = await fs.readFile(filePath, "utf8");
        const parsed = JSON.parse(raw) as StoredSurveyResponse;
        if (parsed && parsed.submissionId && parsed.answers) {
          results.push(parsed);
        }
      } catch {
        // Ignore unreadable or malformed local JSON files.
      }
    }
    return results;
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function syncLocalExcelFile(): Promise<void> {
  const responses = await readAllLocalResponses();
  const buffer = await generateSurveyExcelBuffer(responses);
  await fs.mkdir(path.dirname(LOCAL_EXCEL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_EXCEL_FILE, buffer);
}

async function saveLocalSurveyResponse(
  validated: ValidatedSurveyInput,
): Promise<{ submissionId: string; submittedAt: string }> {
  await fs.mkdir(LOCAL_RESPONSES_DIR, { recursive: true });

  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const submissionId = generateSubmissionId();
    const submittedAt = new Date().toISOString();
    const filePath = path.join(LOCAL_RESPONSES_DIR, `${submissionId}.json`);

    const record: StoredSurveyResponse = {
      schemaVersion: 1,
      submissionId,
      submittedAt,
      name: validated.name,
      answers: validated.answers,
    };

    try {
      await fs.writeFile(filePath, JSON.stringify(record, null, 2), {
        encoding: "utf8",
        flag: "wx",
      });

      try {
        await syncLocalExcelFile();
      } catch (excelError) {
        console.warn(
          "Saved JSON response locally, but could not update src/lib/Survey data.xlsx (is it open in Excel?):",
          excelError instanceof Error ? excelError.message : excelError,
        );
      }

      return { submissionId, submittedAt };
    } catch (error) {
      lastError = error;
      if ((error as NodeJS.ErrnoException)?.code !== "EEXIST" || attempt === maxAttempts) {
        throw error;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to save local survey response.");
}

/**
 * Saves one validated survey response as an immutable private JSON record.
 * Never overwrites an existing respondent record.
 */
export async function saveSurveyResponse(
  validated: ValidatedSurveyInput,
): Promise<{ submissionId: string; submittedAt: string }> {
  const mode = assertStorageConfigured();
  if (mode === "local") {
    return saveLocalSurveyResponse(validated);
  }

  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const submissionId = generateSubmissionId();
    const submittedAt = new Date().toISOString();
    const pathname = buildSubmissionPathname(submissionId);

    const record: StoredSurveyResponse = {
      schemaVersion: 1,
      submissionId,
      submittedAt,
      name: validated.name,
      answers: validated.answers,
    };

    try {
      const authOpts = getBlobAuthOptions();
      const result = await put(pathname, JSON.stringify(record, null, 2), {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: "application/json; charset=utf-8",
        ...authOpts,
      });

      if (!result || !result.pathname) {
        throw new Error("Vercel Blob did not return a stored pathname.");
      }

      return { submissionId, submittedAt };
    } catch (error) {
      if (isMissingBlobCredentialsError(error)) {
        throw new BlobStorageConfigError(
          "Private Vercel Blob storage is not configured (missing valid Blob credentials).",
        );
      }
      lastError = error;
      const msg = error instanceof Error ? error.message.toLowerCase() : "";
      const isConflict =
        msg.includes("already exists") || msg.includes("precondition");
      if (!isConflict || attempt === maxAttempts) {
        throw error;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to save survey response.");
}

/**
 * Lists all response blob entries using cursor pagination so no submissions
 * are missed when total records exceed a single page.
 */
export async function listAllResponseBlobs(): Promise<ListBlobResultBlob[]> {
  assertStorageConfigured();

  const authOpts = getBlobAuthOptions();
  const allBlobs: ListBlobResultBlob[] = [];
  let cursor: string | undefined = undefined;

  do {
    let page: ListBlobResult;
    try {
      page = await list({
        prefix: SURVEY_BLOB_PREFIX,
        limit: 1000,
        cursor,
        ...authOpts,
      });
    } catch (error) {
      if (isMissingBlobCredentialsError(error)) {
        throw new BlobStorageConfigError(
          "Private Vercel Blob storage is not configured (missing valid Blob credentials).",
        );
      }
      throw error;
    }

    for (const blob of page.blobs) {
      if (blob.pathname.endsWith(".json")) {
        allBlobs.push(blob);
      }
    }

    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return allBlobs;
}

async function fetchStoredResponseByPathname(
  pathname: string,
): Promise<StoredSurveyResponse | null> {
  const authOpts = getBlobAuthOptions();
  let result;
  try {
    result = await get(pathname, {
      access: "private",
      useCache: false,
      ...authOpts,
    });
  } catch (error) {
    if (isMissingBlobCredentialsError(error)) {
      throw new BlobStorageConfigError(
        "Private Vercel Blob storage is not configured (missing valid Blob credentials).",
      );
    }
    throw error;
  }

  if (!result || result.statusCode !== 200 || !result.stream) {
    return null;
  }

  const text = await new Response(result.stream).text();
  const parsed = JSON.parse(text) as StoredSurveyResponse;
  if (!parsed || !parsed.submissionId || !parsed.answers) {
    return null;
  }
  return parsed;
}

/**
 * Retrieves every stored survey submission from private Vercel Blob storage
 * (or local response store when LOCAL_EXCEL_STORAGE=true).
 */
export async function getAllSurveyResponses(): Promise<StoredSurveyResponse[]> {
  const mode = assertStorageConfigured();
  if (mode === "local") {
    return readAllLocalResponses();
  }

  const blobs = await listAllResponseBlobs();
  if (blobs.length === 0) return [];

  const responses: StoredSurveyResponse[] = [];
  const batchSize = 15;

  for (let i = 0; i < blobs.length; i += batchSize) {
    const batch = blobs.slice(i, i + batchSize);
    const settled = await Promise.all(
      batch.map((blob) => fetchStoredResponseByPathname(blob.pathname)),
    );
    for (const item of settled) {
      if (item) responses.push(item);
    }
  }

  return responses;
}

export interface SurveySummaryStats {
  totalResponses: number;
  firstSubmissionAt: string | null;
  latestSubmissionAt: string | null;
}

/**
 * Returns aggregate summary counts and boundary timestamps for the admin dashboard
 * without exposing individual respondent records.
 */
export async function getSurveySummaryStats(): Promise<SurveySummaryStats> {
  const mode = assertStorageConfigured();
  if (mode === "local") {
    const responses = await readAllLocalResponses();
    if (responses.length === 0) {
      return {
        totalResponses: 0,
        firstSubmissionAt: null,
        latestSubmissionAt: null,
      };
    }
    const sorted = [...responses].sort(
      (a, b) =>
        new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime(),
    );
    return {
      totalResponses: sorted.length,
      firstSubmissionAt: sorted[0].submittedAt,
      latestSubmissionAt: sorted[sorted.length - 1].submittedAt,
    };
  }

  const blobs = await listAllResponseBlobs();
  if (blobs.length === 0) {
    return {
      totalResponses: 0,
      firstSubmissionAt: null,
      latestSubmissionAt: null,
    };
  }

  const sortedByUpload = [...blobs].sort(
    (a, b) =>
      new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime(),
  );

  const earliestBlob = sortedByUpload[0];
  const latestBlob = sortedByUpload[sortedByUpload.length - 1];

  const [earliestRecord, latestRecord] = await Promise.all([
    fetchStoredResponseByPathname(earliestBlob.pathname).catch(() => null),
    earliestBlob.pathname === latestBlob.pathname
      ? Promise.resolve(null)
      : fetchStoredResponseByPathname(latestBlob.pathname).catch(() => null),
  ]);

  const firstSubmissionAt =
    earliestRecord?.submittedAt ?? new Date(earliestBlob.uploadedAt).toISOString();
  const latestSubmissionAt =
    (earliestBlob.pathname === latestBlob.pathname
      ? firstSubmissionAt
      : latestRecord?.submittedAt) ??
    new Date(latestBlob.uploadedAt).toISOString();

  return {
    totalResponses: blobs.length,
    firstSubmissionAt,
    latestSubmissionAt,
  };
}
