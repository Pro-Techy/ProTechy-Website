export type Challenge = { k: "one" | "multi" | "order"; n?: number; sw?: number; code?: number; t: string; q: string; o: string[]; ok: number[]; fb: string };
export type Quest = {n:string;ic:string;badge:string;family?:string;steps:Challenge[]};
export const quests: Record<string, Quest> = {
  "pm": {
    "n": "Product Management",
    "family": "product",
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
    "family": "design",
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
    "family": "software",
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
  },
  "data": {
    "n": "Data & Analytics",
    "ic": "📊",
    "badge": "Insight Finder",
    "family": "data",
    "steps": [
      {"k":"one","t":"Choose a useful measure","q":"A community class wants to know whether learners are attending regularly. Which measure answers that question best?","o":["Number of social media likes","Attendance rate by week","Colour of the website"],"ok":[1],"fb":"A weekly attendance rate directly tracks who is showing up over time."},
      {"k":"multi","n":2,"t":"Check the data","q":"A spreadsheet has blank dates and two identical learner records. What should you do before calculating a result?","o":["Check and resolve missing dates","Remove the duplicate record carefully","Guess the missing values","Publish the totals immediately"],"ok":[0,1],"fb":"Good analysis starts with checking data quality and documenting corrections."},
      {"k":"one","t":"Explain the finding","q":"Attendance dropped in one week. What is the most helpful next step?","o":["State a cause without checking","Compare the week with other evidence and ask what changed","Hide the week from the chart"],"ok":[1],"fb":"A useful analyst checks context before claiming why a change happened."}
    ]
  },
  "ai": {
    "n": "AI & Automation",
    "ic": "🤖",
    "badge": "Responsible AI Explorer",
    "family": "ai",
    "steps": [
      {"k":"one","t":"Choose a safe first use","q":"A team wants to use AI to sort incoming support messages. What is a sensible first step?","o":["Let it send final replies without review","Test it on sample messages and keep a person in the loop","Give it every customer password"],"ok":[1],"fb":"Test first, protect personal information, and keep human review for decisions."},
      {"k":"multi","n":2,"t":"Check for uneven results","q":"An AI tool works well for one group but poorly for another. What should you investigate?","o":["Whether the examples cover different groups fairly","Which errors affect people most","Whether to hide the results","Whether speed is the only measure"],"ok":[0,1],"fb":"Responsible evaluation checks coverage and the impact of errors, not just speed."},
      {"k":"one","t":"Automate with care","q":"The tool is unsure how to classify a message. What should happen?","o":["Send it to a human for review","Delete it automatically","Pretend the answer is certain"],"ok":[0],"fb":"Uncertain cases need a safe fallback and clear human oversight."}
    ]
  },
  "security": {
    "n": "Cybersecurity",
    "ic": "🛡️",
    "badge": "Security Spotter",
    "family": "security",
    "steps": [
      {"k":"one","t":"Spot the suspicious message","q":"A message asks you to sign in through an unfamiliar link to avoid losing your account. What should you do first?","o":["Open the link quickly","Check the sender and use the official site or report the message","Forward it to everyone"],"ok":[1],"fb":"Verify through a trusted channel and report suspicious messages."},
      {"k":"multi","n":2,"t":"Protect an account","q":"A shared work account needs stronger protection. Which changes help most?","o":["Use unique passwords","Turn on multi-factor authentication","Share the password in a group chat","Reuse a teammate’s login"],"ok":[0,1],"fb":"Unique passwords and multi-factor authentication reduce account risk."},
      {"k":"one","t":"Respond to a possible incident","q":"A team member reports a lost device that may contain work data. What is the best first response?","o":["Ignore it until tomorrow","Report it promptly through the organisation’s security process","Post the details publicly"],"ok":[1],"fb":"Prompt reporting lets the right team protect accounts and assess exposure."}
    ]
  },
  "cloud": {
    "n": "Cloud & DevOps",
    "ic": "☁️",
    "badge": "Reliability Builder",
    "family": "cloud",
    "steps": [
      {"k":"one","t":"Respond to an outage","q":"A website stops responding just after a new release. What should the team check first?","o":["The service health and release logs","The logo colour","A random setting"],"ok":[0],"fb":"Logs and service health help identify what changed and where the failure began."},
      {"k":"order","t":"Plan a safe release","q":"Tap the steps in a sensible order for a small update.","o":["Monitor the service after release","Test the change","Deploy the change"],"ok":[1,2,0],"fb":"Test first, release in a controlled way, then watch for problems."},
      {"k":"one","t":"Protect important data","q":"A service stores important customer records. What helps recover from accidental loss?","o":["A tested backup and restore plan","A screenshot of the dashboard","One copy on the same device"],"ok":[0],"fb":"Backups matter when the team has tested that they can restore the data."}
    ]
  },
  "it": {
    "n": "IT Support & Networking",
    "ic": "🔧",
    "badge": "Helpful Troubleshooter",
    "family": "it",
    "steps": [
      {"k":"one","t":"Start troubleshooting","q":"A learner says their laptop cannot reach the internet. What is a good first question?","o":["What changed, and does the issue affect other devices?","Can we replace every device?","Why did you break it?"],"ok":[0],"fb":"Clear questions narrow the cause without blaming the person."},
      {"k":"order","t":"Check the connection","q":"Tap a sensible order for basic troubleshooting.","o":["Check whether other sites or devices connect","Confirm Wi-Fi is on and connected","Record what fixed the issue"],"ok":[1,0,2],"fb":"Check the local connection, compare other services, then document the resolution."},
      {"k":"one","t":"Help the user","q":"The problem is fixed. What should you do before closing the request?","o":["Explain the fix in plain language and confirm it works","Close it without telling them","Ask them to remember the steps"],"ok":[0],"fb":"A clear explanation and confirmation help the user feel confident."}
    ]
  },
  "business": {
    "n": "Business Systems & Digital Transformation",
    "ic": "⚙️",
    "badge": "Process Improver",
    "family": "business",
    "steps": [
      {"k":"one","t":"Understand the workflow","q":"A team spends hours copying the same details between forms. What should you do before automating?","o":["Map the current process and ask the people who use it","Automate every step immediately","Buy a new tool without checking needs"],"ok":[0],"fb":"Understand the real workflow and user needs before choosing a solution."},
      {"k":"multi","n":2,"t":"Choose improvements","q":"A proposed workflow change should be reviewed for what?","o":["Whether it reduces repeated work","Whether people can use it accessibly","Whether it uses the most complicated tool","Whether it removes needed checks"],"ok":[0,1],"fb":"Good process improvements reduce friction while keeping the workflow usable."},
      {"k":"one","t":"Plan the rollout","q":"A small pilot works for one team. What is a sensible next step?","o":["Collect feedback and check outcomes before expanding","Switch everyone overnight","Stop measuring results"],"ok":[0],"fb":"A measured rollout helps catch issues before wider adoption."}
    ]
  },
  "quality": {
    "n": "Quality Assurance & Accessibility",
    "ic": "🧪",
    "badge": "Thoughtful Tester",
    "family": "quality",
    "steps": [
      {"k":"one","t":"Find an important test","q":"A form asks for a phone number. Which test checks a realistic edge case?","o":["Submit it with the field empty and see if the message helps","Only test with the developer’s exact number","Skip the form"],"ok":[0],"fb":"Testing empty and unusual inputs reveals useful problems before release."},
      {"k":"multi","n":2,"t":"Check accessibility","q":"What helps someone use a form with a keyboard or screen reader?","o":["Labels connected to each field","Visible focus when moving by keyboard","Text that only appears on hover","Colour as the only error signal"],"ok":[0,1],"fb":"Clear labels and visible keyboard focus make forms easier to use."},
      {"k":"one","t":"Report a bug","q":"You find a problem another person cannot reproduce. What should your report include?","o":["Steps, expected result, actual result and relevant context","Only the word broken","A guess about who caused it"],"ok":[0],"fb":"Reproducible details help a team verify and fix the issue."}
    ]
  },
  "hardware": {
    "n": "Hardware & Robotics",
    "ic": "🔌",
    "badge": "Device Designer",
    "family": "hardware",
    "steps": [
      {"k":"one","t":"Read a sensor","q":"A temperature sensor gives values that jump wildly. What should you check first?","o":["The wiring and how the sensor is being read","The colour of the device","Whether the logo is centred"],"ok":[0],"fb":"Check the connection and measurement setup before changing the design."},
      {"k":"order","t":"Build a simple alert","q":"Tap the steps for a temperature warning system.","o":["Turn on an alert when the reading passes a safe limit","Read the sensor","Compare the reading with the chosen limit"],"ok":[1,2,0],"fb":"Read a value, compare it with a rule, then trigger an alert."},
      {"k":"one","t":"Make it safer","q":"A small robot moves near people. What should you add to reduce risk?","o":["A safe stop and a tested movement boundary","More speed by default","A hidden power switch"],"ok":[0],"fb":"A clear stop and safe operating limits are important design choices."}
    ]
  },
  "creative": {
    "n": "Games & Creative Technology",
    "ic": "🎮",
    "badge": "Interactive Maker",
    "family": "creative",
    "steps": [
      {"k":"one","t":"Shape the player goal","q":"A new game feels confusing. What should the first screen make clear?","o":["What the player can do next","Every future level at once","A long list of technical settings"],"ok":[0],"fb":"A clear next action helps people learn by playing."},
      {"k":"multi","n":2,"t":"Make an interaction satisfying","q":"Which changes can make a game action easier to understand?","o":["Give feedback when an action succeeds","Show a helpful hint when a player is stuck","Make controls change randomly","Hide important status"],"ok":[0,1],"fb":"Feedback and useful hints help players understand what is happening."},
      {"k":"one","t":"Improve a prototype","q":"A tester stops playing at the same point. What should you do next?","o":["Watch a few testers and find where they get stuck","Assume they do not like games","Add more effects before investigating"],"ok":[0],"fb":"Observe people using a prototype before deciding what to change."}
    ]
  },
  "enablement": {
    "n": "Tech Communication & Customer Solutions",
    "ic": "💬",
    "badge": "Clear Communicator",
    "family": "enablement",
    "steps": [
      {"k":"one","t":"Explain a technical feature","q":"A customer is new to a tool. What makes an explanation helpful?","o":["Use plain language and connect it to their goal","Start with internal abbreviations","List every setting at once"],"ok":[0],"fb":"Good technical communication starts with the person’s goal and uses clear language."},
      {"k":"order","t":"Guide a learner","q":"Put a short help guide in a helpful order.","o":["Show the result they should see","Name the task and what they need","Give the steps"],"ok":[1,2,0],"fb":"Set context, explain the steps, then help people recognise success."},
      {"k":"one","t":"Learn from feedback","q":"A customer says a setup guide is confusing. What should you do?","o":["Ask where they got stuck and improve the guide","Tell them to read it again","Ignore the feedback"],"ok":[0],"fb":"Specific feedback helps you make instructions more useful."}
    ]
  }
};
export function scoreChallenge(challenge: Challenge, selected: number[]): number {
  if (challenge.k === "order") return Math.round(30 * challenge.ok.filter((item, i) => selected[i] === item).length / challenge.ok.length);
  if (challenge.k === "one") return selected[0] === challenge.ok[0] ? 30 : 0;
  return Math.round(30 * challenge.ok.filter(item => selected.includes(item)).length / challenge.ok.length);
}
