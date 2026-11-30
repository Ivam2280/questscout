import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaCheck, FaLock, FaMinus, FaPlus, FaUserFriends } from "react-icons/fa";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import Auth from "../../utils/auth";
import { formatCurrency } from "../../utils/currency";
import { useUserBookingsContext } from "../../utils/UserBookingsContext";
import SnackBar from "../SnackBarComponent/SnackBar";

function BookingForm({ formData, setFormData, setConfirmationPage, escapeRoom }) {
  const { createABooking } = useUserBookingsContext();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isLoggedIn = Auth.loggedIn();
  const minPlayers = escapeRoom?.playersMin ?? 1;
  const maxPlayers = escapeRoom?.playersMax ?? 1;
  const players = formData.numberOfPlayers || minPlayers;
  const total = (escapeRoom?.price || 0) * players;
  const hasSelectedSlot = Boolean(formData.date && formData.time);

  useEffect(() => {
    setFormData((current) => {
      if (current.numberOfPlayers >= minPlayers && current.numberOfPlayers <= maxPlayers) {
        return current;
      }
      return { ...current, numberOfPlayers: minPlayers };
    });
  }, [maxPlayers, minPlayers, setFormData]);

  const showMessage = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3200);
  };

  const adjustPlayers = (difference) => {
    const nextValue = players + difference;
    if (nextValue < minPlayers || nextValue > maxPlayers) return;
    setFormData((current) => ({ ...current, numberOfPlayers: nextValue }));
  };

  const bookRoom = async (event) => {
    event.preventDefault();

    if (!isLoggedIn) {
      showMessage("Sign in before booking a room.");
      return;
    }
    if (!hasSelectedSlot) {
      showMessage("Choose an available date and time first.");
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = await createABooking({
        escape_room_id: formData.escape_room_id,
        numberOfPlayers: players,
        date: formData.date,
        time: formData.time,
      });
      setConfirmationPage(booking.id);
    } catch (error) {
      console.error("Booking failed:", error);
      showMessage("This time could not be booked. Please select another one.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <aside className="booking-summary" aria-label="Booking summary">
      <form id="booking-form" onSubmit={bookRoom}>
        <div className="booking-summary__heading">
          <h3>Your visit</h3>
        </div>

        <div className="booking-summary__players">
          <div>
            <FaUserFriends aria-hidden="true" />
            <span>
              <strong>Group size:</strong>
              <small>{minPlayers}–{maxPlayers} players</small>
            </span>
          </div>
          <div className="booking-stepper" aria-label="Number of players">
            <button
              type="button"
              onClick={() => adjustPlayers(-1)}
              disabled={players <= minPlayers}
              aria-label="Remove player"
            >
              <FaMinus aria-hidden="true" />
            </button>
            <AnimatePresence mode="wait">
              <motion.strong
                key={players}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                {players}
              </motion.strong>
            </AnimatePresence>
            <button
              type="button"
              onClick={() => adjustPlayers(1)}
              disabled={players >= maxPlayers}
              aria-label="Add player"
            >
              <FaPlus aria-hidden="true" />
            </button>
          </div>
        </div>

        <dl className="booking-summary__details">
          <div>
            <dt>Date:</dt>
            <dd>{formData.date ? dayjs(formData.date).format("ddd, MMM D, YYYY") : "Not selected"}</dd>
          </div>
          <div>
            <dt>Time:</dt>
            <dd>{formData.time ? formData.time.slice(0, 5) : "Not selected"}</dd>
          </div>
          <div>
            <dt>Price:</dt>
            <dd>{formatCurrency(escapeRoom?.price)} × {players}</dd>
          </div>
        </dl>

        <div className="booking-summary__total">
          <span>Total:</span>
          <strong>{formatCurrency(total)}</strong>
        </div>

        {isLoggedIn ? (
          <button
            type="submit"
            className="booking-summary__submit"
            disabled={isSubmitting || !hasSelectedSlot}
          >
            {isSubmitting ? (
              <>
                <span className="booking-button-spinner" aria-hidden="true" /> Booking…
              </>
            ) : (
              <>
                <FaCheck aria-hidden="true" /> {hasSelectedSlot ? "Book this time" : "Choose a time"}
              </>
            )}
          </button>
        ) : (
          <Link className="booking-summary__submit" to="/login">
            <FaLock aria-hidden="true" /> Sign in to book
          </Link>
        )}

      </form>

      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="booking-toast"
          >
            <SnackBar message={message} />
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}

export default BookingForm;
