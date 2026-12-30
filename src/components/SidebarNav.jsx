import {
  IconBell,
  IconBookmark,
  IconCompass,
  IconHome,
  IconSettings,
  IconUser,
} from "./Icons";

function SidebarNav({
  activeNav,
  onSelectNav,
  savedCount,
  unreadNotifications,
  totalPosts,
  totalLikes,
  totalComments,
}) {
  const navItems = [
    { id: "feed", label: "Bảng tin", icon: IconHome },
    { id: "explore", label: "Khám phá", icon: IconCompass },
    {
      id: "saved",
      label: "Đã lưu",
      icon: IconBookmark,
      badge: savedCount > 0 ? savedCount : null,
      badgeType: "soft",
    },
    { id: "profile", label: "Cá nhân", icon: IconUser },
    {
      id: "notifications",
      label: "Thông báo",
      icon: IconBell,
      badge: unreadNotifications > 0 ? unreadNotifications : null,
      badgeType: "alert",
    },
    { id: "settings", label: "Cài đặt", icon: IconSettings },
  ];

  return (
    <aside className="left-sidebar" aria-label="Điều hướng chính">
      <nav className="editorial-card nav-card">
        <div className="nav-kicker">
          <span>Mục lục</span>
          <span>06</span>
        </div>
        <ul className="nav-list">
          {navItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeNav === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`nav-item-btn ${isActive ? "active" : ""}`}
                  onClick={() => onSelectNav(item.id)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <IconComp size={18} />
                  <span>{item.label}</span>
                  {item.badge !== null && item.badge !== undefined && (
                    <span
                      className={`nav-badge ${
                        item.badgeType === "alert"
                          ? "nav-badge-alert"
                          : "nav-badge-soft"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <section className="editorial-card pulse-card" aria-label="Thống kê nhanh">
        <h3 className="pulse-title">Nhịp lớp học</h3>
        <div className="pulse-grid">
          <div className="pulse-stat">
            <div className="pulse-value">{totalPosts}</div>
            <div className="pulse-label">Bài viết</div>
          </div>
          <div className="pulse-stat">
            <div className="pulse-value">{totalLikes}</div>
            <div className="pulse-label">Lượt thích</div>
          </div>
          <div className="pulse-stat">
            <div className="pulse-value">{totalComments}</div>
            <div className="pulse-label">Bình luận</div>
          </div>
          <div className="pulse-stat">
            <div className="pulse-value">{savedCount}</div>
            <div className="pulse-label">Đã lưu</div>
          </div>
        </div>
      </section>
    </aside>
  );
}

export default SidebarNav;
