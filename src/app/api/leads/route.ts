import { NextResponse } from "next/server";
import { LEAD_STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return NextResponse.json({
    ok: true,
    mode: "stateless-client-crm",
    statuses: LEAD_STATUSES,
    message:
      "Leads are managed client-side alongside the bundled Prakasam District dataset (no Supabase login required).",
  });
}
