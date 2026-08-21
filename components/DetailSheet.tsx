"use client";

import { useState } from "react";
import type { Restaurant } from "@/types/restaurant";

interface DetailSheetProps {
  restaurant: Restaurant | null;
  open: boolean;
  onClose: () => void;
}

export default function DetailSheet({ restaurant, open, onClose }: DetailSheetProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!restaurant) return;
    try {
      await navigator.clipboard.writeText(restaurant.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // 클립보드 권한이 없는 환경에서는 조용히 무시한다.
    }
  }

  return (
    <>
      <div id="overlay" style={{ display: open ? "block" : "none" }} onClick={onClose} />
      <aside id="detailSheet" className={open ? "open" : ""} aria-hidden={!open}>
        <div className="detail-head">
          <h3>{restaurant?.name}</h3>
          <button className="close-btn" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="detail-body">
          <div className="detail-map">MAP — 연동 예정</div>
          <div className="detail-row">
            <span className="k">주소</span>
            <span className="v">{restaurant?.address}</span>
          </div>
          <div className="detail-row">
            <span className="k">전화</span>
            <span className="v">{restaurant?.tel ?? "정보 없음"}</span>
          </div>
          <div className="detail-row">
            <span className="k">분류</span>
            <span className="v">{restaurant?.category}</span>
          </div>
          <div className="detail-row">
            <span className="k">영업</span>
            <span className="v">{restaurant?.hours ?? "정보 없음"}</span>
          </div>
          <div className="detail-actions">
            {restaurant?.tel ? (
              <a className="call-btn" href={`tel:${restaurant.tel.replace(/-/g, "")}`}>
                전화 걸기
              </a>
            ) : (
              <span className="call-btn disabled">전화번호 없음</span>
            )}
            <button onClick={handleCopy}>{copied ? "복사됨!" : "주소 복사"}</button>
          </div>
        </div>
      </aside>
    </>
  );
}
