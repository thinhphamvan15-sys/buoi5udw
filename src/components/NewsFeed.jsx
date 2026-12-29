import PostCard from "./PostCard";

function NewsFeed({
  posts,
  currentUserName,
  onReaction,
  onComment,
  onShare,
  search,
  onSearch,
  totalPostCount = posts.length,
  sectionLabel = "TRÊN TRANG CÁ NHÂN",
  title = "Bài viết",
  hasAnyPosts = posts.length > 0,
}) {
  const normalizedSearch = search.trim().toLocaleLowerCase("vi");
  const visiblePosts = posts.filter((post) =>
    `${post.author} ${post.content}`.toLocaleLowerCase("vi").includes(normalizedSearch),
  );

  return (
    <section className="feed" id="news-feed">
      <div className="feed-heading">
        <div>
          <p className="section-label">{sectionLabel}</p>
          <h2>{title}</h2>
        </div>
        <span className="post-count">
          Đang hiển thị {visiblePosts.length}/{totalPostCount} bài viết
        </span>
      </div>

      <div className="search-box">
        <span className="search-icon" aria-hidden="true">
          ⌕
        </span>
        <label className="visually-hidden" htmlFor="post-search">
          Tìm bài viết
        </label>
        <input
          id="post-search"
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Tìm theo tên hoặc nội dung..."
        />
        {search && (
          <button
            className="clear-search"
            type="button"
            aria-label="Xóa nội dung tìm kiếm"
            onClick={() => onSearch("")}
          >
            ×
          </button>
        )}
      </div>

      {visiblePosts.length > 0 ? (
        visiblePosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUserName={currentUserName}
            onReaction={onReaction}
            onComment={onComment}
            onShare={onShare}
          />
        ))
      ) : (
        <div className="empty-state empty-feed">
          <span aria-hidden="true">
            {!hasAnyPosts ? "💌" : posts.length === 0 ? "🗂️" : "🔎"}
          </span>
          <h3>
            {!hasAnyPosts
              ? "Bảng tin đang chờ bạn"
              : posts.length === 0
                ? "Chưa có bài viết trong mục này"
                : "Chưa tìm thấy bài viết"}
          </h3>
          <p>
            {!hasAnyPosts
              ? "Hãy là người đầu tiên chia sẻ điều thú vị với cả lớp."
              : posts.length === 0
                ? "Chọn một mục khác hoặc chia sẻ bài viết mới nhé."
                : "Thử một từ khóa khác để tìm điều bạn đang tìm nhé."}
          </p>
        </div>
      )}
    </section>
  );
}

export default NewsFeed;
