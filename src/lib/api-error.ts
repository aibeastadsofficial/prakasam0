import { NextResponse } from "next/server";
import { DatasetLoadError } from "@/lib/dataset";

export function handleApiError(err: unknown, context: string) {
  const message = err instanceof Error ? err.message : "Unexpected server error";
  console.error(`[API:${context}]`, message);

  if (err instanceof DatasetLoadError) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error: message,
        instructions:
          "Run `npm run refresh-data` locally to generate data/businesses.json and redeploy to Vercel.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      configured: true,
      error: `${context}: ${message}`,
    },
    { status: 500 }
  );
}
