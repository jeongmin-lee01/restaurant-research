import { NextRequest, NextResponse } from "next/server";
import { REGIONS } from "@/lib/regions";

// PRD §7: GET /api/regions/{sidoCode}/districts — 시·군·구 목록 [{code, name, count}]
// count(해당 지역 식당 수)는 실시간으로 계산하려면 원본 API를 구·군마다 여러 번 호출해야 해서
// MVP에서는 생략했다. 목록 화면에서는 count 없이도 동작한다.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ sidoCode: string }> }
) {
  const { sidoCode } = await params;
  const decoded = decodeURIComponent(sidoCode);
  const districts = REGIONS[decoded];

  if (!districts) {
    return NextResponse.json(
      { error: { code: "INVALID_SIDO", message: "존재하지 않는 시·도입니다." } },
      { status: 404 }
    );
  }

  const items = districts.map((name) => ({ code: name, name }));
  return NextResponse.json(items, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
