const bookingWizard = document.querySelector("#booking-wizard");

if (bookingWizard) {
  const panels = Array.from(bookingWizard.querySelectorAll("[data-wizard-panel]"));
  const indicators = Array.from(document.querySelectorAll("[data-step-indicator]"));
  const status = document.querySelector("#wizard-status");
  const dateOfBirth = document.querySelector("#date-of-birth");
  const guardianGroup = document.querySelector("#guardian-group");
  const guardianName = document.querySelector("#guardian-name");
  const guardianPhone = document.querySelector("#guardian-phone");
  const guardianEmail = document.querySelector("#guardian-email");
  const codeRecipient = document.querySelector("#code-recipient");
  const stepNames = ["Contact details", "Personal & emergency details", "Confirmation code", "Booking confirmation"];
  let currentStep = 1;

  const getPanel = (step) => panels.find((panel) => Number(panel.dataset.wizardPanel) === step);

  const isUnder18 = () => {
    if (!dateOfBirth.value) {
      return false;
    }

    const birthDate = new Date(`${dateOfBirth.value}T00:00:00`);
    const today = new Date();
    const age = (
      today.getFullYear() - birthDate.getFullYear() -
      (today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate()) ? 1 : 0)
    );
    return age < 18;
  };

  const updateGuardianContactValidity = () => {
    const noGuardianContact = !guardianPhone.value.trim() && !guardianEmail.value.trim();
    guardianEmail.setCustomValidity(
      isUnder18() && noGuardianContact
        ? "Enter a guardian phone number or email address."
        : ""
    );
  };

  const updateGuardianFields = () => {
    const requiresGuardian = isUnder18();
    guardianGroup.hidden = !requiresGuardian;
    guardianName.required = requiresGuardian;
    updateGuardianContactValidity();
  };

  const updateCodeRecipient = () => {
    const requiresGuardian = isUnder18();
    const email = requiresGuardian ? guardianEmail.value.trim() : bookingWizard.elements.email.value.trim();
    const phone = requiresGuardian ? guardianPhone.value.trim() : bookingWizard.elements.phone.value.trim();
    const channels = requiresGuardian
      ? [email ? "email" : "", phone ? "phone" : ""].filter(Boolean).join(" and ")
      : phone ? "phone" : "email";
    const recipient = requiresGuardian ? "the guardian's" : "your";

    codeRecipient.textContent =
      `A live service would send the code to ${recipient} ${channels}. This preview does not send messages.`;
  };

  const updateReview = () => {
    const phone = bookingWizard.elements.phone.value.trim();
    const email = bookingWizard.elements.email.value.trim();
    const savedGuardianName = guardianName.value.trim();
    const savedGuardianPhone = guardianPhone.value.trim();
    const savedGuardianEmail = guardianEmail.value.trim();
    const emergencyName = bookingWizard.elements["emergency-name"].value.trim();
    const emergencyPhone = bookingWizard.elements["emergency-phone"].value.trim();
    const date = new Date(`${dateOfBirth.value}T00:00:00`);

    document.querySelector('[data-review="name"]').textContent = bookingWizard.elements["full-name"].value.trim();
    document.querySelector('[data-review="contact"]').textContent = [
      phone ? `Phone: ${phone}` : "",
      email ? `Email: ${email}` : ""
    ].filter(Boolean).join(" · ");
    document.querySelector('[data-review="date-of-birth"]').textContent =
      date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    document.querySelector('[data-review="guardian-contact"]').textContent =
      isUnder18()
        ? [
          savedGuardianName,
          savedGuardianPhone ? `Phone: ${savedGuardianPhone}` : "",
          savedGuardianEmail ? `Email: ${savedGuardianEmail}` : ""
        ].filter(Boolean).join(" · ")
        : "Not applicable";
    document.querySelector('[data-review="emergency-contact"]').textContent =
      [emergencyName, emergencyPhone].filter(Boolean).join(" · ") || "Not provided";
  };

  const validateCurrentStep = () => {
    const panel = getPanel(currentStep);

    if (currentStep === 1) {
      const name = bookingWizard.elements["full-name"];
      const phone = bookingWizard.elements.phone;
      const email = bookingWizard.elements.email;
      name.setCustomValidity(name.value.trim() ? "" : "Enter your full name.");
      phone.setCustomValidity(
        phone.value.trim() || email.value.trim() ? "" : "Enter a phone number or an email address."
      );
    }

    if (currentStep === 2) {
      const birthDate = new Date(`${dateOfBirth.value}T00:00:00`);
      dateOfBirth.setCustomValidity(
        dateOfBirth.value && birthDate > new Date()
          ? "Date of birth cannot be in the future."
          : ""
      );
      updateGuardianFields();
    }

    const invalidField = panel.querySelector(":invalid");
    if (invalidField) {
      invalidField.reportValidity();
      invalidField.focus();
      return false;
    }
    return true;
  };

  const showStep = (step) => {
    currentStep = step;
    panels.forEach((panel) => {
      panel.hidden = Number(panel.dataset.wizardPanel) !== step;
    });
    indicators.forEach((indicator) => {
      const indicatorStep = Number(indicator.dataset.stepIndicator);
      indicator.classList.toggle("booking-step-current", indicatorStep === step);
      indicator.classList.toggle("booking-step-complete", indicatorStep < step);
      if (indicatorStep === step) {
        indicator.setAttribute("aria-current", "step");
      } else {
        indicator.removeAttribute("aria-current");
      }
    });
    status.textContent = `Step ${step} of ${panels.length}: ${stepNames[step - 1]}`;
    if (step === 4) {
      updateReview();
    }
    if (step === 3) {
      updateCodeRecipient();
    }
    getPanel(step).querySelector("h2").focus();
    getPanel(step).scrollIntoView({ block: "start" });
  };

  dateOfBirth.addEventListener("change", updateGuardianFields);
  guardianPhone.addEventListener("input", updateGuardianContactValidity);
  guardianEmail.addEventListener("input", updateGuardianContactValidity);

  bookingWizard.querySelectorAll("[data-wizard-next]").forEach((button) => {
    button.addEventListener("click", () => {
      if (validateCurrentStep()) {
        showStep(currentStep + 1);
      }
    });
  });

  bookingWizard.querySelectorAll("[data-wizard-back]").forEach((button) => {
    button.addEventListener("click", () => showStep(currentStep - 1));
  });

  bookingWizard.addEventListener("submit", (event) => {
    event.preventDefault();
    if (currentStep !== 4 || !validateCurrentStep()) {
      return;
    }

    bookingWizard.querySelector("#booking-complete").hidden = false;
    bookingWizard.querySelector("[data-wizard-panel='4'] .wizard-actions").hidden = true;
    status.textContent = "Booking details confirmed in this preview. No booking was submitted.";
  });

  updateGuardianFields();
}
