import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { queryDatasetBusinesses } from "@/lib/dataset";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function csvEscape(value: unknown): string {
  const str = value === null || value === undefined || value === "" ? "Not available" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") || "all";
    const format = searchParams.get("format") === "xlsx" ? "xlsx" : "csv";
    const mandal = searchParams.get("mandal") || undefined;
    const category = searchParams.get("category") || undefined;
    const idsParam = searchParams.get("ids");
    const idsFilter = idsParam ? new Set(idsParam.split(",").map((s) => s.trim()).filter(Boolean)) : null;

    const group =
      scope === "jewellery" || scope === "clothing" || scope === "retail"
        ? scope
        : undefined;

    const allBusinesses = [];
    let page = 1;
    while (page <= 30) {
      const res = queryDatasetBusinesses({
        mandal,
        category,
        group,
        exportEligible: "true",
        page,
        limit: 200,
      });
      allBusinesses.push(...res.businesses);
      if (page >= res.totalPages || res.businesses.length === 0) break;
      page++;
    }

    const filteredBusinesses = idsFilter
      ? allBusinesses.filter((b) => idsFilter.has(b.id))
      : allBusinesses;

    const rows: Array<Record<string, unknown>> = filteredBusinesses.map((b) => ({
      "Business Name": b.name,
      Category: b.category?.name || "Not available",
      "Phone Number": b.phone || "Not available",
      "WhatsApp Number": b.whatsapp || "Not available",
      Email: b.email || "Not available",
      Website: b.website || "Not available",
      "Full Address": b.address || "Not available",
      "Town or Village": b.town_or_village || "Not available",
      Mandal: b.mandal?.name || "Not available",
      "PIN Code": b.pin_code || "Not available",
      Latitude: b.latitude ?? "Not available",
      Longitude: b.longitude ?? "Not available",
      "Map Directions": b.google_maps_url || "Not available",
      "Opening Hours": b.opening_hours || "Not available",
      "Data Source": b.source,
      "Last Updated": b.last_updated,
    }));

    const filenameBase = `prakasam-${scope}-${new Date().toISOString().slice(0, 10)}`;
    const headers =
      rows.length > 0
        ? Object.keys(rows[0])
        : ["Business Name", "Category", "Mandal", "Data Source"];

    if (format === "xlsx") {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Prakasam Directory");
      sheet.addRow(headers);
      sheet.getRow(1).font = { bold: true };
      for (const row of rows) {
        sheet.addRow(headers.map((h) => row[h] ?? "Not available"));
      }
      const buffer = await workbook.xlsx.writeBuffer();
      return new NextResponse(Buffer.from(buffer), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="${filenameBase}.xlsx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const csvLines = [
      headers.map(csvEscape).join(","),
      ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(",")),
    ];

    return new NextResponse(csvLines.join("\r\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filenameBase}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err, "GET /api/export");
  }
}
