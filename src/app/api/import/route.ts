import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { loadBundledDataset } from "@/lib/dataset";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const dataset = loadBundledDataset();
    return NextResponse.json({
      ok: true,
      mode: "bundled-json",
      last_updated: dataset.meta.last_updated,
      total_businesses: dataset.businesses.length,
      refreshCommand: "npm run refresh-data",
    });
  } catch (err) {
    return handleApiError(err, "GET /api/import");
  }
}
