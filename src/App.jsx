import { useEffect, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);

  console.log("Render App");

  function handleLike(id) {
    setPosts((previousPosts) =>
      previousPosts.map((post) =>
        post.id === id ? { ...post, likes: post.likes + 1 } : post,
      ),
    );
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />
      <main className="page">
        <div className="page-toolbar">
          <span className="welcome-note">Chào bạn, hôm nay thế nào?</span>
          <button
            className="feed-toggle"
            type="button"
            aria-expanded={showFeed}
            onClick={() => setShowFeed((show) => !show)}
          >
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
        </div>
        {showFeed && <NewsFeed posts={posts} onLike={handleLike} />}
      </main>
      <Footer />
    </>
  );
}

export default App;
