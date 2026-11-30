import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  History,
  ReceiptText,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import dayjs from "dayjs";
import PayPalPaymentModal from "../../components/PayPalPaymentModal/PayPalPaymentModal";
import ProgressiveImage from "../../components/ProgressiveImage/ProgressiveImage";
import ScrollToTop from "../../components/ScrollToTopWrapper/ScrollToTopWrapper";
import SnackBar from "../../components/SnackBarComponent/SnackBar";
import { DELETE_BOOKING } from "../../utils/mutations";
import { QUERY_COMPLETEDBOOKINGS } from "../../utils/queries";
import { useUserBookingsContext } from "../../utils/UserBookingsContext";
import Auth from "../../utils/auth";
import { formatCurrency } from "../../utils/currency";
import "./MyBookingsPage.css";

function formatDate(value) {
  const date = dayjs(value);
  return date.isValid() ? date.format("ddd, MMM D, YYYY") : value;
}

function formatTime(value) {
  return String(value || "").slice(0, 5);
}

function bookingTotal(booking) {
  return booking.payment_amount ?? booking.escaperoom.price * booking.numberOfPlayers;
}

function normalizeBooking(booking, type) {
  return {
    ...booking,
    type,
    displayDate: formatDate(booking.date),
    displayTime: formatTime(booking.time),
    total: bookingTotal(booking),
  };
}

function LoadingState() {
  return (
    <main className="bookings-page">
      <div className="bookings-shell bookings-state" role="status">
        <span className="bookings-spinner" aria-hidden="true" />
        <h1>Loading bookings</h1>
        <p>Your reservations are being prepared.</p>
      </div>
    </main>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <main className="bookings-page">
      <div className="bookings-shell bookings-state">
        <h1>Bookings are unavailable</h1>
        <p>{message || "Please try again in a moment."}</p>
        <button type="button" onClick={onRetry}>Try again</button>
      </div>
    </main>
  );
}

function EmptyState({ view }) {
  const isHistory = view === "history";
  return (
    <motion.div
      className="bookings-empty"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14 }}
    >
      <span aria-hidden="true">{isHistory ? <History /> : <CalendarDays />}</span>
      <h2>{isHistory ? "No Booking History" : "No Active Bookings"}</h2>
      <p>
        {isHistory
          ? "Completed and cancelled bookings will appear here."
          : "Choose a room and reserve a time for your next visit."}
      </p>
      {!isHistory && <Link to="/escaperooms">Browse quest rooms</Link>}
    </motion.div>
  );
}

function StatusBadge({ booking }) {
  if (booking.type === "history") {
    if (booking.status === "cancelled") {
      return <span className="booking-status booking-status--cancelled"><X /> Cancelled</span>;
    }
    return <span className="booking-status booking-status--complete"><Check /> Completed</span>;
  }
  if (booking.payment_status === "completed") {
    return <span className="booking-status booking-status--paid"><Check /> Paid</span>;
  }
  return <span className="booking-status booking-status--pending">Payment pending</span>;
}

