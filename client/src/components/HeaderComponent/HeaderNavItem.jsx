import { Link } from "react-router-dom";

export default function HeaderNavItem({ to, label, onClick, isActive, linkRef, isMobile = false }) {
  return (
    <li className={isMobile ? "header-mobile-item" : undefined}>
      <Link
        ref={linkRef}
        to={to}
        onClick={onClick}
        className={`${isMobile ? "header-mobile-link" : "header-nav-link"}${isActive ? " is-active" : ""}`}
        aria-current={isActive ? "page" : undefined}
      >
        <span>{label}</span>
      </Link>
    </li>
  );
}
