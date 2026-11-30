import { ApolloProvider } from "@apollo/client";
import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/Admin/AdminLayout";
import MainLayout from "./components/layout/MainLayout";
import { AdminRoute, GuestOnlyRoute, ProtectedRoute } from "./components/routing/RouteGuards";
import { apolloClient } from "./lib/apolloClient";
import {
  loadAboutUsPage,
  loadAdminDashboard,
  loadBookingPage,
  loadChangePasswordPage,
  loadEscapeRoomsPage,
  loadLoginPage,
  loadManageBookings,
  loadManageReviews,
  loadManageRooms,
  loadManageUsers,
  loadMyAccountPage,
  loadMyBookingsPage,
  loadSignUpPage,
  loadUserHomePage,
} from "./lib/routeLoaders";
import { UserBookingsProvider } from "./utils/UserBookingsContext";

const AboutUsPage = lazy(loadAboutUsPage);
const AdminDashboard = lazy(loadAdminDashboard);
const BookingPage = lazy(loadBookingPage);
const ChangePasswordPage = lazy(loadChangePasswordPage);
const EscapeRoomsPage = lazy(loadEscapeRoomsPage);
const LoginPage = lazy(loadLoginPage);
const ManageBookings = lazy(loadManageBookings);
const ManageReviews = lazy(loadManageReviews);
const ManageRooms = lazy(loadManageRooms);
const ManageUsers = lazy(loadManageUsers);
const MyAccountPage = lazy(loadMyAccountPage);
const MyBookingsPage = lazy(loadMyBookingsPage);
const SignUpPage = lazy(loadSignUpPage);
const UserHomePage = lazy(loadUserHomePage);

function PageLoader() {
  return (
    <div className="app-page-loader" role="status">
      Loading your adventure…
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="rooms" element={<ManageRooms />} />
          <Route path="bookings" element={<ManageBookings />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="reviews" element={<ManageReviews />} />
        </Route>
      </Route>

      <Route element={<MainLayout />}>
        <Route path="/" element={<UserHomePage />} />
        <Route path="/home" element={<UserHomePage />} />
        <Route path="/escaperooms" element={<EscapeRoomsPage />} />
        <Route path="/booking/:roomId" element={<BookingPage />} />
        <Route path="/rules" element={<Navigate to="/#before-you-book" replace />} />
        <Route path="/howtobook" element={<Navigate to="/#how-it-works" replace />} />
        <Route path="/aboutus" element={<AboutUsPage />} />
        <Route path="/mybookings" element={<MyBookingsPage />} />
        <Route
          path="/booking-history"
          element={<Navigate to="/mybookings" replace state={{ bookingsView: "history" }} />}
        />

        <Route element={<GuestOnlyRoute />}>
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/myaccount" element={<MyAccountPage />} />
          <Route path="/changepassword" element={<ChangePasswordPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <UserBookingsProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <AppRoutes />
          </Suspense>
        </BrowserRouter>
      </UserBookingsProvider>
    </ApolloProvider>
  );
}
