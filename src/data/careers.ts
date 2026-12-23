export const traits = ["Creative", "Analytical", "Builder", "People", "Leader"];
export const questions = [
  [
    "What would you do at a hackathon?",
    "Sketch screens",
    "Analyse user data",
    "Build a prototype",
    "Interview users",
    "Organise the team",
  ],
  [
    "Which puzzle sounds fun?",
    "Redesign a logo",
    "Find a pattern",
    "Fix a broken gadget",
    "Resolve a disagreement",
    "Plan a launch",
  ],
  [
    "What would you teach a friend?",
    "Storytelling",
    "Spreadsheets",
    "Coding",
    "Listening skills",
    "Setting priorities",
  ],
  [
    "Which tool would you open first?",
    "Drawing tablet",
    "Calculator",
    "Code editor",
    "Video chat",
    "Project board",
  ],
  [
    "What makes a project rewarding?",
    "A beautiful result",
    "A proven insight",
    "A working app",
    "A happier customer",
    "A team reaching its goal",
  ],
  [
    "Your team is stuck. What comes next?",
    "Imagine alternatives",
    "Check the evidence",
    "Try a quick fix",
    "Ask for feedback",
    "Set a direction",
  ],
];
const profiles = [
  ["Operations Manager", 4, 1],
  ["UI/UX Designer", 0, 3],
  ["Data Analyst", 1, 2],
  ["Software Engineer", 2, 1],
  ["User Researcher", 3, 1],
  ["Product Manager", 4, 3],
  ["Creative Director", 0, 4],
  ["Technical Lead", 4, 2],
  ["Frontend Developer", 2, 0],
] as const;
export function matches(scores: number[]) {
  return profiles
    .map(([name, primary, secondary]) => ({
      name,
      match: Math.round(
        (100 * (scores[primary] + 0.75 * scores[secondary])) / questions.length,
      ),
    }))
    .sort((a, b) => b.match - a.match)
    .slice(0, 3);
}
