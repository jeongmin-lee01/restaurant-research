import { NextRequest, NextResponse } from "next/server";
import { getRestaurantById } from "@/lib/cache";

// PRD §7: GET /api/restaurants/{id} — 단건 상세.
// DB가 없는 MVP라, 목록 조회에서 캐시에 담긴 항목만 상세 조회가 된다.
// (즉 목록을 한 번도 안 불러온 id로 바로 접근하면 404 — 알려진 제한사항.)
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const restaurant = getRestaurantById(id);

  if (!restaurant) {
    return NextResponse.json(
      {
        error: {
          code: "NOT_FOUND",
          message: "해당 식당 정보를 찾을 수 없습니다. 목록에서 다시 선택해주세요.",
        },
      },
      { status: 404 }
    );
  }

  return NextResponse.json(restaurant, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
