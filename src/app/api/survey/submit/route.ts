import { NextResponse } from "next/server";
import {
  BlobStorageConfigError,
  saveSurveyResponse,
} from "@/lib/blob-storage";
import { checkRateLimit, getTransientClientKey } from "@/lib/rate-limit";
import { validateSurveySubmission } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const clientKey = getTransientClientKey(request, "survey-submit");
  const rate = checkRateLimit(clientKey, 25, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many submissions from this network in a short time. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request format. Please try submitting again." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const validation = validateSurveySubmission(body);
  if (!validation.ok) {
    return NextResponse.json(
      {
        error: validation.spamDetected
          ? "Submission could not be accepted."
          : "Please complete all required questions before submitting.",
        fieldErrors: validation.spamDetected ? {} : validation.errors,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const saved = await saveSurveyResponse(validation.data);
    return NextResponse.json(
      {
        ok: true,
        submissionId: saved.submissionId,
        submittedAt: saved.submittedAt,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof BlobStorageConfigError) {
      console.error("Survey storage configuration error:", error.message);
      return NextResponse.json(
        {
          error:
            "Response storage is not configured on the server. Your answers have been preserved—please contact the survey administrator or try again later.",
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    console.error(
      "Failed to save survey response to private Blob storage:",
      error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error",
    );
    return NextResponse.json(
      {
        error:
          "We could not save your response due to a temporary storage error. Your answers are still here—please try submitting again.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
