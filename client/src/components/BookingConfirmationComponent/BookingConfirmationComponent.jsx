import { useLayoutEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaCalendarAlt,
  FaClock,
  FaCreditCard,
  FaUserFriends,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { formatCurrency } from "../../utils/currency";
import { QUERY_SINGLEBOOKING } from "../../utils/queries";
import PayPalPaymentModal from "../PayPalPaymentModal/PayPalPaymentModal";
import ProgressiveImage from "../ProgressiveImage/ProgressiveImage";

function BookingConfirmationComponent({ bookingDetails }) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const totalPrice = bookingDetails.price * bookingDetails.numberOfPlayers;
  const bookingId = bookingDetails.id;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const { data } = useQuery(QUERY_SINGLEBOOKING, {
    variables: { booking_id: bookingId },
    skip: typeof bookingId !== "number",
  });
  const isPaid = data?.getSingleBooking?.payment_status === "completed";

  const details = [
    {
      label: "Date",
      value: dayjs(bookingDetails.date).format("ddd, MMM D, YYYY"),
      icon: <FaCalendarAlt />,
    },
    {
      label: "Time",
      value: bookingDetails.time?.slice(0, 5),
      icon: <FaClock />,
    },
    {
      label: "Players",
      value: bookingDetails.numberOfPlayers,
      icon: <FaUserFriends />,
    },
  ];

  return (
    <section className="booking-confirmation" aria-labelledby="confirmation-title">
      <motion.div
        className="booking-confirmation__card"
        initial={{ opacity: 0.72, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
      >
        <div className="booking-confirmation__image">
          <ProgressiveImage
            src={bookingDetails.escapeRoomImage}
            alt={bookingDetails.escapeRoomTheme}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div>
            <strong>{bookingDetails.escapeRoomTheme}</strong>
          </div>
        </div>

        <div className="booking-confirmation__content">
          <p className="booking-confirmation__eyebrow">Booking №{bookingId}</p>
          <h1 id="confirmation-title">Your time is reserved</h1>
          <p className="booking-confirmation__intro">
            The booking has been added to your account. Complete the payment now or return to it later from My Bookings.
          </p>

          <div className="booking-confirmation__details">
            {details.map((item) => (
              <div key={item.label}>
                <span aria-hidden="true">{item.icon}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>

          <div className="booking-confirmation__total">
            <span>Total:</span>
            <strong>{formatCurrency(totalPrice)}</strong>
          </div>

          <div className="booking-confirmation__actions">
            {!isPaid && (
              <button type="button" onClick={() => setShowPaymentModal(true)}>
                <FaCreditCard aria-hidden="true" /> Pay now
              </button>
            )}
            <Link to="/mybookings">View my bookings</Link>
          </div>

        </div>
      </motion.div>

      <AnimatePresence>
        {showPaymentModal && (
          <PayPalPaymentModal
            amount={totalPrice}
            onClose={() => setShowPaymentModal(false)}
            bookingId={bookingId}
            bookingStatus={isPaid ? "completed" : "pending"}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

export default BookingConfirmationComponent;
