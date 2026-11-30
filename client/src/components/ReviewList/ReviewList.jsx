import { useState } from "react";
import { FaRegStar, FaStar } from "react-icons/fa";

const ITEMS_PER_PAGE = 3;

function ReviewStars({ rating = 0 }) {
  const rounded = Math.round(rating);
  return (
    <div className="review-stars" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) =>
        index < rounded
          ? <FaStar key={index} aria-hidden="true" />
          : <FaRegStar key={index} aria-hidden="true" />,
      )}
    </div>
  );
}

function ReviewList({ reviews = [] }) {
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  if (reviews.length === 0) {
    return (
      <div className="review-list review-list--empty">
        <span className="review-list__empty-mark" aria-hidden="true">“</span>
        <div>
          <h3>No reviews yet</h3>
          <p>Be the first guest to share an experience with this room.</p>
        </div>
      </div>
    );
  }

  const visibleReviews = reviews.slice(0, visibleCount);
  const canShowMore = visibleCount < reviews.length;
  const canCollapse = visibleCount > ITEMS_PER_PAGE;

  return (
    <div className="review-list">
      <div className="review-list__items">
        {visibleReviews.map((review) => {
          const firstName = review.user?.firstName || "Guest";
          const lastName = review.user?.lastName || "";
          const initials = `${firstName[0] || "G"}${lastName[0] || ""}`;

          return (
            <article className="review-card" key={review.id}>
              <header className="review-card__header">
                <div className="review-card__author">
                  <span className="review-card__avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <div className="review-card__identity">
                    <strong>{firstName} {lastName}</strong>
                    <time>{review.created_at}</time>
                  </div>
                </div>
                {review.rating && <ReviewStars rating={review.rating} />}
              </header>
              {review.comment && <p>{review.comment}</p>}
              {review.reply && (
                <div className="review-card__reply">
                  <strong>QuestScout replied</strong>
                  <p>{review.reply}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {(canShowMore || canCollapse) && (
        <div className="review-list__actions">
          {canShowMore && (
            <button type="button" onClick={() => setVisibleCount((count) => count + ITEMS_PER_PAGE)}>
              Show more
            </button>
          )}
          {canCollapse && (
            <button type="button" onClick={() => setVisibleCount(ITEMS_PER_PAGE)}>
              Show less
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ReviewList;
