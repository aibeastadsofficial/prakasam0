import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { computeDatasetStats } from "@/lib/dataset";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const stats = computeDatasetStats();
    return NextResponse.json({ ok: true, stats, fetchedAt: new Date().toISOString() });
  } catch (err) {
    return handleApiError(err, "GET /api/stats");
  }
}
