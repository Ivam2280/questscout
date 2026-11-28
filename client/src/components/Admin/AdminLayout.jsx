import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Auth from "../../utils/auth";
import {
  LayoutDashboard,
  DoorOpen,
  CalendarDays,
  Users,
  MessageSquareText,
  LogOut,
  Menu,
  ChevronLeft
} from "lucide-react";

const GlobalStyles = () => (
  <style>{`
    :root {
      --red: #c0392b;
      --red-hi: #e74c3c;
      --ink: #0b0d10;
      --smoke: #12151a;
      --ash: #1c1c1f;
      --fog: #2b3038;
      --slate: #8a8a96;
      --pale: #d6d6e0;
      --white: #f0f0f5;
    }

    .admin-page {
      background:
        radial-gradient(circle at 82% 8%, rgba(231, 76, 60, 0.055), transparent 24rem),
        linear-gradient(135deg, #0b0d10 0%, #0d1014 55%, #0a0c0f 100%);
      color: var(--white);
    }

    .admin-page::before {
      content: ''; position: fixed; inset: 0; z-index: 0; pointer-events: none;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
      opacity: 0.03;
    }

    .admin-sidebar {
      background: rgba(18, 21, 26, 0.97);
      box-shadow: 18px 0 48px rgba(0, 0, 0, 0.22);
    }

    .admin-topbar {
      background: rgba(18, 21, 26, 0.86);
      box-shadow: 0 10px 34px rgba(0, 0, 0, 0.16);
      backdrop-filter: blur(16px);
    }

    .admin-content {
      background: transparent;
      scrollbar-color: #353b44 transparent;
      scrollbar-width: thin;
    }

    .admin-content > div {
      width: 100%;
      max-width: 1760px;
      margin-inline: auto;
    }

    .admin-content h1 {
      font-family: 'Barlow', sans-serif;
      font-weight: 800;
      letter-spacing: 0.015em;
    }

    .admin-content h1 + p {
      color: #9da2ad;
    }

    .admin-content::-webkit-scrollbar,
    .admin-sidebar nav::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }

    .admin-content::-webkit-scrollbar-thumb,
    .admin-sidebar nav::-webkit-scrollbar-thumb {
      border-radius: 999px;
      background: #353b44;
    }

    .admin-nav-link {
      position: relative;
      overflow: hidden;
    }

    .admin-content [class*="bg-[#111113]"] {
      background: linear-gradient(145deg, rgba(20, 24, 30, 0.98), rgba(16, 19, 24, 0.98));
      border-color: #2d333c;
      box-shadow: 0 16px 38px rgba(0, 0, 0, 0.16);
    }

    .admin-content [class*="bg-[#050505]"] {
      background-color: #0d1014;
      border-color: #2d333c;
    }

    .admin-content table thead {
      background: #0e1115;
    }

    .admin-content table thead th {
      color: #aeb3be;
      letter-spacing: 0.095em;
    }

    .admin-content table tbody tr {
      transition: background-color 140ms ease;
    }

    .admin-content table tbody tr:hover {
      background-color: rgba(255, 255, 255, 0.025);
    }

    .admin-content input,
    .admin-content select,
    .admin-content textarea,
    .admin-content button {
      transition-duration: 160ms;
    }

    .admin-content input:focus,
    .admin-content select:focus,
    .admin-content textarea:focus {
      border-color: rgba(231, 76, 60, 0.56);
      box-shadow: 0 0 0 3px rgba(231, 76, 60, 0.08);
    }

    .admin-content button:focus-visible,
    .admin-topbar button:focus-visible,
    .admin-sidebar a:focus-visible,
    .admin-sidebar button:focus-visible {
      outline: 2px solid rgba(231, 76, 60, 0.78);
      outline-offset: 2px;
    }

    .admin-topbar-control {
      background: rgba(255, 255, 255, 0.025);
      border-color: #303640;
      box-shadow: 0 7px 22px rgba(0, 0, 0, 0.12);
    }

    .admin-clock {
      padding-left: 20px;
      border-left: 1px solid #2b3038;
    }

    .admin-preserved-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      color: var(--white);
      text-decoration: none;
    }

    .admin-preserved-brand-mark {
      display: grid;
      width: 40px;
      height: 40px;
      flex: 0 0 40px;
      place-items: center;
      border: 1px solid rgba(255, 99, 71, 0.55);
      border-radius: 10px;
      background: linear-gradient(135deg, #ff6347, #e8402c);
      color: #0a0a0b;
      font-family: 'Barlow', sans-serif;
      font-size: 18px;
      font-weight: 900;
      letter-spacing: 0.02em;
    }

    .admin-preserved-brand-copy {
      display: flex;
      min-width: 0;
      flex-direction: column;
      line-height: 1.05;
    }

    .admin-preserved-brand-copy strong {
      font-family: 'Barlow', sans-serif;
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.04em;
    }

    .admin-preserved-brand-copy span {
      margin-top: 4px;
      color: var(--slate);
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
  `}</style>
);

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const location = useLocation();

  // Оновлення часу
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!Auth.loggedIn() || !Auth.isAdmin()) {
    return <Navigate to="/" replace />;
  }

  const handleLogout = () => {
    Auth.logout();
    window.location.replace("/");
  };

  const navItems = [
    { path: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/admin/rooms", icon: DoorOpen, label: "Rooms" },
    { path: "/admin/bookings", icon: CalendarDays, label: "Bookings" },
    { path: "/admin/users", icon: Users, label: "Users" },
    { path: "/admin/reviews", icon: MessageSquareText, label: "Reviews" },
  ];

  return (
    <>
      <GlobalStyles />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700;800;900&family=DM+Sans:wght@400;500;600&display=swap"
        rel="stylesheet"
      />

      <div className="admin-page flex h-screen overflow-hidden relative font-['DM_Sans',sans-serif]">

        <AnimatePresence>
          {!isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(true)}
              className="fixed inset-0 bg-black/80 z-20 lg:hidden backdrop-blur-sm"
            />
          )}
        </AnimatePresence>

        <motion.aside
          initial={false}
          animate={{
            width: isSidebarOpen ? "260px" : "0px",
            x: isSidebarOpen ? 0 : -260
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="admin-sidebar fixed lg:relative z-30 h-full border-r border-[var(--fog)] flex flex-col shrink-0 overflow-hidden"
        >
          <div className="h-20 flex items-center justify-start px-6 border-b border-[var(--fog)] shrink-0">
            <Link to="/admin" className="admin-preserved-brand">
              <span className="admin-preserved-brand-mark" aria-hidden="true">QS</span>
              <span className="admin-preserved-brand-copy">
                <strong>QuestScout</strong>
                <span>Administration</span>
              </span>
            </Link>
          </div>

          <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto z-10">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`admin-nav-link flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-[rgba(192,57,43,0.09)] text-[var(--white)] border border-[rgba(192,57,43,0.22)]"
                      : "text-[var(--slate)] border border-transparent hover:bg-[rgba(255,255,255,0.025)] hover:border-[var(--fog)] hover:text-[var(--pale)]"
                  }`}
                >
                  <Icon size={18} className={isActive ? "text-[var(--red)]" : "text-[var(--slate)]"} />
                  <span className="text-sm tracking-widest uppercase font-bold mt-0.5">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[var(--fog)] shrink-0 z-10">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 w-full rounded text-[var(--slate)] hover:bg-[rgba(192,57,43,0.1)] hover:text-[var(--red-hi)] transition-all duration-300 group border border-transparent hover:border-[rgba(192,57,43,0.3)]"
            >
              <LogOut size={18} className="group-hover:text-[var(--red-hi)] transition-colors" />
              <span className="text-sm tracking-widest uppercase font-bold mt-0.5">Logout</span>
            </button>
          </div>
        </motion.aside>

        <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">

          <header className="admin-topbar h-20 border-b border-[var(--fog)] flex items-center justify-between px-6 shrink-0 z-10">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="admin-topbar-control text-[var(--slate)] hover:text-[var(--white)] border hover:border-[var(--red)] p-2.5 rounded-lg transition-all duration-200 focus:outline-none"
              >
                {isSidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
              </button>
            </div>

            {/* Годинник зі збільшеною датою */}
            <div className="admin-clock flex flex-col items-end justify-center">
              <span className="text-xl font-extrabold tracking-wider text-[var(--white)] leading-none mb-1">
                {currentTime.toLocaleTimeString("en-GB", { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className="text-sm font-bold uppercase tracking-[0.15em] text-[var(--slate)] leading-none">
                {currentTime.toLocaleDateString("en-GB", { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </header>

          <main className="admin-content flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8 relative">
            <Outlet />
          </main>

        </div>
      </div>
    </>
  );
};

export default AdminLayout;
