import { Link } from "react-router-dom";
import ProgressiveImage from "../../../components/ProgressiveImage/ProgressiveImage";

const heroImage = "/images/ui/home-hero.jpg";

export default function HomeHero() {
  const scrollToProcess = (event) => {
    event.preventDefault();
    document.getElementById("how-it-works")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
      <div className="home-hero-visual" aria-hidden="true">
        <ProgressiveImage
          src={heroImage}
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </div>

      <div className="home-hero-inner">
        <div className="home-hero-content">
          <h1 id="home-hero-title">
            Escape the
            <span>ordinary.</span>
          </h1>

          <p>
            Story-driven escape rooms for teams who notice every detail. Choose your room,
            gather your players, and book a time that works for everyone.
          </p>

          <div className="home-hero-actions">
            <Link className="home-hero-primary" to="/escaperooms">
              Book now
            </Link>
            <a className="home-hero-secondary" href="#how-it-works" onClick={scrollToProcess}>
              How it works
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
