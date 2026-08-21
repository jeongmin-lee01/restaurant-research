"use client";

interface HeaderProps {
  locationLabel: string | null;
  onLogoClick: () => void;
}

export default function Header({ locationLabel, onLogoClick }: HeaderProps) {
  return (
    <header>
      <div className="wrap header-inner">
        <button className="logo" aria-label="처음으로" onClick={onLogoClick}>
          <span className="logo-mark">동</span>
          <span className="logo-text">동네밥상</span>
        </button>
        <span className={`header-loc mono${locationLabel ? " show" : ""}`}>
          {locationLabel}
        </span>
      </div>
    </header>
  );
}
