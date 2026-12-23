const events = [
  {
    date: "2025-05-17",
    title: "Designing your first app",
    summary: "Students sketched a mobile checkout and tested it in pairs.",
  },
  {
    date: "2025-02-08",
    title: "Career discovery workshop",
    summary:
      "Mentors compared a day in design, engineering and product management.",
  },
];
const today = new Date().toISOString().slice(0, 10);
export const past = events
  .filter((e) => e.date < today)
  .sort((a, b) => b.date.localeCompare(a.date));
export const upcoming = events
  .filter((e) => e.date >= today)
  .sort((a, b) => a.date.localeCompare(b.date));
