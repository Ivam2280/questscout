import { useQuery } from "@apollo/client";
import { Link } from "react-router-dom";
import ProgressiveImage from "../../../components/ProgressiveImage/ProgressiveImage";
import { QUERY_ESCAPE_ROOM_CATALOG } from "../../../utils/queries";
import "./QuestRoomsSection.css";

function QuestCard({ room, position }) {
  return (
    <Link
      className={`home-quests-card home-quests-card-${position}`}
      to={`/booking/${room.id}`}
      aria-label={`View ${room.theme}`}
    >
      <ProgressiveImage
        src={room.image_url}
        alt=""
        loading={position <= 2 ? "eager" : "lazy"}
        fetchPriority={position === 1 ? "high" : "auto"}
        decoding="async"
      />
      <span className="home-quests-card-shade" aria-hidden="true" />
      <div className="home-quests-card-content">
        <span>{room.genre}</span>
        <h3>{room.theme}</h3>
      </div>
    </Link>
  );
}

function QuestRoomsFallback({ loading = false }) {
  return (
    <section className="home-quests-fallback" aria-live="polite" aria-busy={loading}>
      <h2>Quest rooms</h2>
      <p>{loading ? "Loading quest rooms…" : "The rooms could not be loaded right now."}</p>
      {!loading ? <Link to="/escaperooms">Open quest catalog</Link> : null}
    </section>
  );
}

function QuestRoomsSkeleton() {
  return (
    <section className="home-quests" aria-labelledby="home-quests-loading-title" aria-busy="true">
      <div className="home-quests-heading">
        <h2 id="home-quests-loading-title">
          Featured <span>quests</span>
        </h2>
      </div>

      <div className="home-quests-mosaic" aria-hidden="true">
        {[1, 2, 3, 4].map((position) => (
          <div
            className={`home-quests-card home-quests-card-${position} home-quests-card-skeleton`}
            key={position}
          />
        ))}
      </div>
    </section>
  );
}

export default function QuestRoomsSection() {
  const { data, loading, error } = useQuery(QUERY_ESCAPE_ROOM_CATALOG);
  const rooms = (data?.getEscapeRoomCatalog || []).slice(0, 4);

  if (loading) return <QuestRoomsSkeleton />;
  if (error || rooms.length === 0) return <QuestRoomsFallback />;

  return (
    <section className="home-quests" aria-labelledby="home-quests-title">
      <div className="home-quests-heading">
        <h2 id="home-quests-title">
          Featured <span>quests</span>
        </h2>
      </div>

      <div className="home-quests-mosaic">
        {rooms.map((room, index) => (
          <QuestCard room={room} position={index + 1} key={room.id} />
        ))}
      </div>
    </section>
  );
}
