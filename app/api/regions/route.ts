import { NextResponse } from "next/server";
import { REGIONS } from "@/lib/regions";

// PRD §7: GET /api/regions — 시·도 목록 [{code, name}]
export async function GET() {
  const regions = Object.keys(REGIONS).map((name) => ({ code: name, name }));
  return NextResponse.json(regions, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
