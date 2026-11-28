import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import EscapeRoomCard from "../../components/EscapeRoomCardComponent/EscapeRoomCard";
import ScrollToTop from "../../components/ScrollToTopWrapper/ScrollToTopWrapper";
import { QUERY_AllESCAPEROOMS } from "../../utils/queries";
import questRoomsHero from "../../assets/quest-rooms-hero.jpg";
import GenreRail from "./components/GenreRail";
import "./EscapeRoomsPage.css";

function EscapeRoomsPage() {
  const [selectedGenre, setSelectedGenre] = useState("All");
  const { data, loading } = useQuery(QUERY_AllESCAPEROOMS);
  const rooms = data?.getAllEscapeRooms ?? [];

  const visibleRooms = useMemo(
    () =>
      selectedGenre === "All"
        ? rooms
        : rooms.filter((room) => room.genre === selectedGenre),
    [rooms, selectedGenre],
  );

  return (
    <main className="rooms-catalog">
      <section className="rooms-catalog__hero">
        <img
          className="rooms-catalog__hero-media"
          src={questRoomsHero}
          alt=""
          aria-hidden="true"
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

        <div className="rooms-catalog__grid" aria-busy={loading}>
          {visibleRooms.map((room) => (
            <EscapeRoomCard key={room.id} room={room} />
          ))}
        </div>

        {!loading && visibleRooms.length === 0 && (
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
