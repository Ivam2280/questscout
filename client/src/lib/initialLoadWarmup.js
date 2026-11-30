import Auth from "../utils/auth";
import {
  QUERY_ESCAPEROOM,
  QUERY_ESCAPE_ROOM_CATALOG,
  QUERY_USERBOOKINGS,
} from "../utils/queries";
import { apolloClient } from "./apolloClient";
import {
  loadBookingPage,
  loadEscapeRoomsPage,
  loadLoginPage,
  loadMyBookingsPage,
  loadUserHomePage,
} from "./routeLoaders";

const homeHeroImage = "/images/ui/home-hero.jpg";
const catalogHeroImage = "/images/ui/catalog-hero.jpg";
const loginImage = "/images/ui/login-hero.jpg";

const preloadedImages = new Set();

function preloadImage(src, priority = "auto") {
  if (!src || preloadedImages.has(src)) return;
  preloadedImages.add(src);

  const absoluteSrc = new URL(src, window.location.href).href;
  const alreadyPreloaded = [...document.querySelectorAll('link[rel="preload"][as="image"]')]
    .some((link) => link.href === absoluteSrc);
  if (alreadyPreloaded) return;

  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "image";
  link.href = src;
  link.fetchPriority = priority;
  document.head.append(link);
}

function preloadRoomImages(rooms, limit = rooms.length) {
  rooms.slice(0, limit).forEach((room, index) => {
    preloadImage(room?.image_url, index < 3 ? "high" : "auto");
  });
}

function warmCatalog(imageLimit = 4) {
  return apolloClient
    .query({
      query: QUERY_ESCAPE_ROOM_CATALOG,
      fetchPolicy: "cache-first",
    })
    .then(({ data }) => {
      preloadRoomImages(data?.getEscapeRoomCatalog ?? [], imageLimit);
    })
    .catch(() => {
      // The page query keeps its own retry and error UI. Warm-up is best effort only.
    });
}

function warmBooking(roomId) {
  return apolloClient
    .query({
      query: QUERY_ESCAPEROOM,
      variables: { id: roomId },
      fetchPolicy: "cache-first",
    })
    .then(({ data }) => {
      const room = data?.getEscapeRoom;
      preloadImage(room?.image_url, "high");
      (room?.gallery ?? []).slice(0, 3).forEach((src) => preloadImage(src));
    })
    .catch(() => {});
}

function warmBookings() {
  if (!Auth.loggedIn()) return Promise.resolve();

  return apolloClient
    .query({ query: QUERY_USERBOOKINGS, fetchPolicy: "cache-first" })
    .then(({ data }) => {
      const rooms = (data?.getAllUserBookings ?? []).map((booking) => booking.escaperoom);
      preloadRoomImages(rooms, 4);
    })
    .catch(() => {});
}

function scheduleIdleWarmup(pathname) {
  const run = () => {
    if (pathname !== "/" && pathname !== "/home") {
      preloadImage(homeHeroImage);
      void loadUserHomePage();
    }
    if (pathname !== "/escaperooms") {
      preloadImage(catalogHeroImage);
      void loadEscapeRoomsPage();
    }
    if (pathname !== "/login") {
      preloadImage(loginImage);
      void loadLoginPage();
    }

    void warmCatalog(4);
  };

  const schedule = () => {
    window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(run);
      } else {
        run();
      }
    }, 1500);
  };

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
}

export function warmInitialRoute(pathname) {
  const bookingMatch = pathname.match(/^\/booking\/(\d+)\/?$/);

  if (pathname === "/" || pathname === "/home") {
    preloadImage(homeHeroImage, "high");
    void loadUserHomePage();
    void warmCatalog(4);
  } else if (pathname === "/escaperooms") {
    preloadImage(catalogHeroImage, "high");
    void loadEscapeRoomsPage();
    void warmCatalog(6);
  } else if (pathname === "/login") {
    preloadImage(loginImage, "high");
    void loadLoginPage();
  } else if (pathname === "/mybookings") {
    void loadMyBookingsPage();
    void warmBookings();
  } else if (bookingMatch) {
    void loadBookingPage();
    void warmBooking(Number(bookingMatch[1]));
  }

  scheduleIdleWarmup(pathname);
}
