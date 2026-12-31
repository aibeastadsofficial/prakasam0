import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { queryDatasetBusinesses } from "@/lib/dataset";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const groupParam = searchParams.get("group");
    const group =
      groupParam === "jewellery" || groupParam === "clothing" || groupParam === "retail"
        ? groupParam
        : undefined;

    const hasPhoneParam = searchParams.get("hasPhone");
    const hasWebsiteParam = searchParams.get("hasWebsite");

    const data = queryDatasetBusinesses({
      q: searchParams.get("q") || undefined,
      mandal: searchParams.get("mandal") || undefined,
      category: searchParams.get("category") || undefined,
      group,
      town: searchParams.get("town") || undefined,
      pin: searchParams.get("pin") || undefined,
      hasPhone: hasPhoneParam === "true" || hasPhoneParam === "false" ? hasPhoneParam : undefined,
      hasWebsite:
        hasWebsiteParam === "true" || hasWebsiteParam === "false" ? hasWebsiteParam : undefined,
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 25),
    });

    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    return handleApiError(err, "GET /api/businesses");
  }
}
