const createEventBookingHref = (eventName, eventDate, eventTime) => {
  if (!eventName || !eventDate || !eventTime) {
    throw new Error("Event booking links require a name, date, and time.");
  }

  const params = new URLSearchParams({
    event: eventName,
    date: eventDate,
    time: eventTime
  });
  return `booking.html?${params.toString()}`;
};

document.querySelectorAll(".event-card .event-booking-link").forEach((link) => {
  const card = link.closest(".event-card");
  const eventDay = card?.closest(".event-day");
  const eventName = card?.querySelector("h4")?.textContent.trim();
  const eventDate = eventDay?.querySelector(".event-day-label time")?.dateTime;
  const eventTime = card?.querySelector(".event-time")?.textContent.trim();
  link.href = createEventBookingHref(eventName, eventDate, eventTime);
});

document.querySelectorAll(".calendar-day a[data-detail-kind='event']").forEach((link) => {
  const eventTime = link.querySelector("time");
  const dateTime = eventTime?.dateTime;
  const eventName = eventTime ? link.textContent.replace(eventTime.textContent, "").trim() : "";
  const [eventDate, timeValue] = dateTime?.split("T") || [];
  link.href = createEventBookingHref(eventName, eventDate, eventTime?.textContent.trim() || timeValue);
});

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