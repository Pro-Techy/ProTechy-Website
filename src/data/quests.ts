export type Challenge = { k: "one" | "multi" | "order"; n?: number; sw?: number; code?: number; t: string; q: string; o: string[]; ok: number[]; fb: string };
export type Quest = {n:string;ic:string;badge:string;steps:Challenge[]};
export const quests: Record<string, Quest> = {
  "pm": {
    "n": "Product Management",
    "ic": "🧭",
    "badge": "Product Thinker",
    "steps": [
      {
        "k": "multi",
        "n": 3,
        "t": "Plan a first release",
        "q": "Your budget fits only 3 features. Pick the must-haves for the first version of a food-delivery app.",
        "o": [
          "Sign up",
          "Restaurant list",
          "Checkout and payment",
          "Dark mode",
          "Loyalty points",
          "Live chat"
        ],
        "ok": [
          0,
          1,
          2
        ],
        "fb": "A first release should test the core idea: people sign up, find food and pay. Nice-to-haves can wait."
      },
      {
        "k": "order",
        "t": "Plan the roadmap",
        "q": "Tap the items in the order you would build them.",
        "o": [
          "Checkout and payment",
          "Sign up",
          "Restaurant list"
        ],
        "ok": [
          1,
          2,
          0
        ],
        "fb": "Users sign up, then browse, then pay."
      },
      {
        "k": "one",
        "t": "Decide with data",
        "q": "Only 20% of users finish checkout. What do you do first?",
        "o": [
          "Add more features",
          "Talk to users and see where they drop off",
          "Lower all prices"
        ],
        "ok": [
          1
        ],
        "fb": "Product managers start with evidence, not guesses."
      }
    ]
  },
  "ux": {
    "n": "UI/UX Design",
    "ic": "🎨",
    "badge": "Design Eye",
    "steps": [
      {
        "k": "one",
        "sw": 1,
        "t": "Pick a colour",
        "q": "The button text is white. Which button colour is easiest to read?",
        "o": [
          "#FAC23A",
          "#6D3CDE",
          "#C7C7C7"
        ],
        "ok": [
          1
        ],
        "fb": "Dark purple gives strong contrast with white text. Pale colours are hard to read."
      },
      {
        "k": "order",
        "t": "Wireframe a page",
        "q": "Tap the blocks in the order they should appear on a landing page.",
        "o": [
          "Call to action",
          "Header and logo",
          "Hero headline",
          "Programme cards"
        ],
        "ok": [
          1,
          2,
          3,
          0
        ],
        "fb": "Visitors meet the brand, the promise, the options, then the action."
      },
      {
        "k": "one",
        "t": "Spot the problem",
        "q": "A sign-up form has 14 fields. What helps most?",
        "o": [
          "Make the title bigger",
          "Ask only what you need now",
          "Add animation"
        ],
        "ok": [
          1
        ],
        "fb": "Fewer fields mean more people finish."
      }
    ]
  },
  "se": {
    "n": "Software Engineering",
    "ic": "💻",
    "badge": "Code Starter",
    "steps": [
      {
        "k": "one",
        "code": 1,
        "t": "Complete the code",
        "q": "function double(n){ return n __ 2; }  Which operator doubles n?",
        "o": [
          "n + 2",
          "n * 2",
          "n - 2"
        ],
        "ok": [
          1
        ],
        "fb": "n * 2 doubles the number."
      },
      {
        "k": "order",
        "code": 1,
        "t": "Order the lines",
        "q": "Tap the lines so the program greets a user.",
        "o": [
          "console.log(\"Hello, \" + name);",
          "let name = \"Ada\";"
        ],
        "ok": [
          1,
          0
        ],
        "fb": "A variable must exist before you use it."
      },
      {
        "k": "one",
        "code": 1,
        "t": "Fix the bug",
        "q": "A loop adds 1+2+3 into total, but total was never created. What is missing?",
        "o": [
          "let total = 0; before the loop",
          "Another loop",
          "A bigger number"
        ],
        "ok": [
          0
        ],
        "fb": "Start the total at 0 before adding to it."
      }
    ]
  }
};

export function scoreChallenge(challenge: Challenge, selected: number[]): number {
  if (challenge.k === "order") return Math.round(30 * challenge.ok.filter((item, i) => selected[i] === item).length / challenge.ok.length);
  if (challenge.k === "one") return selected[0] === challenge.ok[0] ? 30 : 0;
  return Math.round(30 * challenge.ok.filter(item => selected.includes(item)).length / challenge.ok.length);
}
