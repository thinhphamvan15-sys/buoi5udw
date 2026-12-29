import { useState } from "react";
import { publicAssetUrl } from "../utils/publicAssets";

function PostCard({ post, currentUserName, onReaction, onComment, onShare }) {
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const isLongPost = post.content.length > 120;
  const visibleContent =
    expanded || !isLongPost
      ? post.content
      : `${post.content.slice(0, 120)}...`;
  const reactions = [
    { id: "like", icon: "👍", label: "Thích" },
    { id: "love", icon: "❤️", label: "Yêu thích" },
    { id: "haha", icon: "😆", label: "Haha" },
    { id: "wow", icon: "😮", label: "Wow" },
    { id: "sad", icon: "😢", label: "Buồn" },
    { id: "angry", icon: "😡", label: "Phẫn nộ" },
  ];
  const activeReaction = reactions.find(
    (reaction) => reaction.id === post.reaction,
  );
  const reactionLabel =
    post.reaction === "like"
      ? "Đã thích"
      : activeReaction?.label || "Thích";

  function handleCommentSubmit(event) {
    event.preventDefault();
    const content = commentDraft.trim();
    if (!content) return;
    onComment(post.id, content);
    setCommentDraft("");
  }

  async function handleShare() {
    const shareData = {
      title: `Bài viết của ${post.author}`,
      text: post.content,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          `${shareData.text}\n${shareData.url}`,
        );
        setShareMessage("Đã sao chép liên kết");
        window.setTimeout(() => setShareMessage(""), 2000);
      } else {
        setShareMessage("Không thể sao chép liên kết");
        window.setTimeout(() => setShareMessage(""), 2000);
        return;
      }
      onShare(post.id);
    } catch (error) {
      if (error?.name !== "AbortError") {
        setShareMessage("Chia sẻ không thành công");
        window.setTimeout(() => setShareMessage(""), 2000);
      }
    }
  }

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author">
          {post.author === currentUserName ? (
            <img
              className="avatar post-avatar-image"
              src={publicAssetUrl("/profile-avatar.svg")}
              alt=""
            />
          ) : (
            <span className="avatar" aria-hidden="true">
              {post.author
                .split(/\s+/)
                .slice(-2)
                .map((name) => name[0])
                .join("")}
            </span>
          )}
          <div className="post-author-info">
            <strong>{post.author}</strong>
            <span>Hôm nay, {post.time}</span>
          </div>
        </div>
      </div>
      <p className="post-content">{visibleContent}</p>
      {isLongPost && (
        <button
          className="post-content-toggle"
          type="button"
          onClick={() => setExpanded((visible) => !visible)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}
      {post.image && (
        <img
          className="post-image"
          src={publicAssetUrl(post.image)}
          alt={post.imageAlt || `Ảnh trong bài viết của ${post.author}`}
          loading="lazy"
        />
      )}
      <div className="post-actions">
        <span className="like-count">
          <span className="like-dot" aria-hidden="true">
            ♥
          </span>
          {post.likes} lượt thích
          {(Number(post.shares) || 0) > 0 && (
            <span className="share-count">
              · {post.shares} lượt chia sẻ
            </span>
          )}
        </span>
        <div className="post-action-buttons">
          <div className="reaction-control">
            <button
              className={post.reaction ? "is-liked" : ""}
              type="button"
              aria-label={reactionLabel}
              aria-pressed={Boolean(post.reaction)}
              aria-expanded={showReactions}
              title={reactionLabel}
              onClick={() => setShowReactions((visible) => !visible)}
            >
              <span aria-hidden="true">
                {activeReaction ? activeReaction.icon : "👍"}
              </span>
              <span className="reaction-label">{reactionLabel}</span>
            </button>
            {showReactions && (
              <div className="reaction-picker" aria-label="Chọn biểu cảm">
                {reactions.map((reaction) => (
                  <button
                    key={reaction.id}
                    type="button"
                    className={post.reaction === reaction.id ? "is-selected" : ""}
                    title={reaction.label}
                    aria-label={reaction.label}
                    onClick={() => {
                      onReaction(post.id, reaction.id);
                      setShowReactions(false);
                    }}
                  >
                    {reaction.icon}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            aria-expanded={showComments}
            onClick={() => setShowComments((visible) => !visible)}
          >
            <span aria-hidden="true">💬</span>
            Bình luận{comments.length > 0 ? ` (${comments.length})` : ""}
          </button>
          <button type="button" onClick={handleShare}>
            <span aria-hidden="true">↗</span>
            Chia sẻ
          </button>
        </div>
      </div>
      {shareMessage && <p className="share-message" role="status">{shareMessage}</p>}
      {showComments && (
        <section className="comments-section" aria-label="Bình luận">
          {comments.length > 0 ? (
            <div className="comments-list">
              {comments.map((comment) => (
                <div className="comment-item" key={comment.id}>
                  {comment.author === currentUserName ? (
                    <img src={publicAssetUrl("/profile-avatar.svg")} alt="" />
                  ) : (
                    <span aria-hidden="true">
                      {comment.author
                        .split(/\s+/)
                        .slice(-2)
                        .map((name) => name[0])
                        .join("")}
                    </span>
                  )}
                  <div>
                    <strong>{comment.author}</strong>
                    <p>{comment.content}</p>
                    <small>{comment.time}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="comments-empty">Chưa có bình luận nào.</p>
          )}
          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <img src={publicAssetUrl("/profile-avatar.svg")} alt="" />
            <input
              value={commentDraft}
              onChange={(event) => setCommentDraft(event.target.value)}
              placeholder="Viết bình luận..."
              aria-label="Nội dung bình luận"
              maxLength={280}
            />
            <button type="submit" disabled={!commentDraft.trim()}>
              Gửi
            </button>
          </form>
        </section>
      )}
    </article>
  );
}

export default PostCard;
