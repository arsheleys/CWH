const bookingWizard = document.querySelector("#booking-wizard");

if (bookingWizard) {
  const panels = Array.from(bookingWizard.querySelectorAll("[data-wizard-panel]"));
  const indicators = Array.from(document.querySelectorAll("[data-step-indicator]"));
  const status = document.querySelector("#wizard-status");
  const errorSummary = document.querySelector("#wizard-error-summary");
  const dateOfBirth = document.querySelector("#date-of-birth");
  const guardianGroup = document.querySelector("#guardian-group");
  const guardianName = document.querySelector("#guardian-name");
  const guardianPhone = document.querySelector("#guardian-phone");
  const guardianEmail = document.querySelector("#guardian-email");
  const emergencyName = document.querySelector("#emergency-name");
  const emergencyPhone = document.querySelector("#emergency-phone");
  const codeRecipient = document.querySelector("#code-recipient");
  const characterEntryFeedback = document.querySelector("#character-entry-feedback");
  const stepNames = ["Contact details", "Personal & emergency details", "Confirmation code", "Booking confirmation"];
  const phoneCharacters = /^[0-9+() -]*$/;
  const containsNumber = /\p{N}/u;
  const phoneFormatMessage = "Use only digits, spaces, +, - and parentheses in phone numbers.";
  const nameFormatMessage = "Numbers are not accepted in names.";
  const restrictedInputs = [
    { field: bookingWizard.elements["full-name"], type: "name", errorId: "full-name-error", label: "Name" },
    { field: bookingWizard.elements.phone, type: "phone", errorId: "phone-format-error", label: "Phone number" },
    { field: guardianName, type: "name", errorId: "guardian-name-error", label: "Parent or guardian name" },
    { field: guardianPhone, type: "phone", errorId: "guardian-phone-format-error", label: "Guardian phone number" },
    { field: emergencyName, type: "name", errorId: "emergency-name-error", label: "Emergency contact name" },
    { field: emergencyPhone, type: "phone", errorId: "emergency-phone-error", label: "Emergency contact phone number" }
  ];
  let currentStep = 1;

  const bookingParams = new URLSearchParams(window.location.search);
  const selectedEvent = bookingParams.get("event")?.trim();
  const selectedDateValue = bookingParams.get("date");
  const selectedTime = bookingParams.get("time")?.trim();
  const selectedDate = selectedDateValue
    ? new Date(`${selectedDateValue}T12:00:00Z`)
    : null;
  const hasValidSelectedDate = selectedDate &&
    /^\d{4}-\d{2}-\d{2}$/.test(selectedDateValue) &&
    !Number.isNaN(selectedDate.valueOf()) &&
    selectedDate.toISOString().slice(0, 10) === selectedDateValue;

  if (selectedEvent && selectedTime && hasValidSelectedDate) {
    document.querySelector("#booking-summary-event").textContent = selectedEvent;
    document.querySelector("#booking-summary-date").textContent =
      new Intl.DateTimeFormat("en", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC"
      }).format(selectedDate);
    document.querySelector("#booking-summary-time").textContent = selectedTime;
  }

  const getPanel = (step) => panels.find((panel) => Number(panel.dataset.wizardPanel) === step);

  // Don't show guardian fields for a future date; validation handles that separately.
  const isUnder18 = () => {
    if (!dateOfBirth.value) {
      return false;
    }

    const birthDate = new Date(`${dateOfBirth.value}T00:00:00`);
    const today = new Date();
    if (birthDate > today) {
      return false;
    }

    const age = (
      today.getFullYear() - birthDate.getFullYear() -
      (today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate()) ? 1 : 0)
    );
    return age < 18;
  };

  const updateDescribedBy = (field, errorId, message) => {
    const describedBy = (field.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);

    if (message) {
      describedBy.push(errorId);
      field.setAttribute("aria-describedby", describedBy.join(" "));
    } else if (describedBy.length) {
      field.setAttribute("aria-describedby", describedBy.join(" "));
    } else {
      field.removeAttribute("aria-describedby");
    }
  };

  // Keep aria-invalid set if the field or its contact group has an error.
  const syncInvalidState = (field) => {
    if (field.dataset.fieldInvalid === "true" || field.dataset.groupInvalid === "true") {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
  };

  const setFieldError = (field, errorId, message) => {
    const error = document.getElementById(errorId);
    error.textContent = message;
    error.hidden = !message;
    updateDescribedBy(field, errorId, message);
    field.setCustomValidity(message);

    if (message) {
      field.dataset.fieldInvalid = "true";
    } else {
      delete field.dataset.fieldInvalid;
    }
    syncInvalidState(field);
  };

  const setGroupError = (fields, errorId, message) => {
    const error = document.getElementById(errorId);
    error.textContent = message;
    error.hidden = !message;

    fields.forEach((field) => {
      updateDescribedBy(field, errorId, message);
      if (message) {
        field.dataset.groupInvalid = "true";
      } else {
        delete field.dataset.groupInvalid;
      }
      syncInvalidState(field);
    });
  };

  const isAllowedCharacters = (type, value) =>
    type === "phone" ? phoneCharacters.test(value) : !containsNumber.test(value);

  const showCharacterFeedback = (field, label, message) => {
    characterEntryFeedback.textContent = `${label}: ${message}`;
    characterEntryFeedback.dataset.source = field.id;
    characterEntryFeedback.hidden = false;
  };

  const clearCharacterFeedback = (field) => {
    if (characterEntryFeedback.dataset.source === field.id) {
      characterEntryFeedback.textContent = "";
      characterEntryFeedback.hidden = true;
      delete characterEntryFeedback.dataset.source;
    }
  };

  const updateGuardianFields = () => {
    const requiresGuardian = isUnder18();
    guardianGroup.hidden = !requiresGuardian;
    guardianName.required = requiresGuardian;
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

  const validateContactStep = () => {
    const name = bookingWizard.elements["full-name"];
    const phone = bookingWizard.elements.phone;
    const email = bookingWizard.elements.email;
    const nameError = !name.value.trim()
      ? "Enter your full name."
      : containsNumber.test(name.value)
        ? nameFormatMessage
        : "";
    const phoneFormatError = phone.value.trim() && !phoneCharacters.test(phone.value)
      ? phoneFormatMessage
      : "";
    const emailHasInput = Boolean(email.value.trim());
    const emailIsInvalid = emailHasInput && email.validity.typeMismatch;
    const phoneIsValid = Boolean(phone.value.trim()) && !phoneFormatError;
    // A bad phone or email doesn't count toward the either/or requirement.
    const contactMissing = !phoneIsValid && (!emailHasInput || emailIsInvalid);
    const contactError = contactMissing
      ? emailIsInvalid
        ? "Enter a valid phone number or email address, such as name@example.com."
        : "Enter a phone number or an email address."
      : "";

    setFieldError(name, "full-name-error", nameError);
    setFieldError(phone, "phone-format-error", phoneFormatError);
    setGroupError([phone, email], "phone-error", contactError);
    setFieldError(
      email,
      "email-error",
      emailIsInvalid && !contactMissing
        ? "Enter an email address in a valid format, such as name@example.com."
        : ""
    );

    return getInvalidFields(getPanel(1));
  };

  const validateDetailsStep = () => {
    const birthDate = dateOfBirth.value ? new Date(`${dateOfBirth.value}T00:00:00`) : null;
    const dateError = !birthDate
      ? "Enter your date of birth."
      : birthDate > new Date()
        ? "Date of birth cannot be in the future."
        : "";

    setFieldError(dateOfBirth, "date-of-birth-error", dateError);
    updateGuardianFields();

    if (isUnder18()) {
      const emailHasInput = Boolean(guardianEmail.value.trim());
      const emailIsInvalid = emailHasInput && guardianEmail.validity.typeMismatch;
      const guardianPhoneFormatError = guardianPhone.value.trim() && !phoneCharacters.test(guardianPhone.value)
        ? phoneFormatMessage
        : "";
      const guardianPhoneIsValid = Boolean(guardianPhone.value.trim()) && !guardianPhoneFormatError;
      const contactMissing = !guardianPhoneIsValid && (!emailHasInput || emailIsInvalid);
      const contactError = contactMissing
        ? emailIsInvalid
          ? "Enter a valid guardian phone number or email address, such as name@example.com."
          : "Enter a guardian phone number or email address."
        : "";
      const guardianNameError = !guardianName.value.trim()
        ? "Enter the parent or guardian's full name."
        : containsNumber.test(guardianName.value)
          ? nameFormatMessage
          : "";

      setFieldError(guardianName, "guardian-name-error", guardianNameError);
      setFieldError(guardianPhone, "guardian-phone-format-error", guardianPhoneFormatError);
      setGroupError([guardianPhone, guardianEmail], "guardian-contact-error", contactError);
      setFieldError(
        guardianEmail,
        "guardian-email-error",
        emailIsInvalid && !contactMissing
          ? "Enter a guardian email address in a valid format, such as name@example.com."
          : ""
      );
    } else {
      setFieldError(guardianName, "guardian-name-error", "");
      setFieldError(guardianPhone, "guardian-phone-format-error", "");
      setGroupError([guardianPhone, guardianEmail], "guardian-contact-error", "");
      setFieldError(guardianEmail, "guardian-email-error", "");
    }

    setFieldError(
      emergencyName,
      "emergency-name-error",
      emergencyName.value.trim() && containsNumber.test(emergencyName.value) ? nameFormatMessage : ""
    );
    setFieldError(
      emergencyPhone,
      "emergency-phone-error",
      emergencyPhone.value.trim() && !phoneCharacters.test(emergencyPhone.value) ? phoneFormatMessage : ""
    );

    return getInvalidFields(getPanel(2));
  };

  const validateCodeStep = () => {
    const code = bookingWizard.elements["confirmation-code"];
    const value = code.value.trim();
    const message = !value
      ? "Enter the confirmation code."
      : /^\d{6}$/.test(value)
        ? ""
        : "Enter exactly six digits, using numbers 0 to 9.";

    setFieldError(code, "confirmation-code-error", message);
    return getInvalidFields(getPanel(3));
  };

  const validateConfirmationStep = () => {
    const confirmation = bookingWizard.elements["confirm-details"];
    setFieldError(
      confirmation,
      "confirm-details-error",
      confirmation.checked ? "" : "Select the confirmation checkbox before finishing."
    );
    return getInvalidFields(getPanel(4));
  };

  const getInvalidFields = (panel) => Array.from(
    panel.querySelectorAll('input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"]')
  );

  const validateActiveStep = () => {
    if (currentStep === 1) {
      return validateContactStep();
    }
    if (currentStep === 2) {
      return validateDetailsStep();
    }
    if (currentStep === 3) {
      return validateCodeStep();
    }
    return validateConfirmationStep();
  };

  const validateCurrentStep = () => {
    const panel = getPanel(currentStep);
    const invalidFields = validateActiveStep();

    if (invalidFields.length) {
      const errorCount = panel.querySelectorAll(".field-error:not([hidden])").length;
      errorSummary.textContent =
        `${errorCount} ${errorCount === 1 ? "issue" : "issues"} found. Correct the marked fields to continue.`;
      errorSummary.hidden = false;
      invalidFields[0].focus();
      return false;
    }

    errorSummary.hidden = true;
    return true;
  };

  const revalidateAfterEdit = () => {
    const panel = getPanel(currentStep);
    if (errorSummary.hidden && !panel.querySelector(".field-error:not([hidden])")) {
      return;
    }

    errorSummary.hidden = true;
    validateActiveStep();
  };

  const showStep = (step) => {
    currentStep = step;
    errorSummary.hidden = true;
    panels.forEach((panel) => {
      panel.hidden = Number(panel.dataset.wizardPanel) !== step;
    });
    indicators.forEach((indicator) => {
      const indicatorStep = Number(indicator.dataset.stepIndicator);
      indicator.classList.toggle("booking-step-current", indicatorStep === step);
      indicator.classList.toggle("booking-step-complete", indicatorStep < step);
      indicator.querySelector("[data-step-state]").textContent =
        indicatorStep < step ? "Complete" : "";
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
    // Focus the new step heading after switching panels.
    getPanel(step).querySelector("h2").focus();
    getPanel(step).scrollIntoView({ block: "start" });
  };

  // Stop bad characters on insert; the input handler below is a fallback.
  restrictedInputs.forEach(({ field, type, errorId, label }) => {
    const message = type === "phone" ? phoneFormatMessage : nameFormatMessage;

    field.addEventListener("beforeinput", (event) => {
      if (!event.inputType || !event.inputType.startsWith("insert") || event.isComposing) {
        return;
      }

      const insertedText = event.data ?? event.dataTransfer?.getData("text/plain") ?? "";
      if (insertedText && !isAllowedCharacters(type, insertedText)) {
        event.preventDefault();
        showCharacterFeedback(field, label, message);
      }
    });

    field.addEventListener("paste", (event) => {
      const pastedText = event.clipboardData?.getData("text/plain") ?? "";
      if (pastedText && !isAllowedCharacters(type, pastedText)) {
        event.preventDefault();
        showCharacterFeedback(field, label, message);
      }
    });

    field.addEventListener("drop", (event) => {
      const droppedText = event.dataTransfer?.getData("text/plain") ?? "";
      if (droppedText && !isAllowedCharacters(type, droppedText)) {
        event.preventDefault();
        showCharacterFeedback(field, label, message);
      }
    });

    field.addEventListener("input", () => {
      if (!isAllowedCharacters(type, field.value)) {
        field.dataset.characterInvalid = "true";
        setFieldError(field, errorId, message);
        showCharacterFeedback(field, label, message);
        return;
      }

      delete field.dataset.characterInvalid;
      clearCharacterFeedback(field);
    });
  });

  bookingWizard.addEventListener("input", revalidateAfterEdit);
  bookingWizard.addEventListener("change", (event) => {
    if (event.target === dateOfBirth) {
      updateGuardianFields();
    }
    revalidateAfterEdit();
  });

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

  const exitDialog = document.querySelector("#booking-exit-dialog");
  const exitTitle = document.querySelector("#booking-exit-title");
  const exitMessage = document.querySelector("#booking-exit-message");
  const stayOnBookingButton = document.querySelector("#booking-exit-stay");
  const confirmExitButton = document.querySelector("#booking-exit-confirm");
  const exitOptions = {
    cancel: {
      title: "Cancel this booking?",
      message: "If you leave now, the details you entered on this page will be lost.",
      confirmLabel: "Yes, cancel booking"
    },
    change: {
      title: "Choose a different event?",
      message: "If you leave to choose another event, the details you entered on this page will be lost.",
      confirmLabel: "Choose a different event"
    }
  };
  let pendingExit = "";
  let exitTrigger = null;
  let confirmedExit = false;

  document.querySelectorAll("[data-booking-exit]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const option = exitOptions[trigger.dataset.bookingExit];
      if (!option) {
        return;
      }

      pendingExit = trigger.dataset.bookingExit;
      exitTrigger = trigger;
      exitTitle.textContent = option.title;
      exitMessage.textContent = option.message;
      confirmExitButton.textContent = option.confirmLabel;
      exitDialog.showModal();
      stayOnBookingButton.focus();
    });
  });

  stayOnBookingButton.addEventListener("click", () => exitDialog.close());
  confirmExitButton.addEventListener("click", () => {
    const action = pendingExit;
    confirmedExit = true;
    exitDialog.close();

    if (action === "cancel") {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.assign("events.html");
      }
      return;
    }

    if (action === "change") {
      window.location.assign("events.html");
      return;
    }
  });
  exitDialog.addEventListener("close", () => {
    if (!confirmedExit && exitTrigger?.isConnected) {
      exitTrigger.focus();
    }
    pendingExit = "";
    exitTrigger = null;
    confirmedExit = false;
  });

  updateGuardianFields();
}
