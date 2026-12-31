import { NextResponse } from "next/server";
import { PRAKASAM_MANDALS } from "@/data/prakasam-mandals";
import { handleApiError } from "@/lib/api-error";
import { computeDatasetStats } from "@/lib/dataset";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const stats = computeDatasetStats();
    const staticBySlug = new Map(PRAKASAM_MANDALS.map((m) => [m.slug, m]));

    const mandals = stats.mandal_counts.map((m) => {
      const staticMandal = staticBySlug.get(m.slug);
      const townEntries = stats.town_counts
        .filter((t) => t.mandal_slug === m.slug)
        .map((t) => ({
          id: `${m.slug}:${t.town}`,
          name: `${t.town} (${t.business_count})`,
          location_type: "locality",
          pin_code: staticMandal?.primaryPinCodes[0] || null,
        }));

      return {
        ...m,
        locations:
          townEntries.length > 0
            ? townEntries
            : (staticMandal?.majorLocalities || []).map((loc) => ({
                id: `${m.slug}:${loc}`,
                name: loc,
                location_type: "locality",
                pin_code: staticMandal?.primaryPinCodes[0] || null,
              })),
      };
    });

    return NextResponse.json({ ok: true, mandals });
  } catch (err) {
    return handleApiError(err, "GET /api/mandals");
  }
}
