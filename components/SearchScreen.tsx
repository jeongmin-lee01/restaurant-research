"use client";

interface Option {
  code: string;
  name: string;
}

interface SearchScreenProps {
  sidoOptions: Option[];
  districtOptions: Option[];
  categoryOptions: Option[];
  sido: string;
  gu: string;
  category: string;
  noDistrictsForSido: boolean;
  onSidoChange: (value: string) => void;
  onGuChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSubmit: () => void;
}

export default function SearchScreen({
  sidoOptions,
  districtOptions,
  categoryOptions,
  sido,
  gu,
  category,
  noDistrictsForSido,
  onSidoChange,
  onGuChange,
  onCategoryChange,
  onSubmit,
}: SearchScreenProps) {
  // FR-02 예외: 세종특별자치시처럼 하위 시·군·구가 없는 지역은 이 단계를 건너뛴다 (PRD §6.2).
  const guSatisfied = Boolean(gu) || noDistrictsForSido;
  const canSubmit = Boolean(sido && guSatisfied && category);

  return (
    <section id="searchScreen">
      <div className="search-box">
        <span className="kicker">전국 식당 정보</span>
        <h1 className="title">
          어디서,
          <br />
          <span className="hl-wrap">
            뭘 드실 건가요?
            <svg viewBox="0 0 300 16" preserveAspectRatio="none">
              <path d="M3,11 C60,6 120,13 180,8 C230,4 270,10 297,7" />
            </svg>
          </span>
        </h1>

        <div className="field-card">
          <div className="field">
            <label htmlFor="sido">
              <span className="n">1</span>시 · 도
            </label>
            <select id="sido" value={sido} onChange={(e) => onSidoChange(e.target.value)}>
              <option value="">선택하세요</option>
              {sidoOptions.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="gu">
              <span className="n">2</span>시 · 군 · 구
            </label>
            {noDistrictsForSido ? (
              <select id="gu" value="" disabled>
                <option>해당 없음 (전체로 조회)</option>
              </select>
            ) : (
              <select
                id="gu"
                value={gu}
                disabled={!sido}
                onChange={(e) => onGuChange(e.target.value)}
              >
                <option value="">{sido ? "구·군을 선택하세요" : "시·도를 먼저 선택하세요"}</option>
                {districtOptions.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="field">
            <label htmlFor="category">
              <span className="n">3</span>음식 종류
            </label>
            <select
              id="category"
              value={category}
              disabled={!guSatisfied}
              onChange={(e) => onCategoryChange(e.target.value)}
            >
              <option value="">{guSatisfied ? "음식 종류를 선택하세요" : "시·군·구를 먼저 선택하세요"}</option>
              {categoryOptions.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>
          <button className="search-btn" disabled={!canSubmit} onClick={onSubmit}>
            식당 찾아보기 →
          </button>
        </div>
        <p className="search-hint">DATA — 문화공공데이터광장 / 전국 16개 시·도</p>
      </div>
    </section>
  );
}
