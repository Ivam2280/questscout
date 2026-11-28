import { Clock3, DoorOpen, Headphones, Lightbulb, PhoneOff, ShieldCheck } from "lucide-react";

const BOOKING_NOTES = [
  {
    icon: Clock3,
    title: "Arrive 15 minutes early",
    description:
      "Your Game Master needs time to welcome the team, explain the room, and complete the safety briefing.",
  },
  {
    icon: PhoneOff,
    title: "Keep phones outside",
    description:
      "Phones and cameras stay outside the game area to protect the puzzles and keep the experience spoiler-free.",
  },
  {
    icon: Lightbulb,
    title: "Use clues, not force",
    description:
      "Nothing in the room needs to be pulled apart or forced open. If something does not move, it is not meant to.",
  },
  {
    icon: Headphones,
    title: "Follow your Game Master",
    description:
      "Listen to the briefing and any instructions during the session. Ask for a hint whenever your team needs one.",
  },
  {
    icon: ShieldCheck,
    title: "Come ready to play",
    description:
      "Players under the influence of alcohol or other substances cannot enter the room for safety reasons.",
  },
  {
    icon: DoorOpen,
    title: "Leave whenever you need",
    description:
      "Every room has an emergency exit. You can end the experience at any time without waiting for the countdown.",
  },
];

export default function BeforeYouBookSection() {
  return (
    <section
      className="home-before-booking"
      id="before-you-book"
      aria-labelledby="home-before-booking-title"
    >
      <div className="home-before-booking-inner">
        <header className="home-before-booking-header">
          <h2 id="home-before-booking-title">
            Before you <span>book</span>
          </h2>
        </header>

        <ul className="home-before-booking-list">
          {BOOKING_NOTES.map((note) => {
            const Icon = note.icon;

            return (
              <li key={note.title}>
                <span className="home-before-booking-icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <div>
                  <h3>{note.title}</h3>
                  <p>{note.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
