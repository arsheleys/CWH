const textSizeToggles = document.querySelectorAll(".text-size-toggle");
const largeTextPreferenceKey = "cwh-large-text";

function setLargeText(enabled, savePreference) {
  document.documentElement.classList.toggle("large-text", enabled);
  textSizeToggles.forEach((toggle) => {
    toggle.setAttribute("aria-pressed", String(enabled));
  });

  if (savePreference) {
    try {
      localStorage.setItem(largeTextPreferenceKey, String(enabled));
    } catch (error) {
      console.error("Could not save the text size preference:", error);
    }
  }
}

let largeTextEnabled = false;
try {
  largeTextEnabled = localStorage.getItem(largeTextPreferenceKey) === "true";
} catch (error) {
  console.error("Could not read the text size preference:", error);
}

setLargeText(largeTextEnabled, false);

textSizeToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    largeTextEnabled = !largeTextEnabled;
    setLargeText(largeTextEnabled, true);
  });
});
