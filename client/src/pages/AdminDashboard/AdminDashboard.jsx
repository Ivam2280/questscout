import React, { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import {
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  DoorOpen,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  QUERY_ALLBOOKINGS,
  QUERY_ALLUSERS,
  QUERY_AllESCAPEROOMS,
} from "../../utils/queries";

const COLORS = {
  accent: "#ef4b3f",
  paid: "#35c58b",
  pending: "#f0aa45",
  cancelled: "#e75a62",
  grid: "#272d35",
  muted: "#8f98a5",
  text: "#f4f5f7",
};

const STATUS_COLORS = {
  Paid: COLORS.paid,
  Pending: COLORS.pending,
  Cancelled: COLORS.cancelled,
};

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value || 0);

const formatCurrency = (value) => `${formatNumber(value)} UAH`;

const getBookingAmount = (booking) =>
  Number(booking.payment_amount) ||
  Number(booking.escaperoom?.price || 0) * Number(booking.numberOfPlayers || 0);

const getBookingDateTime = (booking) => {
  const date = new Date(booking.date);
  const [hours = 0, minutes = 0] = String(booking.time || "00:00").split(":").map(Number);

  if (Number.isNaN(date.getTime())) return new Date(0);

  date.setHours(hours, minutes, 0, 0);
  return date;
};

const getBookingState = (booking) => {
  const status = String(booking.status || "").toLowerCase();
  const paymentStatus = String(booking.payment_status || "").toLowerCase();

  if (status === "cancelled" || paymentStatus === "cancelled") return "Cancelled";
  if (paymentStatus === "completed") return "Paid";
  return "Pending";
};

