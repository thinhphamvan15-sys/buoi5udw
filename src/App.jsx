import { useEffect, useState } from "react";
import Header from "./components/Header";
import HomePage from "./components/HomePage";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { publicAssetUrl } from "./utils/publicAssets";

const STORAGE_KEY = "letters-social-posts";

function getInitialPosts() {
  try {
    const savedPosts = window.localStorage.getItem(STORAGE_KEY);
    if (!savedPosts) {
      return initialPosts.map((post) => ({
        ...post,
        liked: false,
        comments: [],
        shares: 0,
        reaction: "",
        reactions: {},
      }));
    }

    const parsedPosts = JSON.parse(savedPosts);
    if (!Array.isArray(parsedPosts)) {
      throw new Error("Dữ liệu bài viết đã lưu không hợp lệ.");
    }

    return parsedPosts.map((post) => {
      const samplePost = initialPosts.find((initialPost) => initialPost.id === post.id);
      return {
        ...post,
        likes: Number.isFinite(post.likes) ? post.likes : 0,
        liked: Boolean(post.liked),
        comments: Array.isArray(post.comments) ? post.comments : [],
        shares: Number.isFinite(post.shares) ? post.shares : 0,
        reaction: typeof post.reaction === "string" ? post.reaction : "",
        reactions: post.reactions && typeof post.reactions === "object" ? post.reactions : {},
        image: typeof post.image === "string" ? post.image : samplePost?.image,
        imageAlt: typeof post.imageAlt === "string" ? post.imageAlt : samplePost?.imageAlt,
      };
    });
  } catch (error) {
    console.error("Không thể đọc bài viết đã lưu:", error);
    return initialPosts.map((post) => ({
      ...post,
      liked: false,
      comments: [],
      shares: 0,
    }));
  }
}

