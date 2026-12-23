const pages = Array.from(
  document.querySelectorAll<HTMLAnchorElement>(".dock a"),
  (a) => a.pathname,
);
let start: Touch | undefined;
document.addEventListener(
  "touchstart",
  (e) => {
    const target = e.target as HTMLElement;
    start =
      e.touches.length === 1 &&
      !target.closest('input,select,textarea,[id$="-slider"],#sidebar-content')
        ? e.touches[0]
        : undefined;
  },
  { passive: true },
);
document.addEventListener("touchend", (e) => {
  if (!start || innerWidth >= 1024) return;
  const dx = e.changedTouches[0].clientX - start.clientX,
    dy = e.changedTouches[0].clientY - start.clientY;
  const sheet = document.querySelector<HTMLDialogElement>("dialog[open]");
  if (sheet) {
    if (sheet.scrollTop === 0 && dy > 75 && dy > Math.abs(dx) * 2)
      sheet.close();
    return;
  }
  if (
    document.querySelector(".open") ||
    Math.abs(dx) < 85 ||
    Math.abs(dx) < 2 * Math.abs(dy)
  )
    return;
  const index = pages.indexOf(location.pathname.replace(/\/$/, "") || "/");
  const next = pages[index - Math.sign(dx)];
  if (index >= 0 && next) location.assign(next);
});
