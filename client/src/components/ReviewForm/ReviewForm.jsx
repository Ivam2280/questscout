import { useState } from "react";
import { useMutation } from "@apollo/client";
import { FaLock, FaRegStar, FaStar } from "react-icons/fa";
import Auth from "../../utils/auth";
import { CREATE_REVIEW } from "../../utils/mutations";

function RatingInput({ rating, setRating }) {
  const [hoveredRating, setHoveredRating] = useState(0);
  const activeRating = hoveredRating || rating;

  return (
    <div className="review-rating-input" onMouseLeave={() => setHoveredRating(0)}>
      {Array.from({ length: 5 }, (_, index) => {
        const value = index + 1;
        const active = activeRating >= value;
        return (
          <button
            type="button"
            key={value}
            onMouseEnter={() => setHoveredRating(value)}
            onFocus={() => setHoveredRating(value)}
            onBlur={() => setHoveredRating(0)}
            onClick={() => setRating(value === rating ? null : value)}
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            aria-pressed={rating === value}
          >
            {active ? <FaStar /> : <FaRegStar />}
          </button>
        );
      })}
    </div>
  );
}

function ReviewForm({ escapeRoomId, refetch, onSuccess }) {
  const [rating, setRating] = useState(null);
  const [comment, setComment] = useState("");
  const [createReview, { loading }] = useMutation(CREATE_REVIEW);
  const isLoggedIn = Auth.loggedIn();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!rating && !comment.trim()) return;

    try {
      await createReview({
        variables: {
          escape_room_id: escapeRoomId,
          rating,
          comment: comment.trim(),
        },
      });
      setRating(null);
      setComment("");
      onSuccess?.();
      await refetch();
    } catch (error) {
      console.error("Review submission failed:", error);
    }
  };

  return (
    <div className="review-form">
      <h3>Share your experience</h3>
      <p>Your feedback helps other teams choose the right room.</p>

      {!isLoggedIn ? (
        <div className="review-form__locked">
          <FaLock aria-hidden="true" />
          <strong>Sign in to leave a review</strong>
          <span>Only signed-in guests can publish feedback.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label className="review-form__rating-label">
            <span>Your rating:</span>
            <RatingInput rating={rating} setRating={setRating} />
          </label>
          <label>
            <span>Your review:</span>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="What did your team enjoy?"
              maxLength={1000}
            />
          </label>
          <button type="submit" disabled={loading || (!rating && !comment.trim())}>
            {loading ? "Publishing…" : "Publish review"}
          </button>
        </form>
      )}
    </div>
  );
}

export default ReviewForm;
