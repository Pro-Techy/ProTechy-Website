export type ProTechyEvent = {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  summary: string;
  image: string;
  imageAlt: string;
  location: string;
  href: string;
  cta: string;
};

const events: ProTechyEvent[] = [
  {
    id: "product-manager-intensive-2027",
    title: "Be a Product Manager",
    date: "2027-02-15",
    endDate: "2027-03-15",
    summary: "A four-week intensive class with Yakubu Ibukunoluwa, running 15 February to 15 March 2027. Live online via Google Meet. Enrol for ₦25,000 (was ₦30,000) through secure Paystack checkout.",
    image: "/events/product-manager-2027.webp",
    imageAlt: "Be a Product Manager four-week intensive with Yakubu Ibukunoluwa, 15 February to 15 March 2027. Fee ₦25,000, reduced from ₦30,000.",
    location: "Online · Google Meet",
    href: "/upskills#upskills-product-management",
    cta: "View class & enrol",
  },
  {
    id: "global-tech-summit-2026",
    title: "Global Tech Summit 2026: Ctrl + Move",
    date: "2026-12-08",
    endDate: "2026-12-09",
    summary: "A ProTechy community summit with guest speakers on technology, skills and opportunity.",
    image: "/events/global-tech-summit-2026.webp",
    imageAlt: "ProTechy Global Tech Summit 2026, theme Ctrl + Move, December 8 to 9",
    location: "Online · Google Meet",
    href: "mailto:protechyx@gmail.com?subject=Global%20Tech%20Summit%202026%20information",
    cta: "Ask about this event",
  },
];

export const past = events.filter((event) => !!event.endDate && event.endDate < new Date().toISOString().slice(0, 10));
export const upcoming = events.filter((event) => !event.endDate || event.endDate >= new Date().toISOString().slice(0, 10));