function App() {
  const [currentPage, setCurrentPage] = useState(() =>
    window.location.hash === "#profile" ? "profile" : "home",
  );
  const [posts, setPosts] = useState(getInitialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [storageError, setStorageError] = useState(false);

  function navigateTo(page) {
    setCurrentPage(page);
    window.location.hash = page === "profile" ? "profile" : "home";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    function syncPageFromHash() {
      if (window.location.hash === "#profile") {
        setCurrentPage("profile");
      } else if (window.location.hash === "#home") {
        setCurrentPage("home");
      }
    }

    window.addEventListener("hashchange", syncPageFromHash);
    return () => window.removeEventListener("hashchange", syncPageFromHash);
  }, []);

  function updatePosts(nextPosts) {
    setPosts(nextPosts);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPosts));
      setStorageError(false);
    } catch (error) {
      console.error("Không thể lưu bài viết:", error);
      setStorageError(true);
    }
  }

  function handleReaction(id, reaction) {
    updatePosts(
      posts.map((post) => {
        if (post.id !== id) return post;

        const previousReaction = post.reaction || "";
        const reactions = { ...(post.reactions || {}) };

        if (previousReaction) {
          reactions[previousReaction] = Math.max(
            0,
            (Number(reactions[previousReaction]) || 0) - 1,
          );
        }

        if (previousReaction === reaction) {
          return {
            ...post,
            reaction: "",
            liked: false,
            likes: Math.max(0, post.likes - 1),
            reactions,
          };
        }

        reactions[reaction] = (Number(reactions[reaction]) || 0) + 1;
        return {
          ...post,
          reaction,
          liked: reaction === "like",
          likes: previousReaction ? post.likes : post.likes + 1,
          reactions,
        };
      }),
    );
  }

  function handleComment(id, content) {
    updatePosts(
      posts.map((post) =>
        post.id === id
          ? {
              ...post,
              comments: [
                ...(Array.isArray(post.comments) ? post.comments : []),
                {
                  id: Date.now(),
                  author: "CHIẾC XE BAY",
                  content,
                  time: new Date().toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                },
              ],
            }
          : post,
      ),
    );
  }

  function handleShare(id) {
    updatePosts(
      posts.map((post) =>
        post.id === id
          ? { ...post, shares: (Number(post.shares) || 0) + 1 }
          : post,
      ),
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;

    updatePosts([
      {
        id: Date.now(),
        author: "CHIẾC XE BAY",
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        content,
        likes: 0,
        liked: false,
        comments: [],
        shares: 0,
        reaction: "",
        reactions: {},
      },
      ...posts,
    ]);
    setDraft("");
  }

  useEffect(() => {
    document.title = currentPage === "home"
      ? "Trang chủ - Letters Social"
      : `Letters Social - ${posts.length} bài viết`;
  }, [currentPage, posts.length]);

  return (
    <>
      <Header currentPage={currentPage} onNavigate={navigateTo} />
      {currentPage === "home" ? (
        <HomePage
          posts={posts}
          draft={draft}
          onDraftChange={setDraft}
          onSubmit={handleSubmit}
          onReaction={handleReaction}
          onComment={handleComment}
          onShare={handleShare}
          search={search}
          onSearch={setSearch}
          storageError={storageError}
          onNavigate={navigateTo}
        />
      ) : (
      <main className="page">
        <section className="profile-card">
          <div className="profile-cover">
            <img className="profile-cover-image" src={publicAssetUrl("/profile-cover.svg")} alt="Bình minh bên cây xanh và thư viện" />
            <div className="cover-decoration cover-decoration-one" />
            <div className="cover-decoration cover-decoration-two" />
            <div className="cover-copy">
              <span>LETTERS SOCIAL</span>
              <strong>
                Khoảnh khắc nhỏ,
                <br />
                kết nối lớn.
              </strong>
            </div>
          </div>
          <div className="profile-main">
            <img className="profile-avatar" src={publicAssetUrl("/profile-avatar.svg")} alt="Avatar của CHIẾC XE BAY" />
            <div className="profile-details">
              <div>
                <h2>CHIẾC XE BAY</h2>
                <p>Học viên · Lớp Ứng dụng Web</p>
              </div>
              <div className="profile-stats">
                <strong>{posts.length}</strong>
                <span>Bài viết</span>
              </div>
            </div>
          </div>
          <nav className="profile-tabs" aria-label="Điều hướng hồ sơ">
            <a className="is-active" href="#news-feed">
              Bài viết
            </a>
            <a href="#profile-about">Giới thiệu</a>
          </nav>
        </section>

        <div className="profile-layout">
          <aside className="profile-sidebar">
            <section className="profile-panel" id="profile-about">
              <h2>Giới thiệu</h2>
              <p>
                Đây là góc cá nhân của bạn trong cộng đồng lớp học. Chia sẻ điều
                thú vị và cùng bạn bè lưu lại những khoảnh khắc đáng nhớ.
              </p>
              <div className="profile-detail">
                <span aria-hidden="true">🎓</span>
                <span>
                  Thành viên của <strong>Lớp Ứng dụng Web</strong>
                </span>
              </div>
              <div className="profile-detail">
                <span aria-hidden="true">📝</span>
                <span>
                  Đang có <strong>{posts.length} bài viết trên trang</strong>
                </span>
              </div>
            </section>
          </aside>

          <section className="profile-timeline" aria-label="Bài viết cá nhân">
            <form className="composer" onSubmit={handleSubmit}>
              <div className="composer-author">
                <img className="composer-avatar" src={publicAssetUrl("/profile-avatar.svg")} alt="" />
                <div className="composer-author-info">
                  <strong>CHIẾC XE BAY</strong>
                  <span>
                    Đăng lên bảng tin lớp <span aria-hidden="true">🌐</span>
                  </span>
                </div>
              </div>
              <label className="visually-hidden" htmlFor="post-draft">
                Chia sẻ với lớp
              </label>
              <textarea
                id="post-draft"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="CHIẾC XE BAY đang nghĩ gì?"
                maxLength={280}
                rows={3}
              />
              <div className="composer-options" aria-label="Tùy chọn bài viết">
                <span className="composer-option">
                  <span aria-hidden="true">🖼️</span> Ảnh / video
                </span>
                <span className="composer-option">
                  <span aria-hidden="true">😊</span> Cảm xúc
                </span>
              </div>
              <div className="composer-submit-row">
                <span className="character-count">{draft.length}/280</span>
                <button className="publish-button" type="submit" disabled={!draft.trim()}>
                  Đăng
                </button>
              </div>
            </form>

            {storageError && (
              <p className="storage-warning" role="status">
                Trình duyệt không thể lưu thay đổi. Bài viết có thể mất khi bạn tải lại trang.
              </p>
            )}

            <div className="page-toolbar">
              <span className="welcome-note">Bài viết mới nhất</span>
              <button
                className="feed-toggle"
                type="button"
                aria-expanded={showFeed}
                aria-controls="news-feed"
                onClick={() => setShowFeed((show) => !show)}
              >
                {showFeed ? "Ẩn bài viết" : "Hiện bài viết"}
              </button>
            </div>
            {showFeed && (
              <NewsFeed
                posts={posts}
                onReaction={handleReaction}
                onComment={handleComment}
                onShare={handleShare}
                search={search}
                onSearch={setSearch}
              />
            )}
          </section>
        </div>
      </main>
      )}
      <Footer />
    </>
  );
}

export default App;
