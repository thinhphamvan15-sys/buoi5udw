import { useState } from "react";
import FeedFilters from "./FeedFilters";
import NewsFeed from "./NewsFeed";
import { publicAssetUrl } from "../utils/publicAssets";
import { POST_TOPICS } from "../data/posts";

function HomePage({
  posts,
  userName,
  draft,
  onDraftChange,
  onSubmit,
  onReaction,
  onComment,
  onShare,
  search,
  onSearch,
  storageError,
  onNavigate,
  selectedTopic,
  onSelectedTopicChange,
  likedOnly,
  onLikedOnlyChange,
  onClearFilters,
}) {
  const [feedFilter, setFeedFilter] = useState("all");
  const [showForm, setShowForm] = useState(true);
  const [postTopic, setPostTopic] = useState(POST_TOPICS[2]);
  const totalReactions = posts.reduce(
    (total, post) => total + (Number(post.likes) || 0),
    0,
  );
  const totalComments = posts.reduce(
    (total, post) => total + (Array.isArray(post.comments) ? post.comments.length : 0),
    0,
  );

  let filteredPosts = [...posts];
  if (feedFilter === "mine") {
    filteredPosts = posts.filter((post) => post.author === userName);
  } else if (feedFilter === "friends") {
    filteredPosts = posts.filter((post) => post.author !== userName);
  } else if (feedFilter === "popular") {
    filteredPosts.sort((first, second) => {
      const score = (post) =>
        (Number(post.likes) || 0) +
        (Array.isArray(post.comments) ? post.comments.length * 2 : 0);
      return score(second) - score(first);
    });
  }
  filteredPosts = filteredPosts.filter(
    (post) =>
      (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
      (!likedOnly || post.liked),
  );
  return (
    <main className="home-page">
      <aside className="home-sidebar home-sidebar-left">
        <button
          className="home-profile-link"
          type="button"
          onClick={() => onNavigate("profile")}
        >
          <img src={publicAssetUrl("/profile-avatar.svg")} alt="" />
          <strong>{userName}</strong>
        </button>
        <button
          className="home-menu-item is-active"
          type="button"
          onClick={() => onNavigate("home")}
        >
          <span aria-hidden="true">⌂</span> Bảng tin
        </button>
        <button
          className="home-menu-item"
          type="button"
          onClick={() => onNavigate("profile")}
        >
          <span aria-hidden="true">👤</span> Trang cá nhân
        </button>
        <div className="home-sidebar-divider" />
        <h2>Lối tắt của bạn</h2>
        <div className="shortcut-item">
          <span className="shortcut-icon">🎓</span>
          <span>Lớp Ứng dụng Web</span>
        </div>
        <div className="shortcut-item">
          <span className="shortcut-icon">💬</span>
          <span>Letters Social Mini</span>
        </div>
        <button
          className="home-menu-item"
          type="button"
          onClick={() => setFeedFilter("mine")}
        >
          <span aria-hidden="true">✍️</span> Bài viết của bạn
        </button>
        <button
          className="home-menu-item"
          type="button"
          onClick={() => setFeedFilter("popular")}
        >
          <span aria-hidden="true">🔥</span> Đang nổi bật
        </button>
      </aside>

      <section className="home-main" aria-label="Bảng tin trang chủ">
        <section className="home-hero">
          <div className="home-hero-content">
            <span className="home-hero-kicker">
              <span aria-hidden="true">✦</span> KHÔNG GIAN CỦA LỚP MÌNH
            </span>
            <h1>
              Chào ngày mới,
              <br />
              <span>{userName}.</span>
            </h1>
            <p>
              Chia sẻ ý tưởng, bắt nhịp cùng lớp và lưu lại những khoảnh khắc
              đáng nhớ.
            </p>
            <div className="home-hero-actions">
              <button type="button" onClick={() => setShowForm(true)}>
                <span aria-hidden="true">＋</span> Chia sẻ ngay
              </button>
              <button
                className="home-hero-secondary"
                type="button"
                onClick={() => onNavigate("profile")}
              >
                Xem hồ sơ <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
          <div className="home-hero-orbit" aria-hidden="true">
            <span>LS</span>
            <i>✦</i>
          </div>
          <div className="home-hero-stats">
            <div>
              <strong>{posts.length}</strong>
              <span>BÀI VIẾT</span>
            </div>
            <div>
              <strong>{totalReactions}</strong>
              <span>LƯỢT THÍCH</span>
            </div>
            <div>
              <strong>{totalComments}</strong>
              <span>BÌNH LUẬN</span>
            </div>
          </div>
        </section>

        <div className="home-feed-toolbar">
          <div>
            <span className="home-feed-kicker">DÒNG CHẢY CỦA LỚP</span>
            <h2>Bảng tin</h2>
          </div>
          <span className="home-live-indicator">
            <i /> ĐANG HOẠT ĐỘNG
          </span>
          <button
            className="form-toggle"
            type="button"
            aria-expanded={showForm}
            onClick={() => setShowForm((visible) => !visible)}
          >
            {showForm ? "Ẩn biểu mẫu" : "Tạo bài viết"}
          </button>
        </div>

        <nav className="home-feed-filters" aria-label="Lọc bài viết">
          {[
            { id: "all", label: "Tất cả bài viết", icon: "▤" },
            { id: "friends", label: "Bạn bè", icon: "◉" },
            { id: "mine", label: "Bài của tôi", icon: "✎" },
            { id: "popular", label: "Nổi bật", icon: "↗" },
          ].map((filter) => (
            <button
              key={filter.id}
              className={feedFilter === filter.id ? "is-active" : ""}
              type="button"
              aria-pressed={feedFilter === filter.id}
              onClick={() => setFeedFilter(filter.id)}
            >
              <span aria-hidden="true">{filter.icon}</span>
              {filter.label}
            </button>
          ))}
        </nav>

        <FeedFilters
          selectedTopic={selectedTopic}
          onSelectedTopicChange={onSelectedTopicChange}
          likedOnly={likedOnly}
          onLikedOnlyChange={onLikedOnlyChange}
          onClearFilters={onClearFilters}
        />

        {showForm && (
          <form
            className="composer home-composer"
            id="home-composer"
            onSubmit={(event) => onSubmit(event, postTopic)}
          >
            <div className="composer-author">
              <img className="composer-avatar" src={publicAssetUrl("/profile-avatar.svg")} alt="" />
              <div className="composer-author-info">
                <strong>{userName}</strong>
                <span>Đăng lên bảng tin lớp 🌐</span>
              </div>
            </div>
            <label className="visually-hidden" htmlFor="home-post-draft">
              Chia sẻ với lớp
            </label>
            <textarea
              id="home-post-draft"
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              placeholder={`${userName} đang nghĩ gì?`}
              maxLength={280}
              rows={3}
            />
            <label className="composer-topic" htmlFor="home-post-topic">
              Chủ đề
              <select
                id="home-post-topic"
                value={postTopic}
                onChange={(event) => setPostTopic(event.target.value)}
              >
                {POST_TOPICS.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </label>
            <div className="composer-submit-row">
              <span className="character-count">{draft.length}/280</span>
              <button
                className="publish-button"
                type="submit"
                disabled={!draft.trim()}
              >
                Đăng
              </button>
            </div>
          </form>
        )}

        {storageError && (
          <p className="storage-warning" role="status">
            Trình duyệt không thể lưu thay đổi. Bài viết có thể mất khi bạn tải
            lại trang.
          </p>
        )}

        <NewsFeed
          posts={filteredPosts}
          currentUserName={userName}
          hasAnyPosts={posts.length > 0}
          onReaction={onReaction}
          onComment={onComment}
          onShare={onShare}
          search={search}
          onSearch={onSearch}
          totalPostCount={posts.length}
          sectionLabel={
            feedFilter === "popular"
              ? "ĐƯỢC QUAN TÂM NHIỀU"
              : feedFilter === "mine"
                ? "GÓC CỦA BẠN"
                : feedFilter === "friends"
                  ? "CẬP NHẬT TỪ BẠN BÈ"
                  : "BẢNG TIN LỚP HỌC"
          }
          title={
            feedFilter === "popular"
              ? "Đang nổi bật"
              : feedFilter === "mine"
                ? "Bài viết của bạn"
                : feedFilter === "friends"
                  ? "Từ bạn bè"
                  : "Mới nhất"
          }
        />
      </section>

      <aside className="home-sidebar home-sidebar-right">
        <section className="home-info-card">
          <div className="home-community-heading">
            <span aria-hidden="true">✦</span>
            <p className="section-label">CỘNG ĐỒNG</p>
          </div>
          <h2>Lớp Ứng dụng Web</h2>
          <p>
            Chia sẻ khoảnh khắc, cập nhật bài viết mới và kết nối cùng các bạn
            trong lớp.
          </p>
          <div className="community-stat">
            <span aria-hidden="true">📝</span>
            <strong>{posts.length} bài viết trên bảng tin</strong>
          </div>
        </section>
        <section className="home-info-card">
          <div className="home-community-heading">
            <span aria-hidden="true">＋</span>
            <p className="section-label">GỢI Ý KẾT NỐI</p>
          </div>
          <div className="suggestion-row">
            <span className="suggestion-avatar">MA</span>
            <div>
              <strong>Nguyễn Minh Anh</strong>
              <span>Cùng lớp với bạn</span>
            </div>
          </div>
          <div className="suggestion-row">
            <span className="suggestion-avatar suggestion-avatar-green">QB</span>
            <div>
              <strong>Trần Quốc Bảo</strong>
              <span>Cùng lớp với bạn</span>
            </div>
          </div>
          <button
            className="home-suggestion-action"
            type="button"
            onClick={() => setFeedFilter("friends")}
          >
            Xem bài viết bạn bè <span aria-hidden="true">→</span>
          </button>
        </section>
        <p className="home-footer-note">© 2026 Letters Social Mini</p>
      </aside>
    </main>
  );
}

export default HomePage;
