import { useState } from "react";

const FAQ_ITEMS = [
  {
    question: "How many people can play?",
    answer:
      "Team size depends on the room. Each listing shows its minimum and maximum number of players before you choose a date.",
  },
  {
    question: "Are the rooms suitable for children?",
    answer:
      "Every room has its own age guidance. Check the age rating on the room page and make sure younger players meet any supervision requirements.",
  },
  {
    question: "How long does an experience take?",
    answer:
      "The room page shows the exact game duration. Plan a little extra time for arrival, the briefing, and the wrap-up after your session.",
  },
  {
    question: "What happens if we arrive late?",
    answer:
      "Please arrive 15 minutes before your booking. A late start may reduce the time available inside the room so the next team is not delayed.",
  },
  {
    question: "Can we ask for help during the game?",
    answer:
      "Yes. Your Game Master follows the session and can provide a hint when your team needs one without revealing the whole solution.",
  },
  {
    question: "What should we wear?",
    answer:
      "Choose comfortable clothing and shoes that let you move easily. The rooms do not require costumes or specialist equipment.",
  },
  {
    question: "Can we use our phones inside?",
    answer:
      "Phones and cameras stay outside the game area. This protects the puzzles from spoilers and keeps your team focused on the room.",
  },
  {
    question: "Can we leave the room before time runs out?",
    answer:
      "Yes. You can leave at any time, and every room has an emergency exit. Your Game Master will explain it during the briefing.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(-1);

  return (
    <section className="home-faq" id="faq" aria-labelledby="home-faq-title">
      <div className="home-faq-inner">
        <header className="home-faq-header">
          <h2 id="home-faq-title">FAQ</h2>
        </header>

        <div className="home-faq-list">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const answerId = `home-faq-answer-${index}`;

            return (
              <div className={`home-faq-item${isOpen ? " is-open" : ""}`} key={item.question}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  >
                    <span>{item.question}</span>
                    <span className="home-faq-toggle" aria-hidden="true" />
                  </button>
                </h3>

                <div className="home-faq-answer" id={answerId} aria-hidden={!isOpen}>
                  <div>
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
