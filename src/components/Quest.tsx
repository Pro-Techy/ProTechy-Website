import { useState } from "react";
const games = [
  {
    name: "Product Management",
    badge: "MVP planner",
    tasks: [
      {
        prompt: "Students miss bus departures. Pick a feature for the MVP.",
        options: ["Profile themes", "Next bus time", "Friend requests"],
        answer: 1,
        hint: "Solve the missed departure first.",
      },
      {
        prompt: "Order the roadmap for a new reminder feature.",
        options: [
          "Interview → prototype → pilot",
          "Launch → research → sketch",
          "Pilot → plan → interview",
        ],
        answer: 0,
        hint: "Understand the problem before building.",
      },
    ],
  },
  {
    name: "UI/UX",
    badge: "Interface designer",
    tasks: [
      {
        prompt: "Choose the most readable text colour on white.",
        options: ["Lemon", "Lavender", "Deep purple"],
        colors: ["#FAC23A", "#ccbaff", "#421F93"],
        answer: 2,
        hint: "Look for the strongest contrast.",
      },
      {
        prompt:
          "Choose a checkout wireframe that lets people verify the total before ordering.",
        options: [
          "Pay → Total → Items",
          "Items → Total → Pay",
          "Pay → Items → Total",
        ],
        answer: 1,
        hint: "Put the final action last.",
      },
    ],
  },
  {
    name: "Software Engineering",
    badge: "Code explorer",
    tasks: [
      {
        prompt:
          "Complete the JavaScript function that doubles a score.  const double = x => ___",
        options: ["x + 2", "x * 2", "x / 2"],
        answer: 1,
        hint: "Try x = 5. You need 10.",
      },
      {
        prompt: "Predict the output.  [1, 2, 3].filter(x => x > 1).map(double)",
        options: ["[4, 6]", "[2, 4, 6]", "[2, 3]"],
        answer: 0,
        hint: "Remove 1 first, then double each remaining value.",
      },
    ],
  },
];
export default function Quest() {
  const [index, choose] = useState(0);
  const [progress, set] = useState([0, 0, 0]);
  const [feedback, rate] = useState(["", "", ""]);
  const [hint, warn] = useState("");
  const game = games[index],
    step = progress[index],
    task = game.tasks[step];
  return (
    <>
      <div className="row">
        {games.map((g, i) => (
          <button
            key={g.name}
            className="pill"
            aria-pressed={index === i}
            onClick={() => {
              choose(i);
              warn("");
            }}
          >
            {g.name}
          </button>
        ))}
      </div>
      <article className="panel" aria-live="polite">
        <strong>
          {progress.reduce((a, b) => a + b) * 50} XP · {game.name}
        </strong>
        {task ? (
          <>
            <h2>{task.prompt}</h2>
            {task.options.map((option, i) => (
              <button
                key={option}
                className="outline"
                onClick={() => {
                  if (i !== task.answer) return warn(task.hint);
                  warn("");
                  set(progress.map((p, j) => (j === index ? p + 1 : p)));
                }}
              >
                {"colors" in task && task.colors && (
                  <span style={{ color: task.colors[i] }}>● Aa </span>
                )}
                {option}
              </button>
            ))}
            <p>{hint}</p>
          </>
        ) : (
          <>
            <h2>🏅 {game.badge} badge earned</h2>
            {feedback[index] ? (
              <p>
                {feedback[index] === "Yes"
                  ? "Great! Explore related programmes."
                  : "Try another quest to compare."}
              </p>
            ) : (
              <>
                <p>Did you enjoy it?</p>
                {["Yes", "No"].map((value) => (
                  <button
                    className="outline"
                    key={value}
                    onClick={() =>
                      rate(feedback.map((f, i) => (index === i ? value : f)))
                    }
                  >
                    {value}
                  </button>
                ))}
              </>
            )}
            <a href="/programmes">Explore programmes →</a>
          </>
        )}
      </article>
    </>
  );
}
