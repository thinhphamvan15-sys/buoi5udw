function PostCard({ post, onLike }) {
  console.log("Render PostCard:", post.id);

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author">
          <span className="avatar" aria-hidden="true">
            {post.author
              .split(/\s+/)
              .slice(-2)
              .map((name) => name[0])
              .join("")}
          </span>
          <div className="post-author-info">
            <strong>{post.author}</strong>
            <span>{post.time} · Hôm nay</span>
          </div>
        </div>
        <span className="post-menu" aria-hidden="true">
          ···
        </span>
      </div>
      <p>{post.content}</p>
      <div className="post-actions">
        <span className="like-count">
          <span className="like-dot" aria-hidden="true">
            ♥
          </span>
          {post.likes} lượt thích
        </span>
        <button type="button" onClick={() => onLike(post.id)}>
          <span aria-hidden="true">♡</span>
          Thích
        </button>
      </div>
    </article>
  );
}

export default PostCard;
