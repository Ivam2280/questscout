import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";

const MAP_QUERY = "Prospekt Nauky 14, Kharkiv, Ukraine";
const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;
const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`;

export default function LocationSection() {
  return (
    <section className="home-location" id="location" aria-labelledby="home-location-title">
      <div className="home-location-inner">
        <div className="home-location-content">
          <h2 id="home-location-title">
            Find <span>us</span>
          </h2>

          <address className="home-location-details">
            <div>
              <MapPin aria-hidden="true" />
              <span>
                Pr. Nauky, 14
                <br />
                Kharkiv, Kharkiv Oblast, Ukraine
              </span>
            </div>
            <a href="tel:+380501234567">
              <Phone aria-hidden="true" />
              <span>+380 50 123 4567</span>
            </a>
            <a href="mailto:questscout@gmail.com">
              <Mail aria-hidden="true" />
              <span>questscout@gmail.com</span>
            </a>
          </address>

          <a className="home-location-action" href={MAP_LINK} target="_blank" rel="noreferrer">
            Open in maps
            <ExternalLink aria-hidden="true" />
          </a>
        </div>

        <div className="home-location-map">
          <iframe
            title="QuestScout location on Google Maps"
            src={MAP_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
