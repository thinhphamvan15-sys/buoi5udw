import { POST_TOPICS } from "../data/posts";

function FeedFilters({
  selectedTopic,
  onSelectedTopicChange,
  likedOnly,
  onLikedOnlyChange,
  onClearFilters,
}) {
  const hasActiveFilter = selectedTopic !== "Tất cả" || likedOnly;

  return (
    <div className="feed-filter-controls">
      <label className="feed-topic-filter" htmlFor="topic-filter">
        Chủ đề
        <select
          id="topic-filter"
          value={selectedTopic}
          onChange={(event) => onSelectedTopicChange(event.target.value)}
        >
          <option value="Tất cả">Tất cả</option>
          {POST_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </label>
      <label className="feed-liked-filter">
        <input
          type="checkbox"
          checked={likedOnly}
          onChange={(event) => onLikedOnlyChange(event.target.checked)}
        />
        Chỉ xem bài đã thích
      </label>
      {hasActiveFilter && (
        <button
          className="feed-clear-filters"
          type="button"
          onClick={onClearFilters}
        >
          Xóa bộ lọc
        </button>
      )}
    </div>
  );
}

export default FeedFilters;
