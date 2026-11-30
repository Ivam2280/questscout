import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import QuestScoutLogo from "../branding/QuestScoutLogo";
import "./Footer.css";

const EXPLORE_LINKS = [
  { to: "/escaperooms", label: "Quest rooms" },
  { to: "/aboutus", label: "About us" },
  { to: "/#how-it-works", label: "How it works" },
  { to: "/#before-you-book", label: "Before you book" },
];

const ACCOUNT_LINKS = [
  { to: "/mybookings", label: "My bookings" },
  { to: "/login", label: "Sign in" },
  { to: "/myaccount", label: "Account settings" },
];

function FooterLinkGroup({ title, links }) {
  return (
    <nav className="footer-link-group" aria-label={title}>
      <h2 className="footer-heading">{title}</h2>
      <ul>
        {links.map(({ to, label }) => (
          <li key={to}>
            <Link to={to}>{label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-shell">
        <div className="footer-main">
          <div className="footer-brand">
            <QuestScoutLogo size={42} paddingLeft={0} />
            <p>
              Immersive escape room stories for teams who love solving a challenge
              together.
            </p>
            <Link className="footer-rooms-link" to="/escaperooms">
              Explore quest rooms
              <ArrowUpRight size={17} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>

          <div className="footer-link-groups">
            <FooterLinkGroup title="Explore" links={EXPLORE_LINKS} />
            <FooterLinkGroup title="Your account" links={ACCOUNT_LINKS} />
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} QuestScout</p>
        </div>
      </div>
    </footer>
  );
}