const formatVisitDate = (booking) => {
  const date = getBookingDateTime(booking);

  if (date.getTime() === 0) return "Date unavailable";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const MetricCard = ({ icon: Icon, label, value, note }) => (
  <article className="relative overflow-hidden rounded-xl bg-[#15191f] px-5 py-5 shadow-[0_12px_30px_rgba(0,0,0,0.18)]">
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[0.78rem] font-bold uppercase tracking-[0.14em] text-[#9099a6]">
          {label}
        </p>
        <p className="mt-3 truncate text-[1.85rem] font-bold leading-none tracking-tight text-[#f4f5f7]">
          {value}
        </p>
        <p className="mt-3 text-sm text-[#8f98a5]">{note}</p>
      </div>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#20252d] text-[#f4f5f7]">
        <Icon size={20} strokeWidth={1.9} />
      </div>
    </div>
  </article>
);

const PanelHeader = ({ icon: Icon, title, description, children }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#20252d] text-[#ef4b3f]">
        <Icon size={19} strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <h2 className="text-lg font-bold tracking-tight text-[#f4f5f7]">{title}</h2>
        <p className="mt-0.5 text-sm text-[#8f98a5]">{description}</p>
      </div>
    </div>
    {children}
  </div>
);

const StatusBadge = ({ status }) => {
  const styles = {
    Paid: "bg-emerald-500/10 text-emerald-300",
    Pending: "bg-amber-500/10 text-amber-300",
    Cancelled: "bg-rose-500/10 text-rose-300",
  };

  return (
    <span className={`inline-flex min-w-[6.5rem] items-center justify-center rounded-md px-3 py-2 text-xs font-bold uppercase tracking-[0.09em] ${styles[status]}`}>
      {status}
    </span>
  );
};

const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-40 rounded-lg border border-[#343b45] bg-[#0d1014] px-4 py-3 shadow-2xl">
      <p className="text-sm text-[#8f98a5]">{label}</p>
      <p className="mt-1 text-base font-bold text-[#f4f5f7]">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

const RecentBooking = ({ booking }) => {
  const status = getBookingState(booking);
  const customerName = [booking.user?.firstName, booking.user?.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid gap-4 border-t border-[#282e36] py-4 first:border-t-0 md:grid-cols-[0.65fr_1.25fr_1.25fr_1fr_0.8fr] md:items-center">
      <div className="flex items-center justify-between md:block">
        <span className="text-xs font-bold uppercase tracking-[0.11em] text-[#68717d] md:hidden">
          Booking
        </span>
        <span className="font-semibold text-[#d9dde3]">№{booking.id}</span>
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-[#f4f5f7]">
          {customerName || "Guest"}
        </p>
        <p className="mt-0.5 truncate text-sm text-[#7f8894]">{booking.user?.email || "—"}</p>
      </div>
      <p className="truncate font-medium text-[#c9ced5]">
        {booking.escaperoom?.theme || "Deleted room"}
      </p>
      <div>
        <p className="text-sm font-medium text-[#c9ced5]">{formatVisitDate(booking)}</p>
        <p className="mt-0.5 text-sm text-[#7f8894]">{String(booking.time || "—").slice(0, 5)}</p>
      </div>
      <div className="flex items-center justify-between gap-3 md:justify-end">
        <span className="font-semibold text-[#d9dde3] md:hidden">{formatCurrency(getBookingAmount(booking))}</span>
        <StatusBadge status={status} />
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [revenuePeriod, setRevenuePeriod] = useState(6);
  const { data: roomsData, loading: roomsLoading } = useQuery(QUERY_AllESCAPEROOMS, {
    fetchPolicy: "network-only",
  });
  const { data: bookingsData, loading: bookingsLoading } = useQuery(QUERY_ALLBOOKINGS, {
    fetchPolicy: "network-only",
  });
  const { data: usersData, loading: usersLoading } = useQuery(QUERY_ALLUSERS, {
    fetchPolicy: "network-only",
  });

  const rooms = roomsData?.getAllEscapeRooms || [];
  const bookings = bookingsData?.getAllBookings || [];
  const users = usersData?.getAllUsers || [];

  const dashboardData = useMemo(() => {
    const now = new Date();
    const paidBookings = bookings.filter((booking) => getBookingState(booking) === "Paid");
    const upcomingBookings = bookings.filter(
      (booking) =>
        getBookingState(booking) !== "Cancelled" && getBookingDateTime(booking) >= now,
    );
    const totalRevenue = paidBookings.reduce(
      (total, booking) => total + getBookingAmount(booking),
      0,
    );

    const statusData = ["Paid", "Pending", "Cancelled"]
      .map((name) => ({
        name,
        value: bookings.filter((booking) => getBookingState(booking) === name).length,
      }))
      .filter((item) => item.value > 0);

    const monthlyRevenue = [];
    for (let offset = revenuePeriod - 1; offset >= 0; offset -= 1) {
      const month = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const revenue = paidBookings
        .filter((booking) => {
          const bookingDate = getBookingDateTime(booking);
          return (
            bookingDate.getMonth() === month.getMonth() &&
            bookingDate.getFullYear() === month.getFullYear()
          );
        })
        .reduce((total, booking) => total + getBookingAmount(booking), 0);

      monthlyRevenue.push({
        name: month.toLocaleString("en-US", {
          month: "short",
          ...(revenuePeriod === 12 ? { year: "2-digit" } : {}),
        }),
        revenue,
      });
    }

    const roomPerformance = rooms
      .map((room) => {
        const roomBookings = bookings.filter(
          (booking) =>
            Number(booking.escape_room_id) === Number(room.id) ||
            booking.escaperoom?.theme === room.theme,
        );
        const completed = roomBookings.filter((booking) => getBookingState(booking) === "Paid");

        return {
          id: room.id,
          name: room.theme,
          bookings: roomBookings.length,
          revenue: completed.reduce(
            (total, booking) => total + getBookingAmount(booking),
            0,
          ),
        };
      })
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 5);

    const maxRoomBookings = Math.max(...roomPerformance.map((room) => room.bookings), 1);
    const recentBookings = [...bookings]
      .sort((a, b) => {
        const aDate = new Date(a.created_at || a.date).getTime();
        const bDate = new Date(b.created_at || b.date).getTime();
        return bDate - aDate;
      })
      .slice(0, 5);

    return {
      maxRoomBookings,
      monthlyRevenue,
      recentBookings,
      roomPerformance,
      statusData,
      totalRevenue,
      upcomingBookings: upcomingBookings.length,
    };
  }, [bookings, revenuePeriod, rooms]);

  if (roomsLoading || bookingsLoading || usersLoading) {
    return (
      <div className="flex min-h-[32rem] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#343b45] border-t-[#ef4b3f]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-10 font-['DM_Sans',sans-serif]">
      <header>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#f4f5f7]">Dashboard</h1>
          <p className="mt-1 text-base text-[#8f98a5]">
            A clear view of bookings, revenue, rooms, and customers.
          </p>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={CircleDollarSign}
          label="Revenue"
          value={formatCurrency(dashboardData.totalRevenue)}
          note="Completed payments"
        />
        <MetricCard
          icon={CalendarClock}
          label="Upcoming bookings"
          value={formatNumber(dashboardData.upcomingBookings)}
          note="Scheduled visits"
        />
        <MetricCard
          icon={Users}
          label="Customers"
          value={formatNumber(users.length)}
          note="Registered accounts"
        />
        <MetricCard
          icon={DoorOpen}
          label="Quest rooms"
          value={formatNumber(rooms.length)}
          note="Published experiences"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <article className="rounded-xl border border-[#2d343d] bg-[#15191f] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.18)] sm:p-6 xl:col-span-8">
          <PanelHeader
            icon={CircleDollarSign}
            title="Revenue"
            description="Income from completed online payments"
          >
            <div className="flex rounded-lg bg-[#0d1014] p-1">
              {[
                [3, "3M"],
                [6, "6M"],
                [12, "1Y"],
              ].map(([period, label]) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setRevenuePeriod(period)}
                  className={`min-w-12 rounded-md px-3 py-2 text-xs font-bold transition-colors ${
                    revenuePeriod === period
                      ? "bg-[#ef4b3f] text-white"
                      : "text-[#7f8894] hover:text-[#d9dde3]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </PanelHeader>

          <div className="mt-7 h-[19rem] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboardData.monthlyRevenue} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashboardRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.accent} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 5" vertical={false} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: COLORS.muted, fontSize: 13 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: COLORS.muted, fontSize: 13 }}
                  tickFormatter={(value) => (value ? formatNumber(value) : "")}
                  width={58}
                />
                <Tooltip content={<RevenueTooltip />} cursor={{ stroke: "#3b424d" }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke={COLORS.accent}
                  strokeWidth={2.5}
                  fill="url(#dashboardRevenue)"
                  activeDot={{ r: 5, strokeWidth: 0, fill: COLORS.accent }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-xl border border-[#2d343d] bg-[#15191f] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.18)] sm:p-6 xl:col-span-4">
          <PanelHeader
            icon={CheckCircle2}
            title="Booking status"
            description="Current payment distribution"
          />

          <div className="relative mx-auto mt-5 h-[14rem] w-full max-w-[19rem]">
            {dashboardData.statusData.length ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData.statusData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={67}
                      outerRadius={92}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {dashboardData.statusData.map((item) => (
                        <Cell key={item.name} fill={STATUS_COLORS[item.name]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#0d1014",
                        border: "1px solid #343b45",
                        borderRadius: "10px",
                        color: COLORS.text,
                      }}
                      itemStyle={{ color: COLORS.text }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-[#f4f5f7]">{bookings.length}</span>
                  <span className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-[#7f8894]">
                    bookings
                  </span>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#7f8894]">
                No booking data yet
              </div>
            )}
          </div>

          <div className="mt-2 space-y-2">
            {dashboardData.statusData.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-lg bg-[#101318] px-4 py-3">
                <div className="flex items-center gap-3">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[item.name] }}
                  />
                  <span className="text-sm font-medium text-[#b9c0c9]">{item.name}</span>
                </div>
                <span className="font-bold text-[#f4f5f7]">{item.value}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <article className="rounded-xl border border-[#2d343d] bg-[#15191f] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.18)] sm:p-6 xl:col-span-8">
          <PanelHeader
            icon={Clock3}
            title="Recent bookings"
            description="Latest reservations created in the system"
          />

          <div className="mt-6 hidden grid-cols-[0.65fr_1.25fr_1.25fr_1fr_0.8fr] gap-4 border-b border-[#303741] pb-3 text-xs font-bold uppercase tracking-[0.11em] text-[#68717d] md:grid">
            <span>Booking</span>
            <span>Customer</span>
            <span>Room</span>
            <span>Visit</span>
            <span className="text-right">Status</span>
          </div>

          <div className="mt-2">
            {dashboardData.recentBookings.length ? (
              dashboardData.recentBookings.map((booking) => (
                <RecentBooking key={booking.id} booking={booking} />
              ))
            ) : (
              <div className="flex min-h-44 items-center justify-center text-sm text-[#7f8894]">
                No bookings have been created yet
              </div>
            )}
          </div>
        </article>

        <article className="rounded-xl border border-[#2d343d] bg-[#15191f] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.18)] sm:p-6 xl:col-span-4">
          <PanelHeader
            icon={DoorOpen}
            title="Room performance"
            description="Bookings and paid revenue by room"
          />

          <div className="mt-7 space-y-6">
            {dashboardData.roomPerformance.length ? (
              dashboardData.roomPerformance.map((room) => (
                <div key={room.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#e7e9ed]">{room.name}</p>
                      <p className="mt-1 text-sm text-[#7f8894]">
                        {room.bookings} {room.bookings === 1 ? "booking" : "bookings"}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-[#c9ced5]">
                      {formatCurrency(room.revenue)}
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#252b33]">
                    <div
                      className="h-full rounded-full bg-[#ef4b3f]"
                      style={{
                        width: `${Math.max((room.bookings / dashboardData.maxRoomBookings) * 100, room.bookings ? 8 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="flex min-h-44 items-center justify-center text-sm text-[#7f8894]">
                No rooms available
              </div>
            )}
          </div>
        </article>
      </section>
    </div>
  );
};

export default AdminDashboard;
