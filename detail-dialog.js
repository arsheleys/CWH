const dialogMarkup = `
  <dialog class="detail-dialog" id="detail-dialog" aria-labelledby="detail-dialog-title" aria-describedby="detail-dialog-description">
    <div class="detail-dialog-panel">
      <button class="detail-dialog-back" id="detail-dialog-back" type="button">Back to list</button>
      <img class="detail-dialog-image" id="detail-dialog-image" alt="" hidden>
      <div class="detail-dialog-columns">
        <section class="detail-dialog-main">
          <p class="eyebrow" id="detail-dialog-kind"></p>
          <h2 id="detail-dialog-title"></h2>
          <p class="detail-dialog-meta" id="detail-dialog-meta" hidden></p>
          <div id="detail-dialog-description"></div>
          <a class="button button-primary detail-dialog-booking" id="detail-dialog-booking" href="booking.html" hidden>Book this event</a>
        </section>
        <aside class="detail-dialog-contact" aria-labelledby="detail-dialog-contact-title">
          <h3 id="detail-dialog-contact-title">Contact the Hub</h3>
          <p>Get in touch if you would like to know more.</p>
          <dl>
            <div><dt>Email</dt><dd><a href="mailto:hello@example.com">hello@example.com</a></dd></div>
            <div><dt>Phone</dt><dd><a href="tel:+1234567890">+123 4567 890</a></dd></div>
            <div><dt>Visit</dt><dd>Mapleoak Road 4356, Pine Neighbourhood<br><a href="tel:+1234567890">+123 4567 890</a></dd></div>
          </dl>
          <a class="button button-secondary" href="contact.html">Contact us</a>
        </aside>
      </div>
    </div>
  </dialog>
`;

document.body.insertAdjacentHTML("beforeend", dialogMarkup);

const detailDialog = document.querySelector("#detail-dialog");
const dialogBackButton = document.querySelector("#detail-dialog-back");
const dialogImage = document.querySelector("#detail-dialog-image");
const dialogKind = document.querySelector("#detail-dialog-kind");
const dialogTitle = document.querySelector("#detail-dialog-title");
const dialogMeta = document.querySelector("#detail-dialog-meta");
const dialogDescription = document.querySelector("#detail-dialog-description");
const dialogBooking = document.querySelector("#detail-dialog-booking");
let lastDetailTrigger = null;

const serviceImages = {
  health: "assets/images/wellbeing-yoga.jpg",
  family: "assets/images/family-support.jpg",
  finance: "assets/images/work-skills.jpg",
  retirement: "assets/images/later-life.jpg",
  employability: "assets/images/work-skills.jpg",
  community: "assets/images/community-group.jpg",
  housing: "assets/images/community-group.jpg",
  digital: "assets/images/work-skills.jpg",
  transport: "assets/images/community-activity.jpg"
};

const eventImageForTitle = (title) => {
  const lowerTitle = title.toLowerCase();
  if (/wellbeing|yoga|health/.test(lowerTitle)) {
    return "assets/images/wellbeing-yoga.jpg";
  }
  if (/family|parent/.test(lowerTitle)) {
    return "assets/images/family-support.jpg";
  }
  if (/money|finance|benefit/.test(lowerTitle)) {
    return "assets/images/work-skills.jpg";
  }
  if (/creative|craft|art|reading/.test(lowerTitle)) {
    return "assets/images/community-activity.jpg";
  }
  if (/walk|garden|transport/.test(lowerTitle)) {
    return "assets/images/later-life.jpg";
  }
  return "assets/images/community-group.jpg";
};

const getEventMeta = (trigger, card) => {
  const dateElement =
    card?.closest(".event-day")?.querySelector(".event-day-label time") ||
    Array.from(trigger.closest(".calendar-day")?.querySelectorAll("time") || [])
      .find((timeElement) => !trigger.contains(timeElement));
  const timeElement = card?.querySelector(".event-time") || trigger.querySelector("time");
  const dateTime = dateElement?.getAttribute("datetime");
  let dateText = "";

  if (dateTime) {
    dateText = new Intl.DateTimeFormat("en", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }).format(new Date(`${dateTime}T12:00:00`));
  }

  return [dateText, timeElement?.textContent.trim()].filter(Boolean).join(" · ");
};

const getDetailImage = (kind, card, title) => {
  if (kind === "service") {
    return serviceImages[card?.dataset.category] || "assets/images/community-group.jpg";
  }

  const cardImage = card?.querySelector(".event-image, .image-placeholder");
  return cardImage?.getAttribute("src") || eventImageForTitle(title);
};

const setDialogContent = (trigger) => {
  const kind = trigger.dataset.detailKind;
  const card = trigger.closest(".service-card, .event-card, .blog-card, .story-card");
  const heading = card?.querySelector("h3, h4");
  const nestedTime = trigger.querySelector("time")?.textContent || "";
  const title = heading?.textContent.trim() ||
    trigger.textContent.replace(nestedTime, "").trim();

  const copy = {
    article: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer at lacus vel justo feugiat posuere. Praesent vitae lectus sed lorem blandit consequat.",
      "Curabitur non augue sed magna interdum dapibus. Aenean vitae neque a justo tempor gravida."
    ],
    service: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean at arcu ut mauris facilisis tincidunt. Duis vitae justo vitae lorem sodales aliquet.",
      "Praesent commodo, nisl sed viverra consequat, justo ipsum suscipit arcu, at porta neque erat non ante."
    ],
    event: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. This sample event description can be replaced with practical information about the session.",
      "Mauris non neque id erat tincidunt luctus. Contact the Hub if you need more information before booking."
    ]
  }[kind];

  dialogKind.textContent = kind === "service" ? "Service" : kind === "event" ? "Event" : "Article";
  dialogTitle.textContent = title;
  dialogBackButton.textContent =
    kind === "service" ? "Back to services" : kind === "event" ? "Back to events" : "Back to articles";
  dialogImage.src = getDetailImage(kind, card, title);
  dialogImage.hidden = false;
  dialogDescription.replaceChildren(
    ...copy.map((text) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      return paragraph;
    })
  );

  if (kind === "event") {
    dialogMeta.textContent = getEventMeta(trigger, card);
    dialogMeta.hidden = !dialogMeta.textContent;
    dialogBooking.setAttribute("aria-label", `Book ${title}`);
    dialogBooking.hidden = false;
  } else {
    dialogMeta.textContent = "";
    dialogMeta.hidden = true;
    dialogBooking.hidden = true;
  }
};

document.querySelectorAll("[data-detail-kind]").forEach((trigger) => {
  const card = trigger.closest(".service-card, .event-card, .blog-card, .story-card");
  const title = card?.querySelector("h3, h4")?.textContent.trim();
  if (title) {
    const action = trigger.dataset.detailKind === "service"
      ? "View service details"
      : trigger.dataset.detailKind === "event"
        ? "View event details"
        : "Read article";
    trigger.setAttribute("aria-label", `${action}: ${title}`);
  }
});

document.addEventListener("click", (event) => {
  const trigger = event.target instanceof Element
    ? event.target.closest("[data-detail-kind]")
    : null;
  if (!trigger) {
    return;
  }

  event.preventDefault();
  lastDetailTrigger = trigger;
  setDialogContent(trigger);
  detailDialog.showModal();
  dialogBackButton.focus();
});

dialogBackButton.addEventListener("click", () => detailDialog.close());
detailDialog.addEventListener("close", () => {
  if (lastDetailTrigger?.isConnected) {
    lastDetailTrigger.focus();
  }
  lastDetailTrigger = null;
});
