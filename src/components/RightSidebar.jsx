import Avatar from "./Avatar";
import { IconTag, IconTrending } from "./Icons";
import { TOPICS } from "../data/posts";

function RightSidebar({
  posts,
  selectedTopic,
  onSelectTopic,
  onExploreMore,
  onSelectAuthor,
}) {
  const topPosts = [...posts]
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 3);

  return (
    <aside className="right-sidebar" aria-label="Thông tin nổi bật">
      {/* Nổi bật */}
      <section className="editorial-card widget-card">
        <div className="widget-header">
          <h3 className="widget-title">
            <span className="widget-icon">
              <IconTrending size={17} />
            </span>
            Nổi bật
          </h3>
          <span className="post-index-tag">TOP 3</span>
        </div>

        <div className="trending-list">
          {topPosts.map((post, idx) => (
            <button
              key={post.id}
              type="button"
              className="trending-item"
              onClick={() => onSelectAuthor(post.author)}
              title={`Xem bài viết của ${post.author}`}
            >
              <span className="trending-rank">0{idx + 1}</span>
              <Avatar name={post.author} tone={post.avatarTone} size="sm" />
              <div className="trending-info">
                <div className="trending-name">{post.author}</div>
                <div className="trending-meta">
                  {post.likes} lượt thích · {post.topic}
                </div>
              </div>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="widget-more-btn"
          onClick={onExploreMore}
        >
          Khám phá thêm →
        </button>
      </section>

      {/* Chủ đề lớp học */}
      <section className="editorial-card widget-card">
        <div className="widget-header">
          <h3 className="widget-title">
            <span className="widget-icon">
              <IconTag size={16} />
            </span>
            Chủ đề lớp học
          </h3>
        </div>

        <div className="topic-cloud">
          <button
            type="button"
            className={`topic-chip ${selectedTopic === "Tất cả" ? "active" : ""}`}
            onClick={() => onSelectTopic("Tất cả")}
          >
            Tất cả
          </button>
          {TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              className={`topic-chip ${selectedTopic === topic ? "active" : ""}`}
              onClick={() => onSelectTopic(topic)}
            >
              #{topic}
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}

export default RightSidebar;
