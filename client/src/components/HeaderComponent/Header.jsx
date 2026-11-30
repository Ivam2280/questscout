import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Auth from "../../utils/auth";
import QuestScoutLogo from "../branding/QuestScoutLogo";
import HeaderAuthAction from "./HeaderAuthAction";
import HeaderNavItem from "./HeaderNavItem";
import MobileMenu from "./MobileMenu";
import "./Header.css";

const PUBLIC_LINKS = [
  { key: "rooms", to: "/escaperooms", label: "Quest Rooms" },
  { key: "bookings", to: "/mybookings", label: "My Bookings" },
  { key: "about", to: "/aboutus", label: "About Us" },
];

export default function Header() {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [indicator, setIndicator] = useState({ opacity: 0, width: 0, transform: "translateX(0)" });
  const accountRef = useRef(null);
  const navRef = useRef(null);
  const navLinksRef = useRef({});
  const isLoggedIn = Auth.loggedIn();
  const profile = isLoggedIn ? Auth.getProfile()?.data || {} : {};
  const isAccountActive = location.pathname === "/myaccount" || location.pathname === "/changepassword";
  const isLinkActive = useCallback((link) => {
    if (link.key === "rooms") {
      return location.pathname === "/escaperooms" || location.pathname.startsWith("/booking/");
    }
    if (link.key === "about") return location.pathname === "/aboutus";
    if (link.key === "bookings") {
      return location.pathname === "/mybookings" || location.pathname === "/booking-history";
    }
    return false;
  }, [location.pathname]);

  const updateIndicator = useCallback(() => {
    const activeLink = PUBLIC_LINKS.find(isLinkActive);
    const linkElement = activeLink ? navLinksRef.current[activeLink.key] : null;
    const navigation = navRef.current;

    if (!linkElement || !navigation) {
      setIndicator((current) => ({ ...current, opacity: 0 }));
      return;
    }

    const linkRect = linkElement.getBoundingClientRect();
    const navigationRect = navigation.getBoundingClientRect();
    setIndicator({
      opacity: 1,
      width: linkRect.width,
      transform: `translateX(${linkRect.left - navigationRect.left}px)`,
    });
  }, [isLinkActive]);

  useEffect(() => {
    const timer = window.setTimeout(updateIndicator, 60);
    window.addEventListener("resize", updateIndicator);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateIndicator);
    };
  }, [updateIndicator]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsAccountOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) setIsAccountOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsAccountOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    setIsMenuOpen(false);
    setIsAccountOpen(false);
    Auth.logout();
  };

  return (
    <>
      <header className={`site-header${scrolled ? " site-header-scrolled" : ""}`}>
        <div className="site-header-shell">
          <div className="header-brand">
            <QuestScoutLogo size={42} paddingLeft={0} />
          </div>

          <nav ref={navRef} className="header-desktop-nav" aria-label="Primary navigation">
            <span className="header-active-indicator" style={indicator} aria-hidden="true">
              <span />
            </span>
            <ul className="header-desktop-list">
              {PUBLIC_LINKS.map((link) => (
                <HeaderNavItem
                  key={link.key}
                  {...link}
                  isActive={isLinkActive(link)}
                  linkRef={(element) => {
                    navLinksRef.current[link.key] = element;
                  }}
                />
              ))}
            </ul>
          </nav>

          <div className="header-actions" ref={accountRef}>
            <div className="header-desktop-auth">
              <HeaderAuthAction
                isLoggedIn={isLoggedIn}
                profile={profile}
                isOpen={isAccountOpen}
                isActive={isAccountActive}
                onToggle={() => setIsAccountOpen((current) => !current)}
                onLogout={handleLogout}
              />
            </div>

            <button
              type="button"
              className="header-menu-button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMenuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen ? (
        <MobileMenu
          links={PUBLIC_LINKS}
          isLinkActive={isLinkActive}
          isLoggedIn={isLoggedIn}
          profile={profile}
          onClose={() => setIsMenuOpen(false)}
          onLogout={handleLogout}
        />
      ) : null}
    </>
  );
}
