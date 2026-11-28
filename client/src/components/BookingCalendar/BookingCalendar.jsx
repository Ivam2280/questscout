import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { AnimatePresence, motion } from "framer-motion";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { useRuntimeConfig } from "../../config";
import { QUERY_AVAILABLESLOTS } from "../../utils/queries";

dayjs.extend(isoWeek);
dayjs.extend(utc);
dayjs.extend(timezone);

const WORKING_HOURS = { start: 10, end: 22 };

function BookingCalendar({ escapeRoomId, duration, onSelectSlot }) {
  const { timezone: appTimezone } = useRuntimeConfig();
  const now = dayjs().tz(appTimezone);
  const initialWeek = now.startOf("isoWeek");
  const [currentWeekStart, setCurrentWeekStart] = useState(initialWeek);
  const [selectedDate, setSelectedDate] = useState(now);
  const [selectedTime, setSelectedTime] = useState(null);
  const [availableSlots, setAvailableSlots] = useState({});

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => currentWeekStart.add(index, "day")),
    [currentWeekStart],
  );

  const possibleSlots = useMemo(() => {
    const slotLength = Number(duration) > 0 ? Number(duration) : 60;
    const slots = [];
    let cursor = now.hour(WORKING_HOURS.start).minute(0).second(0);
    const closingTime = now.hour(WORKING_HOURS.end).minute(0).second(0);

    while (cursor.add(slotLength, "minute").isSame(closingTime) || cursor.add(slotLength, "minute").isBefore(closingTime)) {
      slots.push(cursor.format("HH:mm:ss"));
      cursor = cursor.add(slotLength, "minute");
    }

    return slots;
  }, [duration, now.valueOf()]);

  const { data, error, loading } = useQuery(QUERY_AVAILABLESLOTS, {
    variables: {
      escape_room_id: escapeRoomId,
      start_date: currentWeekStart.format("YYYY-MM-DD"),
      end_date: currentWeekStart.add(6, "day").format("YYYY-MM-DD"),
    },
    fetchPolicy: "network-only",
  });

  useEffect(() => {
    if (!data?.availableSlots) return;

    const slotsByDate = data.availableSlots.reduce((result, slot) => {
      const date = dayjs(slot.date).format("YYYY-MM-DD");
      result[date] = [...(result[date] || []), slot.time];
      return result;
    }, {});

    const today = dayjs().tz(appTimezone);
    const selectedDay = currentWeekStart.isSame(today.startOf("isoWeek"), "day")
      ? today
      : currentWeekStart;

    setAvailableSlots(slotsByDate);
    setSelectedDate(selectedDay);
    setSelectedTime(null);
    onSelectSlot({ date: null, time: null });
  }, [appTimezone, currentWeekStart, data, onSelectSlot]);

  const changeWeek = (weekStart) => {
    setCurrentWeekStart(weekStart);
    setAvailableSlots({});
    setSelectedDate(weekStart);
    setSelectedTime(null);
    onSelectSlot({ date: null, time: null });
  };

  const selectDate = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    onSelectSlot({ date: null, time: null });
  };

  const selectTime = (time) => {
    const nextTime = selectedTime === time ? null : time;
    setSelectedTime(nextTime);
    onSelectSlot({
      date: nextTime ? selectedDate.format("YYYY-MM-DD") : null,
      time: nextTime,
    });
  };

  const isSlotAvailable = (date, time) => {
    const dateString = date.format("YYYY-MM-DD");
    const slotDateTime = dayjs.tz(`${dateString}T${time}`, appTimezone);
    return slotDateTime.isAfter(dayjs()) && availableSlots[dateString]?.includes(time);
  };

  const previousWeek = currentWeekStart.subtract(7, "day");
  const canGoBack = previousWeek.isSame(initialWeek, "day") || previousWeek.isAfter(initialWeek, "day");

  if (error) {
    return (
      <div className="booking-calendar booking-calendar--error" role="alert">
        <strong>Times are temporarily unavailable</strong>
        <span>Please refresh the page or try again in a moment.</span>
      </div>
    );
  }

  return (
    <div className="booking-calendar">
      <div className="booking-calendar__nav">
        <button
          type="button"
          onClick={() => canGoBack && changeWeek(previousWeek)}
          disabled={!canGoBack}
          aria-label="Previous week"
        >
          <FaChevronLeft aria-hidden="true" />
        </button>
        <div>
          <strong>{selectedDate.format("dddd, MMMM D")}</strong>
        </div>
        <button
          type="button"
          onClick={() => changeWeek(currentWeekStart.add(7, "day"))}
          aria-label="Next week"
        >
          <FaChevronRight aria-hidden="true" />
        </button>
      </div>

      <div className="booking-calendar__days" aria-label="Choose a date">
        {weekDays.map((day) => {
          const isSelected = selectedDate?.isSame(day, "day");
          const isToday = day.isSame(now, "day");
          const isPast = day.isBefore(now, "day");

          return (
            <button
              type="button"
              key={day.format("YYYY-MM-DD")}
              disabled={isPast}
              className={`${isSelected ? "is-selected" : ""} ${isToday ? "is-today" : ""}`}
              onClick={() => selectDate(day)}
              aria-label={day.format("dddd, MMMM D, YYYY")}
              aria-pressed={isSelected}
            >
              <span>{day.format("ddd")}</span>
              <strong>{day.format("D")}</strong>
            </button>
          );
        })}
      </div>

      <div className="booking-calendar__times">
        {loading ? (
          <div className="booking-calendar__loading" role="status">
            Loading available times…
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDate.format("YYYY-MM-DD")}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="booking-calendar__time-grid"
            >
              {possibleSlots.map((time) => {
                const available = isSlotAvailable(selectedDate, time);
                const selected = selectedTime === time;
                const label = dayjs(`2023-01-01T${time}`).format("HH:mm");

                return (
                  <button
                    type="button"
                    key={time}
                    onClick={() => available && selectTime(time)}
                    disabled={!available}
                    className={`bc-time-slot ${available ? "available" : "unavailable"} ${selected ? "selected" : ""}`}
                    aria-pressed={selected}
                  >
                    {label}
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

export default BookingCalendar;
