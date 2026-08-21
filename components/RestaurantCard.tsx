"use client";

import type { Restaurant } from "@/types/restaurant";

interface RestaurantCardProps {
  index: number;
  restaurant: Restaurant;
  onClick: () => void;
}

export default function RestaurantCard({ index, restaurant, onClick }: RestaurantCardProps) {
  return (
    <div className="rcard" onClick={onClick}>
      <span className="idx mono">{String(index + 1).padStart(2, "0")}</span>
      <div className="info">
        <h4>{restaurant.name}</h4>
        <div className="addr">{restaurant.address}</div>
      </div>
      <div className="meta-r">
        <span className="tag">{restaurant.category}</span>
        {restaurant.tel && (
          <a
            className="tel-btn"
            href={`tel:${restaurant.tel.replace(/-/g, "")}`}
            onClick={(e) => e.stopPropagation()}
            aria-label="전화"
          >
            ☎
          </a>
        )}
      </div>
    </div>
  );
}
