import { useRef, useState } from "react";
import Avatar from "./Avatar";
import PostLocationMap from "./PostLocationMap";
import { REACTIONS } from "../data/posts";
import {
  IconBookmark,
  IconComment,
  IconHeart,
  IconSend,
  IconShare,
  IconSmile,
  IconTrash,
} from "./Icons";

function getTopicClass(topic) {
  switch (topic) {
    case "React":
      return "topic-react";
    case "JavaScript":
      return "topic-javascript";
    case "UI/UX":
      return "topic-uiux";
    case "Chia sẻ học tập":
    case "Học tập":
      return "topic-study";
    case "Công nghệ":
      return "topic-tech";
    default:
      return "topic-share";
  }
}

function getAccentClass(tone) {
  const valid = ["emerald", "terracotta", "ochre", "plum", "teal"];
  return valid.includes(tone) ? `post-accent-${tone}` : "post-accent-emerald";
}

function PostCard({
  post,
  indexNumber,
  onLike,
  onSelectReaction,
  onToggleSave,
  onAddComment,
  onDeleteComment,
  onShare,
  defaultShowReactions = false,
  alwaysShowReactions = false,
}) {
  const [expanded, setExpanded] = useState(false);
  const [showPostMap, setShowPostMap] = useState(true);
  const [showReactions, setShowReactions] = useState(defaultShowReactions);
  const [showComments, setShowComments] = useState(
    (post.comments && post.comments.length > 0) || defaultShowReactions
  );
  const [commentText, setCommentText] = useState("");
  const commentInputRef = useRef(null);

  const isLongPost = post.content.length > 120;
  const activeReactionObj =
    REACTIONS.find((r) => r.key === post.reaction) || null;
  const comments = post.comments || [];
  const isTrayOpen = alwaysShowReactions || showReactions;
  const isCommentsVisible = showComments || comments.length > 0;

  function handleCommentSubmit(e) {
    e.preventDefault();
    const cleaned = commentText.trim();
    if (!cleaned) return;
    onAddComment(post.id, cleaned);
    setCommentText("");
    setShowComments(true);
  }

  function handleCommentButtonClick() {
    setShowComments(true);
    setTimeout(() => {
      commentInputRef.current?.focus();
    }, 30);
  }

  const formattedIndex =
    indexNumber < 10 ? `#0${indexNumber}` : `#${indexNumber}`;

  return (
    <article className="editorial-card post-card">
      <span
        className={`post-accent-strip ${getAccentClass(post.avatarTone)}`}
        aria-hidden="true"
      />

      <div className="post-header">
        <div className="post-author-block">
          <Avatar name={post.author} tone={post.avatarTone} />
          <div className="post-author-meta">
            <div className="post-author-line">
              <strong className="post-author-name">{post.author}</strong>
              {post.topic && (
                <span className={`topic-badge ${getTopicClass(post.topic)}`}>
                  {post.topic}
                </span>
              )}
            </div>
            <div className="post-subline">
              <span className="post-time-mono">{post.time}</span>
              <span>·</span>
              <span>{post.badge || "Bài viết lớp"}</span>
            </div>
          </div>
        </div>

        <span className="post-index-tag">{formattedIndex}</span>
      </div>

      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : `${post.content.slice(0, 120)}...`}
      </p>

      {isLongPost && (
        <button
          type="button"
          className="read-more-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn nội dung" : "Xem thêm"}
        </button>
      )}

      {post.location && (
        <div className="post-location-card">
          <div className="post-location-head">
            <div className="post-location-info">
              <span className="post-location-dot" aria-hidden="true" />
              <span className="post-location-label">
                Có vị trí đính kèm
                {post.location.name ? ` · ${post.location.name}` : ""}
              </span>
              <span className="post-time-mono">
                ({post.location.lat.toFixed(5)}, {post.location.lng.toFixed(5)})
              </span>
            </div>
            <button
              type="button"
              className="post-location-toggle"
              onClick={() => setShowPostMap((v) => !v)}
            >
              {showPostMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
            </button>
          </div>
          {showPostMap && <PostLocationMap location={post.location} />}
        </div>
      )}

      {post.image && (
        <figure className="post-media-frame">
          <div className="post-media-viewport">
            <img
              src={post.image}
              alt={post.imageCaption || post.content}
              className="post-media-img"
              loading="lazy"
            />
          </div>
          {post.imageCaption && (
            <figcaption className="post-media-caption">
              <span>{post.imageCaption}</span>
              <span className="post-time-mono">{post.topic}</span>
            </figcaption>
          )}
        </figure>
      )}

      {/* Thanh đổi cảm xúc (Đổi cảm xúc vẫn giữ nguyên tổng lượt) */}
      {isTrayOpen && (
        <div
          className="reaction-tray"
          role="group"
          aria-label="Chọn cảm xúc"
        >
          {REACTIONS.map((item) => {
            const isSelected = post.liked && post.reaction === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`reaction-option ${isSelected ? "selected" : ""}`}
                onClick={() => onSelectReaction(post.id, item.key)}
                title={`Bày tỏ cảm xúc ${item.label}`}
              >
                <span className="reaction-emoji">{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Hàng tương tác chính */}
      <div className="post-actions-bar">
        <div className="post-actions-left">
          <button
            type="button"
            className={`action-btn action-btn-like ${
              post.liked ? "is-liked" : ""
            }`}
            onClick={() => onLike(post.id)}
          >
            {post.liked && activeReactionObj ? (
              <span className="reaction-emoji">{activeReactionObj.emoji}</span>
            ) : (
              <IconHeart size={15} filled={post.liked} />
            )}
            <span>
              {post.liked
                ? activeReactionObj && activeReactionObj.key !== "like"
                  ? activeReactionObj.label
                  : "Đã thích"
                : "Thích"}{" "}
              ({post.likes})
            </span>
          </button>

          <button
            type="button"
            className={`action-btn action-btn-icon ${
              isTrayOpen ? "is-active" : ""
            }`}
            onClick={() => setShowReactions((v) => !v)}
            title="Chọn hoặc đổi cảm xúc"
            aria-label="Đổi cảm xúc"
          >
            <IconSmile size={16} />
          </button>

          <button
            type="button"
            className="action-btn"
            onClick={handleCommentButtonClick}
          >
            <IconComment size={15} />
            <span>Bình luận {comments.length}</span>
          </button>

          <button
            type="button"
            className="action-btn"
            onClick={() => onShare(post)}
          >
            <IconShare size={15} />
            <span>Chia sẻ</span>
          </button>
        </div>

        <button
          type="button"
          className={`bookmark-btn ${post.saved ? "is-saved" : ""}`}
          onClick={() => onToggleSave(post.id)}
          title={post.saved ? "Bỏ lưu bài viết" : "Lưu bài viết vào mục Đã lưu"}
          aria-label={post.saved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
          aria-pressed={post.saved}
        >
          <IconBookmark size={16} filled={post.saved} />
        </button>
      </div>

      {/* Khu vực bình luận (Thêm và xóa bình luận) */}
      {isCommentsVisible && (
        <div className="comments-section">
          {comments.length > 0 && (
            <div className="comments-list">
              {comments.map((cmt) => (
                <div key={cmt.id} className="comment-item">
                  <div className="comment-body">
                    <div className="comment-head">
                      <span className="comment-author">{cmt.author}</span>
                      <span className="comment-time">{cmt.time}</span>
                    </div>
                    <p className="comment-text">{cmt.text}</p>
                  </div>
                  <button
                    type="button"
                    className="comment-delete-btn"
                    onClick={() => onDeleteComment(post.id, cmt.id)}
                    title="Xóa bình luận"
                    aria-label="Xóa bình luận"
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <input
              ref={commentInputRef}
              type="text"
              className="comment-input"
              placeholder="Viết bình luận..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              type="submit"
              className="comment-send-btn"
              disabled={!commentText.trim()}
              title="Gửi bình luận"
              aria-label="Gửi bình luận"
            >
              <IconSend size={14} />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
