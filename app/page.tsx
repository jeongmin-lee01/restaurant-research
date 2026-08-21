"use client";

import { useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import SearchScreen from "@/components/SearchScreen";
import ResultScreen from "@/components/ResultScreen";
import DetailSheet from "@/components/DetailSheet";
import Footer from "@/components/Footer";
import type { Restaurant, RestaurantListResponse, ApiErrorResponse } from "@/types/restaurant";

interface Option {
  code: string;
  name: string;
}

interface SearchParams {
  sido: string;
  gu: string;
  category: string;
  q: string;
  page: number;
}

const PAGE_SIZE = 20;

export default function Home() {
  const [screen, setScreen] = useState<"search" | "result">("search");

  const [sidoOptions, setSidoOptions] = useState<Option[]>([]);
  const [districtOptions, setDistrictOptions] = useState<Option[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);

  const [sido, setSido] = useState("");
  const [gu, setGu] = useState("");
  const [category, setCategory] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  // FR-02 예외(PRD §6.2): 세종특별자치시처럼 하위 시·군·구가 없는 시·도인지 여부.
  // 검색 화면에서 시·도를 고른 뒤 시·군·구 목록을 받아봐야 알 수 있어서 별도 상태로 둔다.
  const [districtsFetched, setDistrictsFetched] = useState(false);

  const [items, setItems] = useState<Restaurant[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<Restaurant | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const keywordTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSearchRef = useRef<SearchParams | null>(null);

  // FR-01 전제: 시·도 목록/카테고리 목록을 우리 서버(/api/regions, /api/categories)에서 받아온다.
  useEffect(() => {
    fetch("/api/regions")
      .then((res) => res.json())
      .then(setSidoOptions)
      .catch(() => setSidoOptions([]));
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategoryOptions)
      .catch(() => setCategoryOptions([]));
  }, []);

  async function loadDistricts(sidoCode: string): Promise<Option[]> {
    try {
      const res = await fetch(`/api/regions/${encodeURIComponent(sidoCode)}/districts`);
      if (!res.ok) return [];
      return (await res.json()) as Option[];
    } catch {
      return [];
    }
  }

  async function runSearch(params: SearchParams) {
    lastSearchRef.current = params;
    setLoading(true);
    setError(null);
    try {
      const url = new URL("/api/restaurants", window.location.origin);
      url.searchParams.set("sido", params.sido);
      url.searchParams.set("sigungu", params.gu);
      url.searchParams.set("category", params.category);
      if (params.q) url.searchParams.set("q", params.q);
      url.searchParams.set("page", String(params.page));
      url.searchParams.set("size", String(PAGE_SIZE));

      const res = await fetch(url.toString());
      const body = await res.json();

      if (!res.ok) {
        const message =
          (body as ApiErrorResponse).error?.message ?? "알 수 없는 오류가 발생했습니다.";
        setError(message);
        setItems([]);
        return;
      }

      const data = body as RestaurantListResponse;
      setItems(data.items);
      setPage(data.page);
      setTotalPages(data.totalPages);
      setTotalCount(data.totalCount);
    } catch (err) {
      setError((err as Error).message || "네트워크 오류가 발생했습니다.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  // ----- 화면 1(검색 화면) -----
  // FR-01: 시·도 선택 시 시·군·구 목록 로드, 하위 선택값 초기화
  async function handleSidoChangeOnSearch(value: string) {
    setSido(value);
    setGu("");
    setCategory("");
    setDistrictsFetched(false);
    setDistrictOptions([]);
    if (!value) return;
    const list = await loadDistricts(value);
    setDistrictOptions(list);
    setDistrictsFetched(true);
  }

  // FR-02: 시·군·구 미선택 시 카테고리 비활성화는 SearchScreen이 disabled로 처리한다.
  // (단, 세종특별자치시처럼 하위 시·군·구가 없는 지역은 noDistrictsForSido로 예외 처리한다.)
  function handleGuChangeOnSearch(value: string) {
    setGu(value);
    setCategory("");
  }

  function handleCategoryChangeOnSearch(value: string) {
    setCategory(value);
  }

  const noDistrictsForSido = Boolean(sido) && districtsFetched && districtOptions.length === 0;

  function handleSubmit() {
    if (!sido || !category) return;
    if (!gu && !noDistrictsForSido) return;
    setScreen("result");
    setKeywordInput("");
    runSearch({ sido, gu: noDistrictsForSido ? "" : gu, category, q: "", page: 1 });
  }

  // ----- 화면 2(결과 화면) -----
  // FR-04: 필터를 바꾸면 별도 버튼 없이 즉시 다시 조회한다.
  async function handleSidoChangeOnResult(value: string) {
    setSido(value);
    const list = await loadDistricts(value);
    setDistrictOptions(list);
    setDistrictsFetched(true);
    // 세종특별자치시처럼 하위 시·군·구가 없으면 gu는 빈 값으로 두고, 서버가 시·도명으로 대신 조회한다.
    const nextGu = list.length > 0 ? list[0].code : "";
    setGu(nextGu);
    setKeywordInput("");
    runSearch({ sido: value, gu: nextGu, category, q: "", page: 1 });
  }

  function handleGuChangeOnResult(value: string) {
    setGu(value);
    setKeywordInput("");
    runSearch({ sido, gu: value, category, q: "", page: 1 });
  }

  function handleCategoryChangeOnResult(value: string) {
    setCategory(value);
    setKeywordInput("");
    runSearch({ sido, gu, category: value, q: "", page: 1 });
  }

  // FR-11: 상호명 키워드 필터, 디바운스 300ms
  function handleKeywordChange(value: string) {
    setKeywordInput(value);
    if (keywordTimer.current) clearTimeout(keywordTimer.current);
    keywordTimer.current = setTimeout(() => {
      runSearch({ sido, gu, category, q: value, page: 1 });
    }, 300);
  }

  // FR-09: 결과 0건일 때 "전체로 다시 보기" 제안
  function handleBroaden() {
    setCategory("전체");
    setKeywordInput("");
    runSearch({ sido, gu, category: "전체", q: "", page: 1 });
  }

  // FR-07: 페이지네이션
  function handlePageChange(nextPage: number) {
    const last = lastSearchRef.current;
    if (!last) return;
    runSearch({ ...last, page: nextPage });
  }

  // FR-10: 오류 상태에서 재시도
  function handleRetry() {
    const last = lastSearchRef.current;
    if (last) runSearch(last);
  }

  function handleLogoClick() {
    setScreen("search");
    window.scrollTo({ top: 0 });
  }

  // FR-12: 카드 클릭 시 상세 표시
  function handleCardClick(restaurant: Restaurant) {
    setSelected(restaurant);
    setDetailOpen(true);
  }

  function handleCloseDetail() {
    setDetailOpen(false);
  }

  const resultLabel = [sido, gu].filter(Boolean).join(" ");
  const locationLabel = screen === "result" ? [gu, category].filter(Boolean).join(" / ") : null;

  return (
    <>
      <Header locationLabel={locationLabel} onLogoClick={handleLogoClick} />
      <main>
        {screen === "search" && (
          <SearchScreen
            sidoOptions={sidoOptions}
            districtOptions={districtOptions}
            categoryOptions={categoryOptions}
            sido={sido}
            gu={gu}
            category={category}
            noDistrictsForSido={noDistrictsForSido}
            onSidoChange={handleSidoChangeOnSearch}
            onGuChange={handleGuChangeOnSearch}
            onCategoryChange={handleCategoryChangeOnSearch}
            onSubmit={handleSubmit}
          />
        )}
        {screen === "result" && (
          <ResultScreen
            sidoOptions={sidoOptions}
            districtOptions={districtOptions}
            categoryOptions={categoryOptions}
            sido={sido}
            gu={gu}
            category={category}
            keyword={keywordInput}
            onSidoChange={handleSidoChangeOnResult}
            onGuChange={handleGuChangeOnResult}
            onCategoryChange={handleCategoryChangeOnResult}
            onKeywordChange={handleKeywordChange}
            resultLabel={resultLabel}
            items={items}
            loading={loading}
            error={error}
            onRetry={handleRetry}
            totalCount={totalCount}
            page={page}
            pageSize={PAGE_SIZE}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            onCardClick={handleCardClick}
            onBroaden={handleBroaden}
          />
        )}
      </main>
      <Footer />
      <DetailSheet restaurant={selected} open={detailOpen} onClose={handleCloseDetail} />
    </>
  );
}
