import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaRegStar, FaStar } from "react-icons/fa";

const ITEMS_PER_PAGE = 3;

function ReviewStars({ rating = 0 }) {
  const rounded = Math.round(rating);
  return (
    <div className="review-stars" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) =>
        index < rounded ? <FaStar key={index} /> : <FaRegStar key={index} />,
      )}
    </div>
  );
}

function ReviewList({ reviews = [] }) {
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  if (reviews.length === 0) {
    return (
      <div className="review-list review-list--empty">
        <h3>No reviews yet</h3>
        <p>Be the first guest to share an experience with this room.</p>
      </div>
    );
  }

  const visibleReviews = reviews.slice(0, visibleCount);
  const canShowMore = visibleCount < reviews.length;
  const canCollapse = visibleCount > ITEMS_PER_PAGE;

  return (
    <div className="review-list">
      <div className="review-list__heading">
        <h3>What guests say</h3>
        <span>{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span>
      </div>

      <AnimatePresence initial={false}>
        {visibleReviews.map((review) => (
          <motion.article
            className="review-card"
            key={review.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <header>
              <div>
                <strong>{review.user.firstName} {review.user.lastName}</strong>
                {review.rating && <ReviewStars rating={review.rating} />}
              </div>
              <time>{review.created_at}</time>
            </header>
            {review.comment && <p>{review.comment}</p>}
            {review.reply && (
              <div className="review-card__reply">
                <strong>QuestScout replied</strong>
                <p>{review.reply}</p>
              </div>
            )}
          </motion.article>
        ))}
      </AnimatePresence>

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
