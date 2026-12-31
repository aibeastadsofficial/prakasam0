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
      meta: dataset.meta,
      refreshCommand: "npm run refresh-data",
      deploymentNote:
        "Vercel production functions use a read-only filesystem and bundle data/businesses.json directly. Run `npm run refresh-data` locally and redeploy to update production data.",
    });
  } catch (err) {
    return handleApiError(err, "GET /api/sync");
  }
}
