import { NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/category-map";

// PRD §7: GET /api/categories — 카테고리 목록 + 건수.
// 건수는 지역×카테고리 조합마다 원본 API를 호출해야 나오므로 MVP에서는 생략하고
// 고정 목록만 내려준다 (실제 API가 확정한 8개 값, PRD §6.3의 11개와 다름 — 채팅에서 설명함).
export async function GET() {
  const items = [
    { code: "전체", name: "전체" },
    ...CATEGORIES.map((name) => ({ code: name, name })),
  ];
  return NextResponse.json(items, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
