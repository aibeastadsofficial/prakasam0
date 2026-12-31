import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { queryDatasetBusinesses } from "@/lib/dataset";
import { parseSearchQuery } from "@/lib/search-parser";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawQ = (searchParams.get("q") || "").trim();
    const parsed = parseSearchQuery(rawQ);

    const mandal = searchParams.get("mandal") || parsed.mandalSlug;
    const category = searchParams.get("category") || parsed.categorySlug;
    const groupParam = searchParams.get("group");
    const group =
      groupParam === "jewellery" || groupParam === "clothing" || groupParam === "retail"
        ? groupParam
        : parsed.group;
    const hasPhone =
      (searchParams.get("hasPhone") as "true" | "false" | null) || parsed.hasPhone;
    const hasWebsite =
      (searchParams.get("hasWebsite") as "true" | "false" | null) || parsed.hasWebsite;
    const pin = searchParams.get("pin") || parsed.pinCode;
    const town = searchParams.get("town") || undefined;

    if (parsed.excludedLocationMention && !mandal) {
      return NextResponse.json({
        ok: true,
        businesses: [],
        total: 0,
        page: 1,
        limit: 25,
        totalPages: 0,
        parsedIntent: parsed,
        boundaryNotice: `"${parsed.excludedLocationMention}" is outside the current official Prakasam District boundary (28 mandals across Ongole, Kandukur, and Addanki divisions) and is excluded.`,
      });
    }

    const results = queryDatasetBusinesses({
      q: parsed.remainingText || undefined,
      mandal,
      category,
      group,
      town,
      pin,
      hasPhone: hasPhone || undefined,
      hasWebsite: hasWebsite || undefined,
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 25),
    });

    return NextResponse.json({
      ok: true,
      ...results,
      parsedIntent: parsed,
      boundaryNotice: null,
    });
  } catch (err) {
    return handleApiError(err, "GET /api/search");
  }
}
