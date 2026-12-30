import { useEffect, useRef, useState } from "react";
import Avatar from "./components/Avatar";
import CreatePostForm from "./components/CreatePostForm";
import Footer from "./components/Footer";
import Header from "./components/Header";
import {
  IconChevronDown,
  IconEye,
  IconPen,
} from "./components/Icons";
import NewsFeed from "./components/NewsFeed";
import RightSidebar from "./components/RightSidebar";
import SidebarNav from "./components/SidebarNav";
import {
  TOPICS,
  initialNotifications,
  initialPosts,
} from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

function formatNowTime() {
  return new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mergeApiPosts(currentPosts, apiPosts) {
  const existingById = new Map(currentPosts.map((post) => [post.id, post]));
  const nonApiPosts = currentPosts.filter(
    (post) => !String(post.id).startsWith("api-")
  );
  const uniqueApiPosts = [];
  const seenIds = new Set();

  for (const apiPost of apiPosts) {
    if (seenIds.has(apiPost.id)) continue;
    seenIds.add(apiPost.id);
    const existing = existingById.get(apiPost.id);
    uniqueApiPosts.push(
      existing
        ? {
            ...apiPost,
            likes: existing.likes,
            liked: existing.liked,
            reaction: existing.reaction,
            saved: existing.saved,
            comments: existing.comments,
          }
        : apiPost
    );
  }

  return [...nonApiPosts, ...uniqueApiPosts];
}

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeNav, setActiveNav] = useState("feed");
  const [darkMode, setDarkMode] = useState(false);
  const [currentUser, setCurrentUser] = useState("Bùi Thanh Khoa");
  const [notifications, setNotifications] = useState(initialNotifications);
  const [alwaysShowReactions, setAlwaysShowReactions] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);
  const reloadControllerRef = useRef(null);

  function showToast(message) {
    setToastMessage(message);
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => mergeApiPosts(current, apiPosts));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Không tải được bài viết");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    return () => {
      reloadControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(""), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    document.title = `Letters Social Mini — ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

  function pushNotification(actor, text) {
    setNotifications((prev) => [
      {
        id: Date.now(),
        actor,
        text,
        time: "Vừa xong",
        unread: true,
      },
      ...prev,
    ]);
  }

  async function handleReloadApiPosts() {
    if (reloading) return;
    reloadControllerRef.current?.abort();
    const controller = new AbortController();
    reloadControllerRef.current = controller;

    try {
      setReloading(true);
      setError("");
      const apiPosts = await getPosts(controller.signal);
      setPosts((current) => mergeApiPosts(current, apiPosts));
      showToast(`Đã tải lại ${apiPosts.length} bài viết từ API.`);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Không tải được bài viết");
      }
    } finally {
      if (!controller.signal.aborted) {
        setReloading(false);
      }
    }
  }

  function handleUseLocationForPost() {
    if (!selectedLocation) return;
    setAttachedLocation({
      lng: selectedLocation.lng,
      lat: selectedLocation.lat,
      name: selectedLocation.name || "",
      zoom: selectedLocation.zoom || 15,
    });
    setShowForm(true);
    setActiveNav("feed");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Đã gắn vị trí vào biểu mẫu bài đăng!");
  }

  async function handleAddPost(newPostData) {
    try {
      setSending(true);
      setSendError("");
      await sendPost(newPostData);

      const postLocation = newPostData.location || attachedLocation || null;

      const localPost = {
        id: `local-${Date.now()}`,
        author: newPostData.author,
        avatarTone: "emerald",
        topic: newPostData.topic,
        time: formatNowTime(),
        badge: "Vừa đăng · POST API",
        content: newPostData.content,
        image: newPostData.image || "",
        imageCaption: newPostData.image
          ? `Ảnh đính kèm · ${newPostData.topic}`
          : "",
        location: postLocation ? { ...postLocation } : null,
        likes: 0,
        liked: false,
        reaction: null,
        saved: false,
        comments: [],
      };

      // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến
      setPosts((current) => [localPost, ...current]);
      setAttachedLocation(null);
      setShowForm(false);
      setActiveNav("feed");
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setSearchQuery("");
      pushNotification(
        localPost.author,
        `vừa đăng bài viết mới trong chủ đề ${localPost.topic}.`
      );
      showToast("Đã gửi bài viết qua POST API và thêm lên bảng tin!");
      return true;
    } catch (err) {
      setSendError(err.message || "Gửi bài viết thất bại");
      return false;
    } finally {
      setSending(false);
    }
  }

  // Thích và bỏ thích: bấm lần nữa để giảm lượt thích
  function handleLike(id) {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== id) return post;
        if (post.liked) {
          return {
            ...post,
            liked: false,
            reaction: null,
            likes: Math.max(0, post.likes - 1),
          };
        }
        return {
          ...post,
          liked: true,
          reaction: "like",
          likes: post.likes + 1,
        };
      })
    );
  }

  // Đổi cảm xúc: đổi sang cảm xúc khác vẫn giữ nguyên tổng lượt
  function handleSelectReaction(id, reactionKey) {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== id) return post;

        if (!post.liked) {
          return {
            ...post,
            liked: true,
            reaction: reactionKey,
            likes: post.likes + 1,
          };
        }

        if (post.reaction === reactionKey) {
          return {
            ...post,
            liked: false,
            reaction: null,
            likes: Math.max(0, post.likes - 1),
          };
        }

        return {
          ...post,
          liked: true,
          reaction: reactionKey,
        };
      })
    );
  }

  function handleToggleSave(id) {
    const target = posts.find((post) => post.id === id);
    const savedNext = target ? !target.saved : true;

    setPosts((current) =>
      current.map((post) =>
        post.id === id ? { ...post, saved: savedNext } : post
      )
    );
    showToast(
      savedNext
        ? "Đã lưu bài viết vào mục Đã lưu."
        : "Đã bỏ lưu bài viết."
    );
  }

  function handleAddComment(postId, text) {
    const newComment = {
      id: Date.now(),
      author: currentUser,
      time: formatNowTime(),
      text,
    };

    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post
      )
    );
    pushNotification(currentUser, `đã thêm bình luận mới: "${text}"`);
  }

  function handleDeleteComment(postId, commentId) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: (post.comments || []).filter((c) => c.id !== commentId),
            }
          : post
      )
    );
    showToast("Đã xóa bình luận.");
  }

  function handleShare(post) {
    const shareText = `${post.author} (${post.topic}): ${post.content}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    showToast(`Đã sao chép nội dung bài của ${post.author}!`);
  }

  function handleResetFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearchQuery("");
  }

  function handleSelectTopicFromSidebar(topic) {
    setSelectedTopic(topic);
    setActiveNav("feed");
    setShowFeed(true);
  }

  function handleSelectAuthorFromSidebar(authorName) {
    setSearchQuery(authorName);
    setActiveNav("feed");
    setShowFeed(true);
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast("Đã đánh dấu tất cả thông báo là đã đọc.");
  }

  function handleResetDemoData() {
    setPosts(initialPosts);
    setNotifications(initialNotifications);
    handleResetFilters();
    setShowFeed(true);
    setShowForm(false);
    setSelectedLocation(null);
    setAttachedLocation(null);
    setError("");
    setSendError("");
    showToast("Đã khôi phục dữ liệu mẫu ban đầu.");
  }

  const normalizedQuery = searchQuery.trim().toLowerCase().replace(/^#/, "");

  const filteredPosts = posts.filter((post) => {
    const matchTopic =
      selectedTopic === "Tất cả" || post.topic === selectedTopic;
    const matchLiked = !likedOnly || post.liked;
    const matchSearch =
      !normalizedQuery ||
      post.author.toLowerCase().includes(normalizedQuery) ||
      post.content.toLowerCase().includes(normalizedQuery) ||
      post.topic.toLowerCase().includes(normalizedQuery);
    return matchTopic && matchLiked && matchSearch;
  });

  const savedPosts = posts.filter((p) => p.saved);
  const explorePosts = [...posts].sort((a, b) => b.likes - a.likes);
  const userRelatedPosts = posts.filter(
    (p) => p.author === currentUser || p.liked || p.saved
  );

  const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
  const totalComments = posts.reduce(
    (sum, p) => sum + (p.comments ? p.comments.length : 0),
    0
  );
  const apiPostsCount = posts.filter((post) =>
    String(post.id).startsWith("api-")
  ).length;
  const localPostsCount = posts.length - apiPostsCount;
  const unreadNotifications = notifications.filter((n) => n.unread).length;
  const hasActiveFilters =
    selectedTopic !== "Tất cả" || likedOnly || Boolean(searchQuery.trim());

  const sharedFeedProps = {
    onLike: handleLike,
    onSelectReaction: handleSelectReaction,
    onToggleSave: handleToggleSave,
    onAddComment: handleAddComment,
    onDeleteComment: handleDeleteComment,
    onShare: handleShare,
    alwaysShowReactions,
  };

  return (
    <>
      <Header
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (activeNav !== "feed") setActiveNav("feed");
        }}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
        currentUser={currentUser}
        onGoHome={() => setActiveNav("feed")}
        onGoProfile={() => setActiveNav("profile")}
      />

      <div className="app-shell">
        <SidebarNav
          activeNav={activeNav}
          onSelectNav={setActiveNav}
          savedCount={savedPosts.length}
          unreadNotifications={unreadNotifications}
          totalPosts={posts.length}
          totalLikes={totalLikes}
          totalComments={totalComments}
        />

        <main className="center-column">
          {activeNav === "feed" && (
            <>
              {/* Botanical Editorial Hero Banner */}
              <section className="hero-banner" aria-label="Giới thiệu bảng tin">
                <svg
                  className="hero-pattern"
                  viewBox="0 0 220 180"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="150" cy="110" r="95" stroke="#faf5ec" strokeWidth="1.5" />
                  <circle cx="150" cy="110" r="65" stroke="#faf5ec" strokeWidth="1.2" strokeDasharray="5 5" />
                  <circle cx="150" cy="110" r="35" stroke="#faf5ec" strokeWidth="1.2" />
                  <path d="M25 145 L105 70 L185 145" stroke="#f3d298" strokeWidth="1.5" />
                </svg>

                <div className="hero-inner">
                  <div>
                    <h1 className="hero-title">Letters Social Mini</h1>
                    <p className="hero-subtitle">
                      Nhật ký học tập &amp; chia sẻ React theo phong cách ấn phẩm giấy ấm.
                    </p>
                  </div>

                  <div className="hero-cta-group">
                    <span className="hero-stamp-tag">BẢN TIN 4.1 · MAPBOX</span>
                    <div className="hero-cta-buttons">
                      <button
                        type="button"
                        className={`btn-create-hero ${showForm ? "is-open" : ""}`}
                        onClick={() =>
                          setShowForm((v) => {
                            if (v) setSendError("");
                            return !v;
                          })
                        }
                      >
                        <IconPen size={16} />
                        <span>{showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Form tạo bài viết (Ẩn/hiện bằng state + gửi POST API) */}
              {showForm && (
                <div className="composer-region">
                  {sending && (
                    <p
                      className="api-status-banner api-status-loading"
                      role="status"
                    >
                      Đang gửi bài viết...
                    </p>
                  )}
                  {sendError && (
                    <p
                      className="api-status-banner api-status-error"
                      role="alert"
                    >
                      {sendError} — Nội dung biểu mẫu được giữ nguyên để bạn thử
                      lại.
                    </p>
                  )}
                  <CreatePostForm
                    onAddPost={handleAddPost}
                    onClose={() => {
                      setShowForm(false);
                      setSendError("");
                    }}
                    defaultAuthor={currentUser}
                    sending={sending}
                    attachedLocation={attachedLocation}
                    onAttachedLocationChange={setAttachedLocation}
                  />
                </div>
              )}

              {/* Tiêu đề Bảng tin + Nút tải lại API + Bộ lọc kết hợp + Bộ đếm X/Y */}
              <section className="feed-controls-wrap">
                <div className="feed-header-row">
                  <div className="feed-heading-group">
                    <h2 className="feed-heading">Bảng tin</h2>
                  </div>

                  <div className="feed-header-actions">
                    <button
                      type="button"
                      className="api-reload-btn"
                      onClick={handleReloadApiPosts}
                      disabled={loading || reloading}
                    >
                      {reloading ? "Đang tải lại từ API..." : "Tải lại từ API"}
                    </button>

                    <button
                      type="button"
                      className="feed-toggle-btn"
                      onClick={() => setShowFeed((prev) => !prev)}
                    >
                      <IconEye size={16} off={showFeed} />
                      <span>{showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}</span>
                    </button>
                  </div>
                </div>

                {/* Số lượng bài cục bộ & bài từ API (Conditional Rendering) */}
                {(localPostsCount > 0 || apiPostsCount > 0) && (
                  <div className="api-source-bar" aria-live="polite">
                    {localPostsCount > 0 && (
                      <span className="source-pill source-pill-local">
                        Bài cục bộ: <strong>{localPostsCount}</strong>
                      </span>
                    )}
                    {apiPostsCount > 0 && (
                      <span className="source-pill source-pill-api">
                        Bài từ API: <strong>{apiPostsCount}</strong>
                      </span>
                    )}
                    {apiPostsCount === 0 && !loading && !reloading && (
                      <span className="source-pill source-pill-muted">
                        Chưa có bài từ API (đang dùng dữ liệu mẫu)
                      </span>
                    )}
                  </div>
                )}

                <div className="editorial-card filter-deck">
                  <div className="filter-controls">
                    <div className="topic-select-wrap">
                      <select
                        id="topic-filter"
                        className="topic-select"
                        value={selectedTopic}
                        onChange={(e) => setSelectedTopic(e.target.value)}
                        aria-label="Lọc theo chủ đề"
                      >
                        <option value="Tất cả">Tất cả chủ đề</option>
                        {TOPICS.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                      <span className="topic-select-chevron">
                        <IconChevronDown size={15} />
                      </span>
                    </div>

                    <label
                      className={`liked-filter-pill ${
                        likedOnly ? "active" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={likedOnly}
                        onChange={(e) => setLikedOnly(e.target.checked)}
                      />
                      <span>Chỉ xem bài đã thích</span>
                    </label>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="filter-reset-link"
                        onClick={handleResetFilters}
                      >
                        Xóa lọc
                      </button>
                    )}
                  </div>

                  <div className="counter-stamp" aria-live="polite">
                    <span className="counter-dot" />
                    <span>
                      Đang hiển thị{" "}
                      <span className="counter-stamp-num">
                        {filteredPosts.length}/{posts.length}
                      </span>{" "}
                      bài viết
                    </span>
                  </div>
                </div>

                {loading && (
                  <p
                    className="api-status-banner api-status-loading"
                    role="status"
                  >
                    Đang tải bài viết từ API...
                  </p>
                )}
                {reloading && (
                  <p
                    className="api-status-banner api-status-loading"
                    role="status"
                  >
                    Đang tải lại bài viết từ API...
                  </p>
                )}
                {error && (
                  <p
                    className="api-status-banner api-status-error"
                    role="alert"
                  >
                    {error}. Đang dùng dữ liệu mẫu.
                  </p>
                )}
              </section>

              {showFeed ? (
                <NewsFeed
                  posts={filteredPosts}
                  hasActiveFilters={hasActiveFilters}
                  onResetFilters={handleResetFilters}
                  {...sharedFeedProps}
                />
              ) : (
                <section className="editorial-card empty-state-card">
                  <h3>Bảng tin đang được thu gọn</h3>
                  <p>
                    Bạn đang ẩn danh sách bài viết bằng state{" "}
                    <code>showFeed</code>. Bấm nút bên dưới để mở lại.
                  </p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setShowFeed(true)}
                  >
                    Hiện lại bảng tin
                  </button>
                </section>
              )}
            </>
          )}

          {activeNav === "explore" && (
            <>
              <section className="editorial-card view-banner">
                <div>
                  <h2>Khám phá nổi bật</h2>
                  <p>
                    Sắp xếp bài viết trong lớp theo lượng tương tác cao nhất.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setActiveNav("feed")}
                >
                  ← Về bảng tin
                </button>
              </section>
              <NewsFeed posts={explorePosts} {...sharedFeedProps} />
            </>
          )}

          {activeNav === "saved" && (
            <>
              <section className="editorial-card view-banner">
                <div>
                  <h2>Bài viết đã lưu ({savedPosts.length})</h2>
                  <p>
                    Tất cả bài viết bạn đánh dấu lưu sẽ nằm gọn tại đây để xem lại.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setActiveNav("feed")}
                >
                  ← Về bảng tin
                </button>
              </section>
              <NewsFeed
                posts={savedPosts}
                emptyTitle="Chưa có bài viết nào được lưu"
                emptyDescription="Bấm vào biểu tượng đánh dấu ở góc phải mỗi bài viết trên Bảng tin để lưu lại đây."
                {...sharedFeedProps}
              />
            </>
          )}

          {activeNav === "profile" && (
            <>
              <section className="editorial-card view-banner">
                <div className="post-author-block">
                  <Avatar name={currentUser} tone="espresso" size="lg" />
                  <div>
                    <h2>{currentUser}</h2>
                    <p>Thành viên lớp Ứng dụng Web · Letters Atelier</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setActiveNav("feed");
                    setShowForm(true);
                  }}
                >
                  + Viết bài mới
                </button>
              </section>

              <div className="profile-stats-grid">
                <div className="editorial-card stat-tile">
                  <div className="stat-tile-num">
                    {posts.filter((p) => p.author === currentUser).length}
                  </div>
                  <div className="stat-tile-label">Bài đã đăng</div>
                </div>
                <div className="editorial-card stat-tile">
                  <div className="stat-tile-num">
                    {posts.filter((p) => p.liked).length}
                  </div>
                  <div className="stat-tile-label">Bài đã thích</div>
                </div>
                <div className="editorial-card stat-tile">
                  <div className="stat-tile-num">{savedPosts.length}</div>
                  <div className="stat-tile-label">Bài đã lưu</div>
                </div>
                <div className="editorial-card stat-tile">
                  <div className="stat-tile-num">{totalComments}</div>
                  <div className="stat-tile-label">Bình luận lớp</div>
                </div>
              </div>

              <NewsFeed
                posts={userRelatedPosts}
                emptyTitle="Chưa có hoạt động gần đây"
                emptyDescription="Hãy thích, lưu hoặc đăng một bài viết để xuất hiện trong trang cá nhân của bạn."
                {...sharedFeedProps}
              />
            </>
          )}

          {activeNav === "notifications" && (
            <>
              <section className="editorial-card view-banner">
                <div>
                  <h2>Thông báo ({unreadNotifications} mới)</h2>
                  <p>Cập nhật nhanh tương tác và bài viết mới trong lớp học.</p>
                </div>
                {unreadNotifications > 0 && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={handleMarkAllRead}
                  >
                    Đánh dấu đã đọc
                  </button>
                )}
              </section>

              <div className="news-feed">
                {notifications.map((notif) => (
                  <article
                    key={notif.id}
                    className={`editorial-card notif-card ${
                      notif.unread ? "unread" : ""
                    }`}
                  >
                    {notif.unread && <span className="notif-dot" />}
                    <Avatar name={notif.actor} size="sm" />
                    <div className="comment-body">
                      <p className="comment-text">
                        <strong className="comment-author">{notif.actor}</strong>{" "}
                        {notif.text}
                      </p>
                      <span className="comment-time">{notif.time}</span>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {activeNav === "settings" && (
            <>
              <section className="editorial-card view-banner">
                <div>
                  <h2>Cài đặt không gian Letters</h2>
                  <p>Tùy chỉnh phong cách hiển thị và tên hiển thị của bạn.</p>
                </div>
              </section>

              <section className="editorial-card settings-group">
                <div className="setting-row">
                  <div>
                    <strong>Tên hiển thị</strong>
                    <span>Dùng khi bạn viết bình luận hoặc soạn bài viết mới.</span>
                  </div>
                  <input
                    type="text"
                    className="form-control"
                    style={{ maxWidth: "240px" }}
                    value={currentUser}
                    onChange={(e) => setCurrentUser(e.target.value)}
                  />
                </div>

                <div className="setting-row">
                  <div>
                    <strong>Chế độ màu sắc</strong>
                    <span>Chuyển giữa Giấy sáng (kem ấm) và Đêm cà phê (tối ấm).</span>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setDarkMode((prev) => !prev)}
                  >
                    {darkMode ? "Đang bật: Đêm cà phê" : "Đang bật: Giấy sáng"}
                  </button>
                </div>

                <div className="setting-row">
                  <div>
                    <strong>Luôn mở thanh chọn cảm xúc</strong>
                    <span>Hiển thị sẵn 5 biểu tượng cảm xúc trên mọi bài viết.</span>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setAlwaysShowReactions((v) => !v)}
                  >
                    {alwaysShowReactions ? "Đang bật" : "Đang tắt"}
                  </button>
                </div>

                <div className="setting-row">
                  <div>
                    <strong>Khôi phục dữ liệu mẫu</strong>
                    <span>Đặt lại danh sách 5 bài viết và thông báo về trạng thái gốc.</span>
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleResetDemoData}
                  >
                    Khôi phục ngay
                  </button>
                </div>
              </section>
            </>
          )}
        </main>

        <RightSidebar
          posts={posts}
          selectedTopic={selectedTopic}
          onSelectTopic={handleSelectTopicFromSidebar}
          onExploreMore={() => setActiveNav("explore")}
          onSelectAuthor={handleSelectAuthorFromSidebar}
        />
      </div>

      <Footer
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        onUseLocationForPost={handleUseLocationForPost}
        onFeedbackSent={(text) =>
          pushNotification(currentUser, `đã gửi góp ý nhanh cho lớp: "${text}"`)
        }
      />

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </>
  );
}

export default App;
