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
    date: "2027-01-15",
    endDate: "2027-02-15",
    summary: "A four-week intensive class with Yakubu Ibukunoluwa. Join online via Google Meet.",
    image: "/events/product-manager-2027.webp",
    imageAlt: "Be a Product Manager, a four-week intensive class with Yakubu Ibukunoluwa, January 15 to February 15, 2027",
    location: "Online · Google Meet",
    href: "/events#register-product-manager-intensive-2027",
    cta: "Register for this class",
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
