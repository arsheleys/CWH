const serviceSearch = document.querySelector("#service-search");
const serviceList = document.querySelector("#service-list");
const filterButtons = Array.from(document.querySelectorAll("[data-category-filter]"));
const serviceStatus = document.querySelector("#service-results");
const noResults = document.querySelector("#service-no-results");
const clearSearchButton = document.querySelector("#clear-service-search");

if (
  !serviceSearch ||
  !serviceList ||
  !serviceStatus ||
  !noResults ||
  !clearSearchButton ||
  filterButtons.length === 0
) {
  throw new Error("The services page is missing required search or filter controls.");
}

const serviceCards = Array.from(serviceList.querySelectorAll(".service-card"));
const filterCategories = new Set(
  filterButtons.map((button) => button.dataset.categoryFilter)
);

if (
  serviceCards.length === 0 ||
  !filterCategories.has("all") ||
  serviceCards.some((card) => !filterCategories.has(card.dataset.category))
) {
  throw new Error("The service cards and topic filters are not configured consistently.");
}

let activeCategory = "all";

const updateServices = () => {
  const query = serviceSearch.value.trim().toLowerCase();
  let visibleCount = 0;

  serviceCards.forEach((card) => {
    const matchesCategory =
      activeCategory === "all" || card.dataset.category === activeCategory;
    const searchableText = [
      card.dataset.category,
      ...Array.from(
        card.querySelectorAll("h3, p, .service-tag"),
        (element) => element.textContent
      )
    ].join(" ").toLowerCase();
    const matchesSearch = searchableText.includes(query);
    card.hidden = !(matchesCategory && matchesSearch);

    if (!card.hidden) {
      visibleCount += 1;
    }
  });

  serviceStatus.textContent =
    `Showing ${visibleCount} ${visibleCount === 1 ? "service" : "services"}.`;
  noResults.hidden = visibleCount > 0;
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.categoryFilter;
    filterButtons.forEach((filterButton) => {
      filterButton.setAttribute(
        "aria-pressed",
        String(filterButton === button)
      );
    });
    updateServices();
  });
});

serviceSearch.addEventListener("input", updateServices);
clearSearchButton.addEventListener("click", () => {
  serviceSearch.value = "";
  updateServices();
  serviceSearch.focus();
});

updateServices();
