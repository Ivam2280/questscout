const STEPS = [
  {
    number: "01",
    title: "Choose your room",
    description:
      "Compare stories, difficulty, and group size to find the right experience for your team.",
  },
  {
    number: "02",
    title: "Reserve a time",
    description:
      "Select an available date and time, confirm your players, and review the total before payment.",
  },
  {
    number: "03",
    title: "Arrive and play",
    description:
      "Come 15 minutes early for a short briefing, then step inside and start the countdown.",
  },
];

export default function HowItWorksSection() {
  return (
    <section className="home-process" id="how-it-works" aria-labelledby="home-process-title">
      <div className="home-process-inner">
        <header className="home-process-header">
          <h2 id="home-process-title">
            How it <span>works</span>
          </h2>
        </header>

        <ol className="home-process-list">
          {STEPS.map((step) => (
            <li className="home-process-step" key={step.number}>
              <span className="home-process-number" aria-hidden="true">
                {step.number}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
