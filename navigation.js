document.querySelectorAll(".navbar").forEach((navbar) => {
  const menuToggle = navbar.querySelector(".menu-toggle");
  const navigation = document.getElementById(menuToggle.getAttribute("aria-controls"));

  const setMenuOpen = (isOpen) => {
    navbar.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  };

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  navbar.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860 && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
    }
  });
});
