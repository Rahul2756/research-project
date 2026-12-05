import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import {
  BlobStorageConfigError,
  getSurveySummaryStats,
  type SurveySummaryStats,
} from "@/lib/blob-storage";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let initialStats: SurveySummaryStats | null = null;
  let initialError: string | null = null;

  try {
    initialStats = await getSurveySummaryStats();
  } catch (error) {
    if (error instanceof BlobStorageConfigError) {
      initialError =
        "Private Vercel Blob storage is not configured (missing BLOB_READ_WRITE_TOKEN).";
    } else {
      initialError = "Unable to load response summary from storage.";
    }
  }

  return (
    <AdminDashboardClient
      initialStats={initialStats}
      initialError={initialError}
      adminUsername={session.u}
    />
  );
}
