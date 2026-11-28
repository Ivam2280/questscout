import { Link } from "react-router-dom";
import ScrollToTop from "../../components/ScrollToTopWrapper/ScrollToTopWrapper";
import "./AboutUsPage.css";

const COMPANY_FACTS = [
  { value: "10,000+", label: "Guests welcomed" },
  { value: "2,500+", label: "Sessions completed" },
  { value: "4.9/5", label: "Average guest rating" },
  { value: "96%", label: "Would recommend us" },
];

const STORY_SECTIONS = [
  {
    title: "Created in",
    accent: "Kharkiv",
    paragraphs: [
      "QuestScout was created in Kharkiv around one simple idea: a quest room should feel like a complete story, not a collection of unrelated locks and riddles.",
      "Every experience begins with an atmosphere and a reason for the team to enter the room. The setting, discoveries and challenges are then shaped around that story so the session feels coherent from the first clue to the final answer.",
    ],
  },
  {
    title: "Designed for the",
    accent: "whole team",
    paragraphs: [
      "The best moments happen when every player has something meaningful to contribute. That is why our rooms are built around shared observation, communication and decisions rather than one person solving everything alone.",
      "Different details connect across the room, separate ideas become one solution, and progress belongs to the group. The result is an experience that works for first-time players and experienced teams alike.",
    ],
  },
  {
    title: "Always improving the",
    accent: "experience",
    paragraphs: [
      "A finished room is never treated as finished work. We continue to review the pacing, clarity and reliability of every session, using real player feedback to make each visit smoother without removing the challenge.",
      "Our goal remains the same: create thoughtful stories that bring people together and give them something worth discussing after the door opens.",
    ],
  },
];

function AboutUsPage() {
  return (
    <main className="about-page">
      <section className="about-banner" aria-labelledby="about-title">
        <p className="about-banner-label">About us</p>
        <h1 id="about-title">
          The story behind <span>QuestScout</span>
        </h1>
      </section>

      <section className="about-introduction" aria-label="Our story">
        <div className="about-copy">
          <p>
            QuestScout creates immersive quest room experiences for teams who enjoy
            noticing details, connecting ideas and solving something together. What
            started as a small collection of original stories has grown into a place
            where friends, families and colleagues can step away from the everyday,
            enter a carefully constructed world and share an experience that depends
            on every person in the room. Since opening, we have welcomed thousands of
            guests with different backgrounds and levels of experience, from teams
            entering their first quest to players returning for a new challenge. Each
            session has helped us understand what makes a story engaging, a puzzle fair
            and a shared victory genuinely memorable.
          </p>
          <p>
            We believe a memorable room needs more than difficult puzzles. It needs a
            clear story, a convincing atmosphere and challenges that make every player
            part of the outcome.
          </p>
        </div>
      </section>

      <section className="about-facts" aria-label="QuestScout in numbers">
        <dl className="about-facts-grid">
          {COMPANY_FACTS.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.value}</dt>
              <dd>{fact.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="about-story-sections">
        {STORY_SECTIONS.map((section) => (
          <section className="about-story-section" key={section.accent}>
            <div className="about-story-inner">
              <h2>
                {section.title} <span>{section.accent}</span>
              </h2>
              <div className="about-story-copy">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="about-cta" aria-labelledby="about-cta-title">
        <h2 id="about-cta-title">
          Come experience it <span>yourself</span>
        </h2>
        <p>Choose a story, gather your team and reserve your time.</p>
        <div className="about-cta-actions">
          <Link className="about-cta-primary" to="/escaperooms">
            Choose a room
          </Link>
          <Link className="about-cta-secondary" to="/#how-it-works">
            How it works
          </Link>
        </div>
      </section>
    </main>
  );
}

export default ScrollToTop(AboutUsPage);
