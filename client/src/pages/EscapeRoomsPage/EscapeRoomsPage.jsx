import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import EscapeRoomCard from "../../components/EscapeRoomCardComponent/EscapeRoomCard";
import ProgressiveImage from "../../components/ProgressiveImage/ProgressiveImage";
import ScrollToTop from "../../components/ScrollToTopWrapper/ScrollToTopWrapper";
import { QUERY_ESCAPE_ROOM_CATALOG } from "../../utils/queries";
import GenreRail from "./components/GenreRail";
import "./EscapeRoomsPage.css";

const questRoomsHero = "/images/ui/catalog-hero.jpg";

const SKELETON_COUNT = 6;
const SKELETON_KEYS = Array.from(
  { length: SKELETON_COUNT },
  (_, index) => `catalog-skeleton-${index}`,
);

function CatalogSkeleton() {
  return (
    <div className="rooms-catalog__skeleton" aria-hidden="true">
      <div className="rooms-catalog__skeleton-media" />
      <div className="rooms-catalog__skeleton-body">
        <strong />
        <span />
        <div />
      </div>
    </div>
  );
}

function EscapeRoomsPage() {
  const [selectedGenre, setSelectedGenre] = useState("All");
  const { data, loading, error, refetch } = useQuery(
    QUERY_ESCAPE_ROOM_CATALOG,
  );

  // Memoized so `rooms` keeps a stable reference between renders
  // (a bare `?? []` would create a new array every time).
  const rooms = useMemo(() => data?.getEscapeRoomCatalog ?? [], [data]);

  const visibleRooms = useMemo(
    () =>
      selectedGenre === "All"
        ? rooms
        : rooms.filter((room) => room.genre === selectedGenre),
    [rooms, selectedGenre],
  );

  const isInitialLoading = loading && rooms.length === 0;
  const hasError = Boolean(error) && rooms.length === 0;
  const isEmpty = !loading && !hasError && visibleRooms.length === 0;
  const showGrid = isInitialLoading || visibleRooms.length > 0;

  return (
    <main className="rooms-catalog">
      <section className="rooms-catalog__hero">
        <ProgressiveImage
          className="rooms-catalog__hero-media"
          src={questRoomsHero}
          alt=""
          aria-hidden="true"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="rooms-catalog__hero-inner">
          <h1 className="rooms-catalog__title">
            Choose your next <span>escape room</span>
          </h1>
          <p className="rooms-catalog__intro">
            Choose a story, gather your team, and solve your way out before
            time runs out.
          </p>
        </div>
      </section>

      <div className="rooms-catalog__body">
        <GenreRail
          selectedGenre={selectedGenre}
          onSelectGenre={setSelectedGenre}
        />

        {showGrid && (
          <ul className="rooms-catalog__grid" aria-busy={loading}>
            {isInitialLoading
              ? SKELETON_KEYS.map((key) => (
                  <li className="rooms-catalog__cell" key={key}>
                    <CatalogSkeleton />
                  </li>
                ))
              : visibleRooms.map((room, index) => (
                  <li className="rooms-catalog__cell" key={room.id}>
                    <EscapeRoomCard room={room} priority={index < 3} />
                  </li>
                ))}
          </ul>
        )}

        {hasError && (
          <div className="rooms-catalog__empty" role="alert">
            <p>We couldn't load the rooms. Check your connection and try again.</p>
            <button type="button" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        )}

        {isEmpty && (
          <div className="rooms-catalog__empty">
            <p>
              {rooms.length === 0
                ? "No quest rooms available yet."
                : `No ${selectedGenre.toLowerCase()} rooms available yet.`}
            </p>
            {rooms.length > 0 && (
              <button type="button" onClick={() => setSelectedGenre("All")}>
                Show all rooms
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default ScrollToTop(EscapeRoomsPage);
