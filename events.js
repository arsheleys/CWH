const eventWeek = document.getElementById("weekly-events");
const eventWeekControls = document.querySelector(".event-week-controls");
const buttonLeft = document.getElementById("slideLeft");
const buttonRight = document.getElementById("slideRight");

if (eventWeek && eventWeekControls && buttonLeft && buttonRight) {
  const updateEventWeekControls = () => {
    const maxScrollLeft = eventWeek.scrollWidth - eventWeek.clientWidth;
    const hasOverflow = maxScrollLeft > 1;
    const styles = getComputedStyle(eventWeek);
    const leftEdge = (Number.parseFloat(styles.paddingLeft) || 0) + 1;
    const rightEdge = (Number.parseFloat(styles.paddingRight) || 0) + 1;

    eventWeekControls.hidden = !hasOverflow;
    buttonLeft.hidden = !hasOverflow || eventWeek.scrollLeft <= leftEdge;
    buttonRight.hidden = !hasOverflow || eventWeek.scrollLeft >= maxScrollLeft - rightEdge;
  };

  const scrollByDay = (direction) => {
    const firstDay = eventWeek.querySelector(".event-day");
    if (!firstDay) {
      return;
    }

    const gap = Number.parseFloat(getComputedStyle(eventWeek).columnGap) || 0;
    eventWeek.scrollBy({
      left: direction * (firstDay.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  };

  buttonLeft.addEventListener("click", () => scrollByDay(-1));
  buttonRight.addEventListener("click", () => scrollByDay(1));
  eventWeek.addEventListener("scroll", updateEventWeekControls, { passive: true });
  window.addEventListener("resize", updateEventWeekControls);
  updateEventWeekControls();
}