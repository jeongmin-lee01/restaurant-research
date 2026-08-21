import { NextRequest, NextResponse } from "next/server";
import { fetchRestaurantsFromKcisa, KcisaApiError } from "@/lib/kcisa";
import { normalizeRestaurant } from "@/lib/normalize";
import { getCached, setCached, indexRestaurants } from "@/lib/cache";
import { CATEGORIES } from "@/lib/category-map";
import { isValidSido, isValidDistrict } from "@/lib/regions";
import type { Restaurant, RestaurantListResponse } from "@/types/restaurant";

// PRD §7: GET /api/restaurants — sido(필수), sigungu, category, q, page, size, sort
// 원본 API(areaNm, clNm 둘 다 필수)를 우리가 대신 감싸서, 카테고리 "전체" 선택도
// 가능하게 만든다: 8개 카테고리를 병렬로 호출해 합친 뒤 우리가 직접 페이지네이션한다.
// 매 호출 결과는 24시간 메모리 캐시에 저장해 원본 API 일일 호출 한도(1,000건)를 아낀다.
const UPSTREAM_ROWS = 100;

async function fetchOneCategory(areaNm: string, category: string): Promise<Restaurant[]> {
  const cacheKey = `restaurants:${areaNm}:${category}`;
  const cached = getCached<Restaurant[]>(cacheKey);
  if (cached) return cached;

  const result = await fetchRestaurantsFromKcisa({
    areaNm,
    clNm: category,
    numOfRows: UPSTREAM_ROWS,
    pageNo: 1,
  });
  const items = result.items
    .map((raw) => normalizeRestaurant(raw, category))
    .filter((r) => r.name.length > 0);

  setCached(cacheKey, items);
  indexRestaurants(items);
  return items;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sido = searchParams.get("sido");
  const sigungu = searchParams.get("sigungu");
  const category = searchParams.get("category")?.trim() || "전체";
  const q = searchParams.get("q")?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const size = Math.min(100, Math.max(1, Number(searchParams.get("size") ?? "20") || 20));

  if (!sido || !isValidSido(sido)) {
    return NextResponse.json(
      { error: { code: "INVALID_SIDO", message: "sido 파라미터가 필요합니다." } },
      { status: 400 }
    );
  }
  if (sigungu && !isValidDistrict(sido, sigungu)) {
    return NextResponse.json(
      { error: { code: "INVALID_SIGUNGU", message: "해당 시·도에 속하지 않는 시·군·구입니다." } },
      { status: 400 }
    );
  }

  // 원본 API의 areaNm은 자유 텍스트 지역명(최소 2글자)이라, 시·군·구가 없으면(세종처럼
  // 하위 시·군·구가 아예 없거나, 빈 문자열로 넘어온 경우 포함) 시·도명을 대신 쓴다.
  const areaNm = sigungu || sido;
  const categories = category === "전체" ? [...CATEGORIES] : [category];

  try {
    const lists = await Promise.all(categories.map((c) => fetchOneCategory(areaNm, c)));
    let merged = lists.flat();
    if (q) merged = merged.filter((r) => r.name.includes(q));

    const totalCount = merged.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / size));
    const start = (page - 1) * size;
    const items = merged.slice(start, start + size);

    const body: RestaurantListResponse = { items, page, size, totalCount, totalPages };
    return NextResponse.json(body, {
      headers: { "Cache-Control": "public, max-age=3600" },
    });
  } catch (err) {
    const message =
      err instanceof KcisaApiError ? err.message : "알 수 없는 오류가 발생했습니다.";
    return NextResponse.json(
      { error: { code: "UPSTREAM_ERROR", message } },
      { status: 502 }
    );
  }
}
