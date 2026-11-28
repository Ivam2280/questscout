import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import Auth from "../../utils/auth";
import BeforeYouBookSection from "./components/BeforeYouBookSection";
import FaqSection from "./components/FaqSection";
import HomeHero from "./components/HomeHero";
import HowItWorksSection from "./components/HowItWorksSection";
import LocationSection from "./components/LocationSection";
import QuestRoomsSection from "./components/QuestRoomsSection";
import "./UserHomePage.css";

function UserHomePage() {
  const { hash } = useLocation();
  const isLoggedIn = Auth.loggedIn();
  const isAdmin = isLoggedIn && Auth.isAdmin();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView();
        return;
      }

      window.scrollTo(0, 0);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

  if (isAdmin) return <Navigate to="/admin" replace />;

  return (
    <div className="home-page">
      <HomeHero />
      <QuestRoomsSection />
      <HowItWorksSection />
      <BeforeYouBookSection />
      <FaqSection />
      <LocationSection />
    </div>
  );
}

export default UserHomePage;
