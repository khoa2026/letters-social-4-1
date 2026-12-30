import Avatar from "./Avatar";
import { IconMoon, IconSearch, IconSun } from "./Icons";

const LOGO_URL = `${import.meta.env.BASE_URL}images/logo-letters.jpg`;

function Header({
  searchQuery,
  onSearchChange,
  darkMode,
  onToggleTheme,
  currentUser,
  onGoHome,
  onGoProfile,
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={onGoHome}
          aria-label="Về trang chủ Letters Social Mini"
        >
          <span className="brand-stamp">
            <img
              src={LOGO_URL}
              alt="Logo Letters Social Mini"
              className="brand-logo-img"
            />
          </span>
          <span className="brand-wordmark">
            <span className="brand-name">Letters</span>
            <span className="brand-tag">Atelier · Web</span>
          </span>
        </button>

        <div className="search-box">
          <span className="search-icon">
            <IconSearch size={17} />
          </span>
          <input
            type="text"
            className="search-input"
            placeholder="Tìm bài viết, tác giả, #chủđề..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Tìm kiếm bài viết"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange("")}
              aria-label="Xóa từ khóa tìm kiếm"
            >
              ×
            </button>
          )}
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            title={darkMode ? "Chuyển sang giao diện Giấy sáng" : "Chuyển sang giao diện Đêm cà phê"}
          >
            {darkMode ? <IconSun size={16} /> : <IconMoon size={16} />}
            <span className="theme-toggle-text">
              {darkMode ? "Giấy sáng" : "Đêm cà phê"}
            </span>
          </button>

          <button
            type="button"
            className="user-pill"
            onClick={onGoProfile}
            title="Xem trang cá nhân"
          >
            <span className="user-pill-name">{currentUser}</span>
            <Avatar name={currentUser} tone="espresso" size="sm" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
