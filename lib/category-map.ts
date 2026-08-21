// PRD §6.3은 11개 카테고리(한식/중식/일식/양식/고기·구이/해산물/분식/아시아·기타/
// 카페·디저트/주류/기타)를 가정했지만, 실제 문화체육관광부 API 문서(openapiView id=603)를
// 확인한 결과 clNm 파라미터가 받는 값은 아래 8개뿐이었다 (2026-08-20 문서 조회 기준,
// 서버 장애로 실제 호출 응답으로는 아직 검증 못 함).
// 이 목록과 PRD §6.3이 다르다는 점을 반드시 사용자에게 알려야 한다.
export const CATEGORIES = [
  "한식",
  "분식",
  "치킨",
  "아시아음식",
  "양식",
  "패스트푸드",
  "뷔페",
  "퓨전",
] as const;

export type Category = (typeof CATEGORIES)[number];

export function isValidCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}
