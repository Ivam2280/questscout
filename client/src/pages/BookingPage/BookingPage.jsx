import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaArrowLeft,
  FaChild,
  FaClock,
  FaRegStar,
  FaSignal,
  FaStar,
  FaTheaterMasks,
  FaUserFriends,
} from "react-icons/fa";
import { Link, useParams } from "react-router-dom";
import BookingCalendar from "../../components/BookingCalendar/BookingCalendar";
import BookingConfirmationComponent from "../../components/BookingConfirmationComponent/BookingConfirmationComponent";
import BookingFormComponent from "../../components/BookingFormComponent/BookingForm";
import ReviewForm from "../../components/ReviewForm/ReviewForm";
import ReviewList from "../../components/ReviewList/ReviewList";
import ScrollToTop from "../../components/ScrollToTopWrapper/ScrollToTopWrapper";
import SnackBar from "../../components/SnackBarComponent/SnackBar";
import { formatCurrency } from "../../utils/currency";
import { QUERY_ESCAPEROOM } from "../../utils/queries";
import "./BookingPage.css";

const pageMotion = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45 } },
  exit: { opacity: 0, y: -14, transition: { duration: 0.25 } },
};

function RoomLoadingState() {
  return (
    <main className="booking-page">
      <div className="booking-shell booking-state" role="status">
        <span className="booking-state__spinner" aria-hidden="true" />
        <h1>Loading room details</h1>
        <p>We are preparing the available dates and booking information.</p>
      </div>
    </main>
  );
}

function RoomErrorState({ message }) {
  return (
    <main className="booking-page">
      <div className="booking-shell booking-state">
        <h1>We could not load this room</h1>
        <p>{message || "Please return to the catalog and try another room."}</p>
        <Link className="booking-state__link" to="/escaperooms">
          <FaArrowLeft aria-hidden="true" /> Back to all rooms
        </Link>
      </div>
    </main>
  );
}

