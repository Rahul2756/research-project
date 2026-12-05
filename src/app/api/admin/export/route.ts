import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  BlobStorageConfigError,
  getAllSurveyResponses,
} from "@/lib/blob-storage";
import { generateSurveyExcelBuffer } from "@/lib/excel-export";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const responses = await getAllSurveyResponses();
    const buffer = await generateSurveyExcelBuffer(responses);
    const filename = "Survey_Responses.xlsx";

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof BlobStorageConfigError) {
      return NextResponse.json(
        { error: "Private Vercel Blob storage is not configured." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("Failed to generate Excel export.");
    return NextResponse.json(
      { error: "Failed to generate Excel workbook." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
