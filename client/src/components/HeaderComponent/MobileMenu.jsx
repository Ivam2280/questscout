import { LayoutDashboard, LogOut, Settings, UserRound, X } from "lucide-react";
import { Link } from "react-router-dom";
import QuestScoutLogo from "../branding/QuestScoutLogo";
import HeaderNavItem from "./HeaderNavItem";

export default function MobileMenu({ links, isLinkActive, isLoggedIn, profile, onClose, onLogout }) {
  return (
    <div
      className="header-mobile-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="header-mobile-panel" aria-label="Mobile navigation">
        <div className="header-mobile-topbar">
          <QuestScoutLogo size={36} paddingLeft={0} />
          <button type="button" className="header-mobile-close" onClick={onClose} aria-label="Close navigation menu">
            <X aria-hidden="true" />
          </button>
        </div>

        <nav className="header-mobile-nav" aria-label="Primary navigation">
          <ul className="header-mobile-list">
            {links.map((link) => (
              <HeaderNavItem key={link.key} {...link} onClick={onClose} isActive={isLinkActive(link)} isMobile />
            ))}
          </ul>
        </nav>

        <div className="header-mobile-account">
          {isLoggedIn ? (
            <>
              <p className="header-mobile-account-name">
                {profile.firstName ? `Signed in as ${profile.firstName}` : "Your account"}
              </p>
              {profile.isAdmin ? (
                <Link to="/admin" onClick={onClose}>
                  <LayoutDashboard aria-hidden="true" />
                  Admin panel
                </Link>
              ) : (
                <Link to="/myaccount" onClick={onClose}>
                  <Settings aria-hidden="true" />
                  Account settings
                </Link>
              )}
              <button type="button" onClick={onLogout}>
                <LogOut aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <Link className="header-mobile-sign-in" to="/login" onClick={onClose}>
              <UserRound aria-hidden="true" />
              Sign in
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}