function BookingRow({ booking, onPayment, onDelete }) {
  const paid = booking.payment_status === "completed";
  const historical = booking.type === "history";
  const cancelled = booking.status === "cancelled";

  return (
    <motion.article
      className="booking-row"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14 }}
    >
      <Link className="booking-row__image" to={`/booking/${booking.escape_room_id}`} aria-label={`Open ${booking.escaperoom.theme}`}>
        <ProgressiveImage
          src={booking.escaperoom.image_url}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </Link>

      <div className="booking-row__main">
        <div className="booking-row__title-line">
          <div>
            <span>Booking №{booking.id}</span>
            <Link to={`/booking/${booking.escape_room_id}`}>{booking.escaperoom.theme}</Link>
          </div>
        </div>

        <div className="booking-row__meta">
          <div>
            <CalendarDays aria-hidden="true" />
            <strong>{booking.displayDate}</strong>
          </div>
          <div>
            <Clock3 aria-hidden="true" />
            <strong>{booking.displayTime}</strong>
          </div>
          <div>
            <UsersRound aria-hidden="true" />
            <strong>{booking.numberOfPlayers}</strong>
          </div>
        </div>

        <StatusBadge booking={booking} />
      </div>

      <div className="booking-row__aside">
        <div className="booking-row__price">
          <span>{paid || historical ? "Total:" : "Amount due:"}</span>
          <strong>{formatCurrency(booking.total)}</strong>
        </div>
        <div className={`booking-row__actions${cancelled ? " is-single" : ""}`}>
          {!cancelled && (
            <button
              type="button"
              className={paid || historical ? "is-secondary" : "is-primary"}
              onClick={() => onPayment(booking)}
            >
              {paid || historical ? <ReceiptText aria-hidden="true" /> : <CreditCard aria-hidden="true" />}
              {paid || historical ? "Details" : "Pay Now"}
            </button>
          )}
          <button type="button" className="is-danger" onClick={() => onDelete(booking)}>
            {historical ? <Trash2 aria-hidden="true" /> : <X aria-hidden="true" />}
            {historical ? "Remove" : "Cancel"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function ConfirmDialog({ booking, onClose, onConfirm, busy }) {
  const historical = booking.type === "history";
  const hasRefund = !historical && booking.payment_status === "completed" && booking.total > 0;

  return (
    <motion.div
      className="booking-dialog-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12 }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        className="booking-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-dialog-title"
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.99 }}
        transition={{ duration: 0.14 }}
      >
        <button type="button" className="booking-dialog__close" onClick={onClose} aria-label="Close dialog">
          <X aria-hidden="true" />
        </button>
        <span className="booking-dialog__icon" aria-hidden="true">
          {historical ? <Trash2 /> : <CalendarDays />}
        </span>
        <h2 id="booking-dialog-title">{historical ? "Remove from history?" : "Cancel this booking?"}</h2>
        <p>
          {historical
            ? `${booking.escaperoom.theme} will be permanently removed from your booking history.`
            : `Your reservation for ${booking.escaperoom.theme} on ${booking.displayDate} will be cancelled.`}
        </p>
        {hasRefund && (
          <div className="booking-dialog__notice">
            {booking.payment_method?.includes("Demo")
              ? "The demo payment will be cancelled. No money was charged."
              : `${formatCurrency(booking.total)} will be refunded through PayPal Sandbox.`}
          </div>
        )}
        <div className="booking-dialog__actions">
          <button type="button" onClick={onClose} disabled={busy}>Keep booking</button>
          <button type="button" className="is-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Processing…" : historical ? "Yes, Remove" : "Yes, Cancel"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function MyBookingsPage() {
  const isLoggedIn = Auth.loggedIn() && !Auth.isAdmin();
  const { userBookings, deleteABooking, loading, error, refetch: refetchUpcoming } = useUserBookingsContext();
  const {
    data: historyData,
    loading: historyLoading,
    error: historyError,
    refetch: refetchHistory,
  } = useQuery(QUERY_COMPLETEDBOOKINGS, {
    fetchPolicy: "network-only",
    skip: !isLoggedIn,
  });
  const [deleteHistoryBooking] = useMutation(DELETE_BOOKING);
  const location = useLocation();
  const [view, setView] = useState(() =>
    location.state?.bookingsView === "history" ? "history" : "upcoming",
  );
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [confirmBooking, setConfirmBooking] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [removedHistoryIds, setRemovedHistoryIds] = useState(() => new Set());
  const [snackbar, setSnackbar] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const upcoming = useMemo(
    () => (userBookings || [])
      .map((booking) => normalizeBooking(booking, "upcoming"))
      .sort((a, b) => dayjs(`${a.date} ${a.time}`).valueOf() - dayjs(`${b.date} ${b.time}`).valueOf()),
    [userBookings],
  );

  const history = useMemo(
    () => (historyData?.getCompletedBookings || [])
      .filter((booking) => !removedHistoryIds.has(booking.id))
      .map((booking) => normalizeBooking(booking, "history")),
    [historyData, removedHistoryIds],
  );
  const completedCount = useMemo(
    () => history.filter((booking) => booking.status === "completed").length,
    [history],
  );

  const visibleBookings = view === "history" ? history : upcoming;
  const showMessage = (message) => {
    setSnackbar(message);
    window.setTimeout(() => setSnackbar(""), 3200);
  };

  const changeView = (nextView) => {
    setView(nextView);
  };

  const openPayment = (booking) => {
    setSelectedBooking(booking);
    setPaymentOpen(true);
  };

  const closePayment = async () => {
    setPaymentOpen(false);
    setSelectedBooking(null);
    await Promise.allSettled([refetchUpcoming(), refetchHistory()]);
  };

  const deleteSelectedBooking = async () => {
    if (!confirmBooking) return;
    const booking = confirmBooking;
    setDeleting(true);

    try {
      if (booking.type === "history") {
        setRemovedHistoryIds((current) => new Set(current).add(booking.id));
        await deleteHistoryBooking({ variables: { booking_id: booking.id } });
        showMessage("Booking removed from history.");
      } else {
        await deleteABooking(booking.id);
        showMessage("Booking cancelled successfully.");
      }
      setConfirmBooking(null);
    } catch (deleteError) {
      if (booking.type === "history") {
        setRemovedHistoryIds((current) => {
          const next = new Set(current);
          next.delete(booking.id);
          return next;
        });
      }
      showMessage(deleteError.message || "The booking could not be updated.");
    } finally {
      setDeleting(false);
    }
  };

  const retry = () => Promise.allSettled([refetchUpcoming(), refetchHistory()]);

  if (loading || historyLoading) return <LoadingState />;
  if (error || historyError) {
    return <ErrorState message={(error || historyError)?.message} onRetry={retry} />;
  }

  return (
    <main className="bookings-page">
      <div className="bookings-shell">
        <motion.header
          className="bookings-header"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.14 }}
        >
          <div>
            <h1>Bookings</h1>
            <p>Manage upcoming visits and review your booking history.</p>
          </div>
          <div className="bookings-header__stat" aria-label={`${completedCount} completed quests`}>
            <strong>{completedCount}</strong>
            <span>Completed quests</span>
          </div>
        </motion.header>

        <div className="bookings-toolbar">
          <div className="bookings-tabs" role="tablist" aria-label="Booking type">
            <button
              type="button"
              role="tab"
              aria-selected={view === "upcoming"}
              className={view === "upcoming" ? "is-active" : ""}
              onClick={() => changeView("upcoming")}
            >
              Upcoming
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "history"}
              className={view === "history" ? "is-active" : ""}
              onClick={() => changeView("history")}
            >
              History
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={view}
            className="bookings-list"
            role="tabpanel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          >
            {visibleBookings.length === 0 ? (
              <EmptyState view={view} />
            ) : (
              visibleBookings.map((booking) => (
                <BookingRow
                  key={booking.id}
                  booking={booking}
                  onPayment={openPayment}
                  onDelete={setConfirmBooking}
                />
              ))
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {paymentOpen && selectedBooking && (
          <PayPalPaymentModal
            amount={selectedBooking.total}
            onClose={closePayment}
            bookingId={selectedBooking.id}
            bookingStatus={selectedBooking.payment_status}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmBooking && (
          <ConfirmDialog
            booking={confirmBooking}
            onClose={() => !deleting && setConfirmBooking(null)}
            onConfirm={deleteSelectedBooking}
            busy={deleting}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {snackbar && (
          <motion.div
            className="bookings-toast"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
          >
            <SnackBar message={snackbar} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default ScrollToTop(MyBookingsPage);
