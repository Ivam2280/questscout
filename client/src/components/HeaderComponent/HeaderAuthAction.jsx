import { ChevronDown, LayoutDashboard, LogOut, Settings, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

export default function HeaderAuthAction({ isLoggedIn, profile, isOpen, isActive, onToggle, onLogout }) {
  if (!isLoggedIn) {
    return (
      <Link className="header-sign-in" to="/login">
        <UserRound aria-hidden="true" />
        <span>Sign in</span>
      </Link>
    );
  }

  const accountName = profile.firstName?.trim() || (profile.isAdmin ? "Admin" : "Account");

  return (
    <div className={`header-account${isActive ? " is-active" : ""}`}>
      <button
        type="button"
        className={`header-account-trigger${isOpen ? " is-open" : ""}`}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <UserRound aria-hidden="true" />
        <span>{accountName}</span>
        <ChevronDown className="header-account-chevron" aria-hidden="true" />
      </button>

      {isOpen ? (
        <div className="header-account-menu" role="menu">
          {profile.isAdmin ? (
            <Link to="/admin" role="menuitem">
              <LayoutDashboard aria-hidden="true" />
              Admin panel
            </Link>
          ) : (
            <Link to="/myaccount" role="menuitem">
              <Settings aria-hidden="true" />
              Account settings
            </Link>
          )}
          <button type="button" onClick={onLogout} role="menuitem">
            <LogOut aria-hidden="true" />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}
