import crypto from "node:crypto";
import type { KcisaRestaurantRaw } from "@/lib/kcisa";
import type { Restaurant } from "@/types/restaurant";

// 2026-08-20 실제 응답으로 확인된 필드명 (areaNm=강남구, clNm=치킨으로 직접 호출해 검증함):
//   rstrNm       상호명 (예: "60계치킨")
//   rstrBhfNm    지점명 (예: "서울역삼점") — 같은 상호가 여러 지점으로 중복되므로 이름에 합쳐서 보여준다
//   rstrClNm     업종 분류 (요청 시 보낸 clNm과 동일한 값)
//   rstrRoadAddr 도로명주소
//   rstrLnbrAddr 지번주소 (PRD/초안이 가정했던 rstrLotAddr이 아니라 이 이름이 맞았다)
//   rstrLatPos / rstrLotPos  위도/경도
// 전화번호·영업시간에 해당하는 필드는 이 API 응답에 아예 없다 (문서 요약과 달리 확인됨).
// 그래서 tel/hours는 항상 null이며, 화면에는 "정보 없음"으로 표시한다.
export function normalizeRestaurant(raw: KcisaRestaurantRaw, category: string): Restaurant {
  const baseName = String(raw.rstrNm ?? "").trim();
  const branch = String(raw.rstrBhfNm ?? "").trim();
  const name = branch ? `${baseName} ${branch}` : baseName;
  const address = String(raw.rstrRoadAddr ?? raw.rstrLnbrAddr ?? "").trim();
  const lat = toFiniteNumber(raw.rstrLatPos);
  const lng = toFiniteNumber(raw.rstrLotPos);

  return {
    id: hashId(baseName, branch, address),
    name,
    category: String(raw.rstrClNm ?? category),
    address,
    tel: null,
    hours: null,
    lat,
    lng,
  };
}

function toFiniteNumber(value: unknown): number | null {
  const n = Number(value);
  return Number.isFinite(n) && n !== 0 ? n : null;
}

function hashId(name: string, branch: string, address: string): string {
  return crypto.createHash("sha1").update(`${name}|${branch}|${address}`).digest("hex").slice(0, 16);
}
