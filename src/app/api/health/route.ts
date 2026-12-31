import { NextResponse } from "next/server";
import { computeDatasetStats, loadBundledDataset } from "@/lib/dataset";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const startedAt = Date.now();
  try {
    const dataset = loadBundledDataset();
    const stats = computeDatasetStats();

    return NextResponse.json({
      ok: true,
      status: "healthy",
      configured: true,
      storageMode: "Bundled Static Dataset (data/businesses.json)",
      latencyMs: Date.now() - startedAt,
      counts: {
        mandals: stats.mandal_counts.length,
        categories: stats.category_counts.length,
        businesses: stats.total_businesses,
      },
      meta: dataset.meta,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        status: "dataset_error",
        configured: false,
        latencyMs: Date.now() - startedAt,
        error: err instanceof Error ? err.message : "Failed to load bundled dataset",
        instructions: [
          "1. Run `npm run refresh-data` locally to fetch OpenStreetMap records into data/businesses.json.",
          "2. Commit data/businesses.json and redeploy to Vercel.",
        ],
      },
      { status: 503 }
    );
  }
}
