import { XMLParser } from "fast-xml-parser";

// 문화체육관광부 문화공공데이터광장 "전국 맛집업체 정보" API (API_CNV_063).
// 서버 장애로 실제 호출 응답을 아직 못 봤다. 아래 파싱 로직은 KCISA 공통 응답 규격
// (response.header / response.body.items.item[]) 문서와 공식 설명 페이지 요약을 근거로
// 작성했으므로, 실제 응답을 받으면 반드시 다시 검증해야 한다.
const ENDPOINT = "https://api.kcisa.kr/openapi/API_CNV_063/request";

export class KcisaApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "KcisaApiError";
    this.status = status;
  }
}

export interface KcisaRestaurantRaw {
  [key: string]: unknown;
}

export interface KcisaListResult {
  items: KcisaRestaurantRaw[];
  totalCount: number;
}

interface FetchParams {
  areaNm: string;
  clNm: string;
  numOfRows: number;
  pageNo: number;
}

const xmlParser = new XMLParser({ ignoreAttributes: false, trimValues: true });

export async function fetchRestaurantsFromKcisa(
  params: FetchParams
): Promise<KcisaListResult> {
  const serviceKey = process.env.KCISA_SERVICE_KEY;
  if (!serviceKey) {
    throw new KcisaApiError(
      "KCISA_SERVICE_KEY 환경변수가 설정되어 있지 않습니다. .env.local을 확인하세요."
    );
  }

  const url = new URL(ENDPOINT);
  url.searchParams.set("serviceKey", serviceKey);
  url.searchParams.set("numOfRows", String(params.numOfRows));
  url.searchParams.set("pageNo", String(params.pageNo));
  url.searchParams.set("areaNm", params.areaNm);
  url.searchParams.set("clNm", params.clNm);

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15000),
    });
  } catch (err) {
    throw new KcisaApiError(
      `문화공공데이터광장 API 호출에 실패했습니다: ${(err as Error).message}`
    );
  }

  const text = await res.text();
  if (!res.ok) {
    throw new KcisaApiError(
      `문화공공데이터광장 API가 오류를 반환했습니다 (HTTP ${res.status}): ${text.slice(0, 300)}`,
      res.status
    );
  }

  return parseResponse(text);
}

function parseResponse(text: string): KcisaListResult {
  const trimmed = text.trim();
  const looksLikeXml = trimmed.startsWith("<");

  let parsed: Record<string, unknown>;
  try {
    parsed = looksLikeXml ? xmlParser.parse(trimmed) : JSON.parse(trimmed);
  } catch (err) {
    throw new KcisaApiError(
      `API 응답을 ${looksLikeXml ? "XML" : "JSON"}으로 해석하지 못했습니다: ${(err as Error).message}`
    );
  }

  const response = parsed?.response as Record<string, unknown> | undefined;
  const body = response?.body as Record<string, unknown> | undefined;

  if (!body) {
    throw new KcisaApiError(
      "API 응답 구조가 예상(response.body)과 다릅니다. lib/kcisa.ts의 parseResponse를 실제 응답에 맞춰 수정해야 합니다."
    );
  }

  const itemsField = body.items as Record<string, unknown> | undefined;
  const rawItem = itemsField?.item;
  const items: KcisaRestaurantRaw[] = !rawItem
    ? []
    : Array.isArray(rawItem)
      ? (rawItem as KcisaRestaurantRaw[])
      : [rawItem as KcisaRestaurantRaw];

  return {
    items,
    totalCount: Number(body.totalCount ?? items.length),
  };
}
