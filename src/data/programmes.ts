/* Sample catalogue from the ProTechy design demo; confirm before production. */
export const divisions = [
  {
    "slug": "finkids",
    "name": "Finkids",
    "tagline": "Financial literacy for kids and teens",
    "intro": "Children 7–12 and teens 13–19. Parents enrol and pay.",
    "goal": "Raise financially smart children who make good money decisions.",
    "max": 19
  },
  {
    "slug": "techkids",
    "name": "Tech Kids",
    "tagline": "Tech skills for children who want to go into tech",
    "intro": "Children 7–17. Parents enrol and pay.",
    "goal": "Introduce children to coding, design and AI early, through projects.",
    "max": 17
  },
  {
    "slug": "upskills",
    "name": "Upskills",
    "tagline": "Professional development academy",
    "intro": "Graduates, working professionals and entrepreneurs.",
    "goal": "Keep professionals competitive and relevant at work."
  },
  {
    "slug": "build",
    "name": "Build",
    "tagline": "Internship and career accelerator",
    "intro": "Students, fresh graduates, NYSC members and entry-level professionals.",
    "goal": "Bridge the gap between education and employment."
  },
  {
    "slug": "upgrade",
    "name": "Upgrade",
    "tagline": "Tech skills and digital experience hub",
    "intro": "Students, NYSC members, career switchers and tech enthusiasts.",
    "goal": "Produce job-ready digital professionals through real projects."
  },
  {
    "slug": "consult",
    "name": "Consult",
    "tagline": "Technology and business consulting",
    "intro": "Startups, SMEs, corporates and government agencies.",
    "goal": "Help organisations build digital solutions and perform better."
  }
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

export const programmes = [
  {
    "id": "finkids-money-basics",
    "slug": "finkids",
    "title": "Money Basics",
    "description": "What money is, earning, spending and choosing",
    "price": 8000,
    "min": 7,
    "max": 12,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "finkids-saving-and-budgeting",
    "slug": "finkids",
    "title": "Saving and Budgeting",
    "description": "Piggy banks to simple budgets",
    "price": 8000,
    "min": 7,
    "max": 12,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "finkids-financial-responsibility",
    "slug": "finkids",
    "title": "Financial Responsibility",
    "description": "Needs vs wants, giving, borrowing",
    "price": 8000,
    "min": 7,
    "max": 12,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "finkids-digital-banking",
    "slug": "finkids",
    "title": "Digital Banking",
    "description": "Apps, cards, transfers and staying safe",
    "price": 10000,
    "min": 13,
    "max": 19,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "finkids-investing-for-beginners",
    "slug": "finkids",
    "title": "Investing for Beginners",
    "description": "Risk, returns and long-term thinking",
    "price": 12000,
    "min": 13,
    "max": 19,
    "bundle": false,
    "duration": "5 weeks"
  },
  {
    "id": "finkids-entrepreneurship-for-teens",
    "slug": "finkids",
    "title": "Entrepreneurship for Teens",
    "description": "From idea to first customer",
    "price": 12000,
    "min": 13,
    "max": 19,
    "bundle": false,
    "duration": "6 weeks"
  },
  {
    "id": "finkids-little-savers",
    "slug": "finkids",
    "title": "Little Savers",
    "description": "Money Basics; Saving through games; Weekly live class; Parent progress report",
    "price": 15000,
    "min": 7,
    "max": 9,
    "bundle": true,
    "duration": "per term"
  },
  {
    "id": "finkids-money-makers",
    "slug": "finkids",
    "title": "Money Makers",
    "description": "Saving and Budgeting; Financial Responsibility; Family budget project; Parent report",
    "price": 20000,
    "min": 10,
    "max": 12,
    "bundle": true,
    "duration": "per term"
  },
  {
    "id": "finkids-teen-entrepreneurs",
    "slug": "finkids",
    "title": "Teen Entrepreneurs",
    "description": "Entrepreneurship; Digital Banking; Investing; Pitch day and certificate",
    "price": 30000,
    "min": 13,
    "max": 19,
    "bundle": true,
    "duration": "per term"
  },
  {
    "id": "techkids-coding-with-scratch",
    "slug": "techkids",
    "title": "Coding with Scratch",
    "description": "Build games and stories with blocks",
    "price": 10000,
    "min": 7,
    "max": 12,
    "bundle": false,
    "duration": "6 weeks"
  },
  {
    "id": "techkids-web-basics-html-and-css",
    "slug": "techkids",
    "title": "Web Basics: HTML and CSS",
    "description": "Make a first web page",
    "price": 12000,
    "min": 10,
    "max": 15,
    "bundle": false,
    "duration": "6 weeks"
  },
  {
    "id": "techkids-intro-to-ai-for-kids",
    "slug": "techkids",
    "title": "Intro to AI for Kids",
    "description": "How AI works and how to use it well",
    "price": 12000,
    "min": 10,
    "max": 17,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "techkids-app-design",
    "slug": "techkids",
    "title": "App Design",
    "description": "Design a simple mobile app",
    "price": 14000,
    "min": 12,
    "max": 17,
    "bundle": false,
    "duration": "6 weeks"
  },
  {
    "id": "techkids-digital-safety",
    "slug": "techkids",
    "title": "Digital Safety",
    "description": "Passwords, privacy and online behaviour",
    "price": 6000,
    "min": 7,
    "max": 17,
    "bundle": false,
    "duration": "2 weeks"
  },
  {
    "id": "techkids-young-coders",
    "slug": "techkids",
    "title": "Young Coders",
    "description": "Coding with Scratch; Digital Safety; Showcase day",
    "price": 25000,
    "min": 7,
    "max": 12,
    "bundle": true,
    "duration": "per term"
  },
  {
    "id": "techkids-teen-tech-starter",
    "slug": "techkids",
    "title": "Teen Tech Starter",
    "description": "Web Basics; Intro to AI; App Design; Mentor session",
    "price": 40000,
    "min": 13,
    "max": 17,
    "bundle": true,
    "duration": "per term"
  },
  {
    "id": "upskills-product-management",
    "slug": "upskills",
    "title": "Product Management",
    "description": "Discovery, roadmaps and delivery",
    "price": 35000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "6 weeks"
  },
  {
    "id": "upskills-project-management",
    "slug": "upskills",
    "title": "Project Management",
    "description": "Plan, run and close projects",
    "price": 30000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "6 weeks"
  },
  {
    "id": "upskills-business-analysis",
    "slug": "upskills",
    "title": "Business Analysis",
    "description": "Requirements, process and stakeholders",
    "price": 30000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "6 weeks"
  },
  {
    "id": "upskills-leadership",
    "slug": "upskills",
    "title": "Leadership",
    "description": "Lead people and teams",
    "price": 25000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "upskills-communication-skills",
    "slug": "upskills",
    "title": "Communication Skills",
    "description": "Speak, write and present clearly",
    "price": 20000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "upskills-ai-for-professionals",
    "slug": "upskills",
    "title": "AI for Professionals",
    "description": "Use AI tools in daily work",
    "price": 25000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "3 weeks"
  },
  {
    "id": "upskills-analytical-skills",
    "slug": "upskills",
    "title": "Analytical Skills",
    "description": "Think with data and logic",
    "price": 25000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "upskills-career-growth-masterclass",
    "slug": "upskills",
    "title": "Career Growth Masterclass",
    "description": "One live session on a career topic",
    "price": 10000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "1 day"
  },
  {
    "id": "upskills-manager-pack",
    "slug": "upskills",
    "title": "Manager Pack",
    "description": "Project Management; Leadership; Communication Skills; Certificate",
    "price": 85000,
    "min": 0,
    "max": 99,
    "bundle": true,
    "duration": "10 weeks"
  },
  {
    "id": "upskills-product-pro",
    "slug": "upskills",
    "title": "Product Pro",
    "description": "Product Management; Business Analysis; Analytical Skills",
    "price": 70000,
    "min": 0,
    "max": 99,
    "bundle": true,
    "duration": "10 weeks"
  },
  {
    "id": "upskills-career-growth-bundle",
    "slug": "upskills",
    "title": "Career Growth Bundle",
    "description": "Any 3 courses; 2 masterclasses; 1-to-1 coaching",
    "price": 120000,
    "min": 0,
    "max": 99,
    "bundle": true,
    "duration": "3 months"
  },
  {
    "id": "build-cv-optimisation",
    "slug": "build",
    "title": "CV Optimisation",
    "description": "CV and LinkedIn review",
    "price": 5000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "1 week"
  },
  {
    "id": "build-interview-preparation",
    "slug": "build",
    "title": "Interview Preparation",
    "description": "Mock interviews and feedback",
    "price": 8000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "2 weeks"
  },
  {
    "id": "build-career-mentorship",
    "slug": "build",
    "title": "Career Mentorship",
    "description": "Monthly sessions with an industry mentor",
    "price": 20000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "3 months"
  },
  {
    "id": "build-industry-exposure",
    "slug": "build",
    "title": "Industry Exposure",
    "description": "Company visits and expert talks",
    "price": 15000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "4 weeks"
  },
  {
    "id": "build-work-experience-project",
    "slug": "build",
    "title": "Work Experience Project",
    "description": "Real team project with a reference letter",
    "price": 45000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "8 weeks"
  },
  {
    "id": "build-internship-placement",
    "slug": "build",
    "title": "Internship Placement",
    "description": "Matched to a partner organisation",
    "price": 50000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "3 months"
  },
  {
    "id": "build-career-launch",
    "slug": "build",
    "title": "Career Launch",
    "description": "CV Optimisation; Interview Preparation; Career Mentorship",
    "price": 30000,
    "min": 0,
    "max": 99,
    "bundle": true,
    "duration": "6 weeks"
  },
  {
    "id": "build-full-accelerator",
    "slug": "build",
    "title": "Full Accelerator",
    "description": "Career Launch; Work Experience Project; Internship Placement",
    "price": 90000,
    "min": 0,
    "max": 99,
    "bundle": true,
    "duration": "4 months"
  },
  {
    "id": "upgrade-ui-ux-design",
    "slug": "upgrade",
    "title": "UI/UX Design",
    "description": "Research, wireframes and prototypes",
    "price": 55000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "8 weeks"
  },
  {
    "id": "upgrade-product-management",
    "slug": "upgrade",
    "title": "Product Management",
    "description": "Tech product skills with a project",
    "price": 60000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "8 weeks"
  },
  {
    "id": "upgrade-data-analytics",
    "slug": "upgrade",
    "title": "Data Analytics",
    "description": "Excel, SQL and dashboards",
    "price": 55000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "8 weeks"
  },
  {
    "id": "upgrade-cybersecurity",
    "slug": "upgrade",
    "title": "Cybersecurity",
    "description": "Protect systems and data",
    "price": 65000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "10 weeks"
  },
  {
    "id": "upgrade-software-testing",
    "slug": "upgrade",
    "title": "Software Testing",
    "description": "Manual and automated testing",
    "price": 45000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "6 weeks"
  },
  {
    "id": "upgrade-frontend-development",
    "slug": "upgrade",
    "title": "Frontend Development",
    "description": "HTML, CSS, JavaScript, React",
    "price": 55000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "10 weeks"
  },
  {
    "id": "upgrade-backend-development",
    "slug": "upgrade",
    "title": "Backend Development",
    "description": "APIs, databases and servers",
    "price": 60000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "10 weeks"
  },
  {
    "id": "upgrade-ai-tools-and-automation",
    "slug": "upgrade",
    "title": "AI Tools and Automation",
    "description": "Automate work with AI",
    "price": 35000,
    "min": 0,
    "max": 99,
    "bundle": false,
    "duration": "3 weeks"
  },
  {
    "id": "upgrade-campus-pathway",
    "slug": "upgrade",
    "title": "Campus Pathway",
    "description": "For 100-level students, over 4 years: one tech skill per year; Real projects; Internship from year 2; Job support in final year",
    "price": 120000,
    "min": 0,
    "max": 99,
    "bundle": true,
    "duration": "per year"
  },
  {
    "id": "upgrade-graduate-switch",
    "slug": "upgrade",
    "title": "Graduate Switch",
    "description": "One tech track; Portfolio projects; Internship placement; Interview coaching",
    "price": 150000,
    "min": 0,
    "max": 99,
    "bundle": true,
    "duration": "4 months"
  },
  {
    "id": "upgrade-nysc-fast-track",
    "slug": "upgrade",
    "title": "NYSC Fast-Track",
    "description": "One tech track during service year; Weekend classes; Project and mentor",
    "price": 100000,
    "min": 0,
    "max": 99,
    "bundle": true,
    "duration": "3 months"
  }
];

export const services = [
  {
    "title": "Mobile App Development",
    "description": "Design, build and launch your app"
  },
  {
    "title": "Website Development",
    "description": "Company sites, portals and web apps"
  },
  {
    "title": "Product Design",
    "description": "UX research and interface design"
  },
  {
    "title": "Business Process Improvement",
    "description": "Map and fix how work gets done"
  },
  {
    "title": "Digital Transformation",
    "description": "Move your organisation online"
  },
  {
    "title": "Product Strategy",
    "description": "Roadmaps and go-to-market"
  },
  {
    "title": "Technology Advisory",
    "description": "Independent advice on tools and vendors"
  }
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
