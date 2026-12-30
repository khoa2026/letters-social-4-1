import { useEffect } from "react";
import PostCard from "./PostCard";
import { IconEnvelope } from "./Icons";

function NewsFeed({
  posts,
  onLike,
  onSelectReaction,
  onToggleSave,
  onAddComment,
  onDeleteComment,
  onShare,
  onResetFilters,
  hasActiveFilters,
  alwaysShowReactions,
  emptyTitle = "Chưa có bài viết phù hợp",
  emptyDescription = "Hãy thử thay đổi bộ lọc chủ đề, từ khóa hoặc đăng bài viết đầu tiên cho lớp học!",
}) {
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  if (posts.length === 0) {
    return (
      <section className="editorial-card empty-state-card">
        <div className="empty-state-icon">
          <IconEnvelope size={24} />
        </div>
        <h3>{emptyTitle}</h3>
        <p>{emptyDescription}</p>
        {hasActiveFilters && onResetFilters && (
          <button
            type="button"
            className="btn-primary"
            onClick={onResetFilters}
          >
            Đặt lại bộ lọc
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="news-feed" aria-label="Danh sách bài viết">
      {posts.map((post, idx) => (
        <PostCard
          key={post.id}
          post={post}
          indexNumber={idx + 1}
          onLike={onLike}
          onSelectReaction={onSelectReaction}
          onToggleSave={onToggleSave}
          onAddComment={onAddComment}
          onDeleteComment={onDeleteComment}
          onShare={onShare}
          defaultShowReactions={post.id === 1}
          alwaysShowReactions={alwaysShowReactions}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
