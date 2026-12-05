import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  BlobStorageConfigError,
  getSurveySummaryStats,
} from "@/lib/blob-storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const stats = await getSurveySummaryStats();
    return NextResponse.json(stats, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof BlobStorageConfigError) {
      return NextResponse.json(
        { error: "Private Vercel Blob storage is not configured." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("Failed to load survey summary statistics.");
    return NextResponse.json(
      { error: "Failed to retrieve summary statistics." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