function BookingPage() {
  const { roomId } = useParams();
  const roomID = Number.parseInt(roomId, 10);
  const [confirmationPage, setConfirmationPage] = useState(false);
  const [formData, setFormData] = useState({
    escape_room_id: roomID,
    numberOfPlayers: 1,
    date: "",
    time: "",
  });
  const [activeImage, setActiveImage] = useState("");
  const [showReviewSuccess, setShowReviewSuccess] = useState(false);

  const { data, error, loading, refetch } = useQuery(QUERY_ESCAPEROOM, {
    variables: { id: roomID },
    skip: !Number.isInteger(roomID),
  });
  const escapeRoom = data?.getEscapeRoom;

  useEffect(() => {
    if (!escapeRoom) return;

    setFormData((current) => ({
      ...current,
      escape_room_id: roomID,
      numberOfPlayers: escapeRoom.playersMin || 1,
    }));
    setActiveImage(escapeRoom.image_url || "");
  }, [escapeRoom, roomID]);

  const handleSlotSelect = useCallback(({ date, time }) => {
    setFormData((current) => ({ ...current, date: date || "", time: time || "" }));
  }, []);

  const handleReviewSuccess = () => {
    setShowReviewSuccess(true);
    window.setTimeout(() => setShowReviewSuccess(false), 3000);
  };

  const handleReserveClick = (event) => {
    event.preventDefault();
    document.getElementById("reserve-room")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (loading) return <RoomLoadingState />;
  if (error || !escapeRoom) return <RoomErrorState message={error?.message} />;

  const images = [escapeRoom.image_url, ...(escapeRoom.gallery || [])].filter(Boolean);
  const reviews = escapeRoom.reviews || [];
  const facts = [
    { label: "Duration", value: `${escapeRoom.duration} min`, icon: <FaClock /> },
    {
      label: "Group size",
      value: `${escapeRoom.playersMin}–${escapeRoom.playersMax} players`,
      icon: <FaUserFriends />,
    },
    { label: "Age", value: escapeRoom.ageGroup, icon: <FaChild /> },
  ];

  return (
    <main className="booking-page">
      <div className="booking-shell">
        <>
          {!confirmationPage ? (
            <motion.div key="booking" {...pageMotion}>
              <Link className="booking-back-link" to="/escaperooms">
                <FaArrowLeft aria-hidden="true" /> All rooms
              </Link>

              <section className="room-overview" aria-labelledby="room-title">
                <div className="room-gallery">
                  <div className="room-gallery__main">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeImage}
                        src={activeImage || escapeRoom.image_url}
                        alt={escapeRoom.theme}
                        initial={{ opacity: 0.45 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0.45 }}
                        transition={{ duration: 0.25 }}
                      />
                    </AnimatePresence>
                  </div>

                  {images.length > 1 && (
                    <div className="room-gallery__thumbs" aria-label="Room gallery">
                      {images.map((image, index) => (
                        <button
                          type="button"
                          key={`${image}-${index}`}
                          className={activeImage === image ? "is-active" : ""}
                          onClick={() => setActiveImage(image)}
                          aria-label={`View image ${index + 1}`}
                          aria-pressed={activeImage === image}
                        >
                          <img src={image} alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="room-overview__content">
                  <h1 id="room-title">{escapeRoom.theme}</h1>
                  <div className="room-overview__meta">
                    <div
                      className="room-overview__rating"
                      aria-label={`${Number(escapeRoom.averageRating || 0).toFixed(1)} out of 5 stars`}
                    >
                      <div className="room-overview__rating-stars" aria-hidden="true">
                        {Array.from({ length: 5 }, (_, index) =>
                          index < Math.round(Number(escapeRoom.averageRating || 0))
                            ? <FaStar key={index} />
                            : <FaRegStar key={index} />,
                        )}
                      </div>
                      <strong>
                        {Number(escapeRoom.averageRating || 0) > 0
                          ? Number(escapeRoom.averageRating).toFixed(1)
                          : "New"}
                      </strong>
                    </div>
                    <div className="room-traits" aria-label="Room genre and difficulty">
                      <span>
                        <FaTheaterMasks aria-hidden="true" />
                        {escapeRoom.genre}
                      </span>
                      <span>
                        <FaSignal aria-hidden="true" />
                        {escapeRoom.difficulty}
                      </span>
                    </div>
                  </div>
                  <p className="room-overview__description">{escapeRoom.description}</p>

                  <div className="room-facts">
                    {facts.map((fact) => (
                      <div key={fact.label}>
                        <span className="room-facts__icon" aria-hidden="true">
                          {fact.icon}
                        </span>
                        <strong>{fact.value}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="room-price">
                    <span>Price per player:</span>
                    <strong>{formatCurrency(escapeRoom.price)}</strong>
                  </div>

                  <a
                    className="room-overview__cta"
                    href="#reserve-room"
                    onClick={handleReserveClick}
                  >
                    Choose a time
                  </a>
                </div>
              </section>

              <section className="reserve-section" id="reserve-room" aria-labelledby="reserve-title">
                <header className="booking-section-heading booking-section-heading--compact">
                  <div>
                    <h2 id="reserve-title">Date and time</h2>
                  </div>
                </header>

                <div className="reserve-layout">
                  <BookingCalendar
                    escapeRoomId={roomID}
                    duration={escapeRoom.duration}
                    onSelectSlot={handleSlotSelect}
                  />
                  <BookingFormComponent
                    formData={formData}
                    setFormData={setFormData}
                    setConfirmationPage={setConfirmationPage}
                    escapeRoom={escapeRoom}
                  />
                </div>
              </section>

              <section className="booking-reviews" aria-labelledby="reviews-title">
                <header className="booking-section-heading booking-section-heading--reviews booking-section-heading--compact">
                  <div>
                    <h2 id="reviews-title">Reviews</h2>
                  </div>
                </header>
                <div className="booking-reviews__layout">
                  <ReviewList reviews={reviews} />
                  <ReviewForm
                    escapeRoomId={roomID}
                    refetch={refetch}
                    onSuccess={handleReviewSuccess}
                  />
                </div>
              </section>
            </motion.div>
          ) : (
            <div key="confirmation">
              <BookingConfirmationComponent
                bookingDetails={{
                  id: typeof confirmationPage === "number" ? confirmationPage : "PENDING",
                  escapeRoomTheme: escapeRoom.theme,
                  escapeRoomImage: escapeRoom.image_url,
                  numberOfPlayers: formData.numberOfPlayers,
                  price: escapeRoom.price,
                  date: formData.date,
                  time: formData.time,
                }}
              />
            </div>
          )}
        </>
      </div>

      <AnimatePresence>
        {showReviewSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="booking-toast"
          >
            <SnackBar message="Your review has been published." />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default ScrollToTop(BookingPage);
