import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getDatasetBusinessById } from "@/lib/dataset";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const business = getDatasetBusinessById(id);

    if (!business) {
      return NextResponse.json({ ok: false, error: "Business not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, business });
  } catch (err) {
    return handleApiError(err, "GET /api/businesses/[id]");
  }
}
