import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, onLike }) {
  console.log("Render NewsFeed");

  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <section className="feed" id="news-feed">
      <div className="feed-heading">
        <div>
          <p className="section-label">KHÔNG BỎ LỠ</p>
          <h2>Bảng tin</h2>
        </div>
        <span className="post-count">{posts.length} bài viết</span>
      </div>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={onLike} />
      ))}
    </section>
  );
}

export default NewsFeed;
