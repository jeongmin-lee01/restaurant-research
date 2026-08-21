"use client";

import RestaurantCard from "@/components/RestaurantCard";
import type { Restaurant } from "@/types/restaurant";

interface Option {
  code: string;
  name: string;
}

interface ResultScreenProps {
  sidoOptions: Option[];
  districtOptions: Option[];
  categoryOptions: Option[];
  sido: string;
  gu: string;
  category: string;
  keyword: string;
  onSidoChange: (value: string) => void;
  onGuChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onKeywordChange: (value: string) => void;
  resultLabel: string;
  items: Restaurant[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onCardClick: (restaurant: Restaurant) => void;
  onBroaden: () => void;
}

export default function ResultScreen({
  sidoOptions,
  districtOptions,
  categoryOptions,
  sido,
  gu,
  category,
  keyword,
  onSidoChange,
  onGuChange,
  onCategoryChange,
  onKeywordChange,
  resultLabel,
  items,
  loading,
  error,
  onRetry,
  totalCount,
  page,
  pageSize,
  totalPages,
  onPageChange,
  onCardClick,
  onBroaden,
}: ResultScreenProps) {
  return (
    <section id="resultScreen" style={{ display: "block" }}>
      <div className="filter-bar">
        <div className="wrap filter-row">
          <select value={sido} onChange={(e) => onSidoChange(e.target.value)}>
            {sidoOptions.map((o) => (
              <option key={o.code} value={o.code}>
                {o.name}
              </option>
            ))}
          </select>
          {districtOptions.length === 0 ? (
            <select value="" disabled>
              <option>해당 없음</option>
            </select>
          ) : (
            <select value={gu} onChange={(e) => onGuChange(e.target.value)}>
              {districtOptions.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.name}
                </option>
              ))}
            </select>
          )}
          <select value={category} onChange={(e) => onCategoryChange(e.target.value)}>
            {categoryOptions.map((o) => (
              <option key={o.code} value={o.code}>
                {o.name}
              </option>
            ))}
          </select>
          <input
            className="kw-input"
            placeholder="가게 이름으로 찾기"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
          />
        </div>
      </div>

      <div className="wrap">
        <div className="result-meta">
          <span className="label">{resultLabel}</span>
          <span className="count">{loading ? "" : `총 ${totalCount}곳`}</span>
        </div>

        {loading && (
          <div className="skeleton-wrap">
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        )}

        {!loading && error && (
          <div className="error-state">
            <p>{error}</p>
            <button onClick={onRetry}>다시 시도</button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="list">
            {items.map((it, i) => (
              <RestaurantCard
                key={it.id}
                index={(page - 1) * pageSize + i}
                restaurant={it}
                onClick={() => onCardClick(it)}
              />
            ))}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="empty-state">
            <p>선택하신 조건에 맞는 식당이 없어요.</p>
            <button onClick={onBroaden}>음식 종류 &quot;전체&quot;로 다시 보기</button>
          </div>
        )}

        {!loading && !error && items.length > 0 && totalPages > 1 && (
          <div className="pagination">
            <button
              className="page-btn"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              aria-label="이전 페이지"
            >
              ◀
            </button>
            {buildPageList(page, totalPages).map((p, i) =>
              p === "gap" ? (
                <span key={`gap-${i}`} className="page-gap mono">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  className={`page-btn${p === page ? " active" : ""}`}
                  onClick={() => onPageChange(p)}
                >
                  {p}
                </button>
              )
            )}
            <button
              className="page-btn"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              aria-label="다음 페이지"
            >
              ▶
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function buildPageList(current: number, total: number): (number | "gap")[] {
  const pages = Array.from({ length: total }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === total || Math.abs(p - current) <= 2
  );
  const result: (number | "gap")[] = [];
  for (const p of pages) {
    if (result.length > 0) {
      const prev = result[result.length - 1];
      if (typeof prev === "number" && p - prev > 1) result.push("gap");
    }
    result.push(p);
  }
  return result;
}
