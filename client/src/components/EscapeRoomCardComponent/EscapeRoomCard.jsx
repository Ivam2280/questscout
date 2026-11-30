import { useState } from "react";
import { Link } from "react-router-dom";
import { FaUsers, FaClock, FaChild, FaArrowRight } from "react-icons/fa";
import { formatCurrency } from "../../utils/currency";
import ProgressiveImage from "../ProgressiveImage/ProgressiveImage";

/* Card styles live in this file. They are injected into <head> once,
   at module load, so N cards on the page don't produce N <style> tags.
   A string (not inline style objects) is used on purpose: hover,
   :focus-visible, container queries and prefers-reduced-motion
   can't be expressed with the `style` prop. */
const STYLES = `
.room-card {
  --room-accent: #ef4a3b;
  --room-border: #222227;

  display: flex;
  height: 100%;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--room-border);
  border-radius: 6px;
  color: inherit;
  background: #0c0c0e;
  text-decoration: none;
  container-type: inline-size;
  transition:
    border-color 200ms ease,
    box-shadow 200ms ease;
}

.room-card:focus-visible {
  outline: 2px solid var(--room-accent);
  outline-offset: 3px;
}

.room-card__media {
  position: relative;
  aspect-ratio: 16 / 10;
  /* -1px + isolation: the scaled image and the lifted card are composited
     on separate layers, and at fractional pixel positions the browser can
     leave a light 1px seam between media and body. The body below covers
     the overlap. */
  margin-bottom: -1px;
  overflow: hidden;
  isolation: isolate;
  background: #0c0c0e;
}

.room-card__media::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    0deg,
    #0c0c0e 0%,
    rgba(12, 12, 14, 0.35) 22%,
    transparent 50%
  );
  content: "";
  pointer-events: none;
}

.room-card__image,
.room-card__placeholder {
  width: 100%;
  height: 100%;
}

.room-card__image-shell {
  --progressive-image-opacity: 0.88;
}

.room-card__image {
  display: block;
  object-fit: cover;
  backface-visibility: hidden;
  opacity: 0.88;
  transition:
    transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1),
    opacity 300ms ease;
}

.room-card__placeholder {
  background:
    radial-gradient(circle at 30% 20%, rgba(239, 74, 59, 0.18), transparent 60%),
    #151518;
}

.room-card__head {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.room-card__genre {
  overflow: hidden;
  color: #e74c3c;
  font-family: Barlow, sans-serif;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  line-height: 1;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

.room-card__body {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  background: #0c0c0e;
  flex-direction: column;
  gap: 14px;
  padding: clamp(14px, 5cqw, 20px);
}

.room-card__title {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: #ffffff;
  font-family: Barlow, sans-serif;
  font-size: clamp(1.25rem, 6.4cqw, 1.65rem);
  font-weight: 900;
  letter-spacing: 0.01em;
  line-height: 1.02;
  text-transform: uppercase;
  text-wrap: balance;
  transition: color 200ms ease;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.room-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin: 0;
  padding: 0;
  color: #b0b0ba;
  font-family: "DM Sans", sans-serif;
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1;
  list-style: none;
}

.room-card__meta li {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
}

.room-card__meta svg {
  flex-shrink: 0;
  color: var(--room-accent);
  font-size: 0.95rem;
}

.room-card__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.room-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid #1c1c21;
}

.room-card__footer.is-cta-only {
  justify-content: flex-end;
}

.room-card__price {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin: 0;
  font-family: Barlow, sans-serif;
  white-space: nowrap;
}

.room-card__price strong {
  color: #ffffff;
  font-size: 1.25rem;
  font-weight: 900;
  letter-spacing: 0.02em;
  line-height: 1;
}

.room-card__price span {
  color: #8f8f99;
  font-size: 0.8rem;
  font-weight: 700;
}

.room-card__cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border: 1px solid rgba(239, 74, 59, 0.48);
  border-radius: 3px;
  color: #ffffff;
  background: rgba(239, 74, 59, 0.1);
  font-family: Barlow, sans-serif;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  line-height: 1;
  text-transform: uppercase;
  transition:
    background-color 200ms ease,
    border-color 200ms ease;
}

.room-card__cta svg {
  font-size: 0.7rem;
  transition: transform 200ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .room-card:hover {
    border-color: rgba(239, 74, 59, 0.6);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45), 0 0 28px rgba(239, 74, 59, 0.08);
  }

  .room-card:hover .room-card__image {
    opacity: 1;
    transform: scale(1.04);
  }

  .room-card:hover .room-card__image-shell {
    --progressive-image-opacity: 1;
  }

  .room-card:hover .room-card__title {
    color: #ef4a3b;
  }

  .room-card:hover .room-card__cta {
    border-color: var(--room-accent);
    background: var(--room-accent);
  }

  .room-card:hover .room-card__cta svg {
    transform: translateX(3px);
  }
}

@container (max-width: 300px) {
  .room-card__meta {
    gap: 8px 14px;
    font-size: 0.8rem;
  }

  .room-card__cta {
    padding: 8px 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .room-card,
  .room-card__image,
  .room-card__title,
  .room-card__cta,
  .room-card__cta svg {
    transition: none;
  }

  .room-card:hover .room-card__image,
  .room-card:hover .room-card__cta svg {
    transform: none;
  }
}
`;

const STYLE_ELEMENT_ID = "room-card-styles";

if (typeof document !== "undefined" && !document.getElementById(STYLE_ELEMENT_ID)) {
  const styleElement = document.createElement("style");
  styleElement.id = STYLE_ELEMENT_ID;
  styleElement.textContent = STYLES;
  document.head.appendChild(styleElement);
}

const EscapeRoomCard = ({ room, priority = false }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const ageValue = room.ageGroup || "16+";
  const hasImage = Boolean(room.image_url) && !imageFailed;
  const hasPrice = room.price != null;

  return (
    <Link to={`/booking/${room.id}`} className="room-card">
      <div className="room-card__media">
        {hasImage ? (
          <ProgressiveImage
            className="room-card__image-shell"
            imageClassName="room-card__image"
            src={room.image_url}
            alt=""
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="room-card__placeholder" aria-hidden="true" />
        )}
      </div>

      <div className="room-card__body">
        <div className="room-card__head">
          {room.genre && <span className="room-card__genre">{room.genre}</span>}
          <h3 className="room-card__title">{room.theme}</h3>
        </div>

        <ul className="room-card__meta">
          <li>
            <FaUsers aria-hidden="true" />
            <span className="room-card__sr">Players: </span>
            {room.playersMin}–{room.playersMax}
          </li>
          <li>
            <FaChild aria-hidden="true" />
            <span className="room-card__sr">Age: </span>
            {ageValue}
          </li>
          <li>
            <FaClock aria-hidden="true" />
            <span className="room-card__sr">Duration: </span>
            {room.duration} min
          </li>
        </ul>

        <div className={`room-card__footer${hasPrice ? "" : " is-cta-only"}`}>
          {hasPrice && (
            <p className="room-card__price">
              <strong>{formatCurrency(room.price)}</strong>
              <span>/ ticket</span>
            </p>
          )}
          <span className="room-card__cta">
            Book
            <FaArrowRight aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default EscapeRoomCard;
