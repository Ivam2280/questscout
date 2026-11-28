const GENRES = [
  "All",
  "Horror",
  "Detective",
  "Adventure",
  "Fantasy",
  "Crime",
  "Sci-Fi",
  "Historical",
  "Comedy",
];

function GenreRail({ selectedGenre, onSelectGenre }) {
  return (
    <nav className="genre-rail" aria-label="Filter quest rooms by genre">
      {GENRES.map((genre) => (
        <button
          key={genre}
          type="button"
          className={selectedGenre === genre ? "is-active" : ""}
          aria-pressed={selectedGenre === genre}
          onClick={() => onSelectGenre(genre)}
        >
          {genre}
        </button>
      ))}
    </nav>
  );
}

export default GenreRail;
