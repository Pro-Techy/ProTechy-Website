export const divisions = [
  {
    slug: "finkids",
    name: "Finkids",
    intro:
      "Build money habits through pocket-money challenges. Ages 7–19. Parents enrol and pay.",
    max: 19,
  },
  {
    slug: "techkids",
    name: "Tech Kids",
    intro: "Turn a sketch into a game or website. Ages 7–17.",
    max: 17,
  },
  {
    slug: "upskills",
    name: "Upskills",
    intro: "Practise digital skills you can put to work this week.",
  },
  {
    slug: "build",
    name: "Build",
    intro: "Take a product from a rough idea to its first users.",
  },
  {
    slug: "upgrade",
    name: "Upgrade",
    intro: "Prepare for internships and your first role in tech.",
  },
  {
    slug: "consult",
    name: "Consult",
    intro: "Plan a tailored workshop or technology project with our team.",
  },
];
export const pricing = {
  privateMultiplier: 1.6,
  minBid: 80,
  step: 5,
  minOffer: 50,
  maxOffer: 100,
  instalments: [1, 2, 3, 4],
  team: [
    { name: "Ada", margin: 0 },
    { name: "Tobi", margin: 5 },
  ],
};
export const money = (price: number) => "₦" + price.toLocaleString("en-NG");
function course(
  slug: string,
  title: string,
  description: string,
  price: number,
  min = 0,
  max = 99,
  bundle = false,
) {
  return { slug, title, description, price, min, max, bundle };
}
export const programmes = [
  course(
    "finkids",
    "Pocket Money Lab",
    "Split a weekly allowance into spending, saving and giving jars.",
    20000,
    7,
    12,
  ),
  course(
    "finkids",
    "Teen Enterprise",
    "Price a product and track profit at a pop-up shop.",
    35000,
    13,
    19,
  ),
  course(
    "finkids",
    "Money Explorer",
    "Budget games, savings goals and an age-matched market day.",
    45000,
    7,
    19,
    true,
  ),
  course(
    "techkids",
    "Scratch Arcade",
    "Animate a character and add a scoreboard.",
    30000,
    7,
    12,
  ),
  course(
    "techkids",
    "My First Website",
    "Code a hobby site with HTML and CSS.",
    40000,
    13,
    17,
  ),
  course(
    "techkids",
    "Junior Creator",
    "Combine digital art with age-matched coding projects.",
    55000,
    7,
    17,
    true,
  ),
  course(
    "upskills",
    "Data Analysis",
    "Turn a sales spreadsheet into a dashboard.",
    65000,
  ),
  course(
    "upskills",
    "UI/UX Design",
    "Prototype a mobile booking flow in Figma.",
    75000,
  ),
  course(
    "upskills",
    "Digital Toolkit",
    "Study data and design together with a portfolio review.",
    120000,
    0,
    99,
    true,
  ),
  course(
    "build",
    "Product Management",
    "Interview users and scope an MVP.",
    90000,
  ),
  course(
    "build",
    "Software Engineering",
    "Build and test a TypeScript app.",
    110000,
  ),
  course(
    "build",
    "Launch Studio",
    "Plan, code and demo a product with a mentor.",
    180000,
    0,
    99,
    true,
  ),
  course(
    "upgrade",
    "Portfolio Clinic",
    "Write a case study and present your work.",
    40000,
  ),
  course(
    "upgrade",
    "Interview Practice",
    "Rehearse a technical interview and get feedback.",
    30000,
  ),
  course(
    "upgrade",
    "Campus Pathway",
    "Four years from 100-level. Learn foundations in year one, build projects in year two, prepare for internships in year three and apply for jobs in year four. Price covers all four years.",
    480000,
    0,
    99,
    true,
  ),
];
export type Programme = (typeof programmes)[number];
export function bids(price: number, percent: number) {
  if (percent < pricing.minBid || percent > pricing.maxOffer) return [];
  return pricing.team.map(({ name, margin }) => ({
    name,
    bid: Math.round(
      (price * Math.min(percent + margin, pricing.maxOffer)) / 100,
    ),
  }));
}
export function schedule(total: number, parts: number) {
  const payment = Math.floor(total / parts);
  return Array.from({ length: parts }, (_, i) =>
    i === 0 ? total - payment * (parts - 1) : payment,
  );
}
