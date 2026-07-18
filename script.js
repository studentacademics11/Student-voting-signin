/**
 * script.js
 * Handles form validation and submission to our Google Apps Script backend.
 */

// ==========================================================================
// CONFIGURATION
// ==========================================================================

// Paste YOUR Web App URL from Step 5 here (the one ending in /exec).
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyp9QUWLSpWk8gNyLIywDSMEUrYImoianrT97fOPK2C86QppSAg4g4npVFINPLpuSsc/exec";

// ==========================================================================
// GRAB ELEMENTS WE NEED (once, at the top, so we don't repeat lookups)
// ==========================================================================

const form = document.getElementById("signup-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const honeypotInput = document.getElementById("website");
const heroSection = document.getElementById("hero");
const confirmationSection = document.getElementById("confirmation");

// const fullNameError = document.getElementById("fullName-error");
const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");

const submitBtn = document.getElementById("submit-btn");
const btnText = submitBtn.querySelector(".btn-text");
const formMessage = document.getElementById("form-message");

// Password show/hide toggle button
const togglePasswordBtn = document.getElementById("toggle-password");

// ==========================================================================
// VALIDATION HELPERS
// ==========================================================================

function isValidEmail(value) {
  // Same basic pattern as our backend check — keeps frontend/backend in sync.
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(value);
}

function clearFieldErrors() {
  // fullNameError.textContent = "";
  emailError.textContent = "";
  passwordError.textContent = "";

  emailInput.classList.remove("input-invalid");
  passwordInput.classList.remove("input-invalid");
}

function showFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  inputEl.classList.add("input-invalid");
}

/**
 * Validates all fields. Returns true if everything is valid,
 * false if anything is wrong (and shows the relevant error).
 */
function validateForm() {
  clearFieldErrors();
  let isValid = true;

  // const nameValue = fullNameInput.value.trim();
  const emailValue = emailInput.value.trim();
  const passwordValue = passwordInput.value;

  if (emailValue === "") {
    showFieldError(emailInput, emailError, "Please enter your email address.");
    isValid = false;
  } else if (!isValidEmail(emailValue)) {
    showFieldError(emailInput, emailError, "Please enter a valid email address.");
    isValid = false;
  }

  if (passwordValue === "") {
    showFieldError(passwordInput, passwordError, "Please enter a password.");
    isValid = false;
  } else if (passwordValue.length < 6) {
    showFieldError(passwordInput, passwordError, "Password must be at least 6 characters.");
    isValid = false;
  }

  return isValid;
}

// ==========================================================================
// UI STATE HELPERS
// ==========================================================================

function setLoadingState(isLoading) {
  submitBtn.disabled = isLoading;
  btnText.textContent = isLoading ? "Submitting..." : "Submit";
}

function showFormMessage(text, type) {
  // type is either "success" or "error"
  formMessage.textContent = text;
  formMessage.className = "form-message " + type;
}

function clearFormMessage() {
  formMessage.textContent = "";
  formMessage.className = "form-message";
}

// ==========================================================================
// PASSWORD SHOW/HIDE TOGGLE
// ==========================================================================
// Purely a UI convenience — flips the input's type between "password" and
// "text" so the user can check what they typed. Doesn't touch validation,
// the honeypot, or submission logic in any way.

if (togglePasswordBtn) {
  togglePasswordBtn.addEventListener("click", function () {
    const isCurrentlyHidden = passwordInput.type === "password";

    // Flip the input type
    passwordInput.type = isCurrentlyHidden ? "text" : "password";

    // Swap the icon (CSS handles the actual show/hide via this class)
    togglePasswordBtn.classList.toggle("is-visible", isCurrentlyHidden);

    // Keep accessibility attributes in sync with the visible state
    togglePasswordBtn.setAttribute(
      "aria-label",
      isCurrentlyHidden ? "Hide password" : "Show password"
    );
    togglePasswordBtn.setAttribute("aria-pressed", isCurrentlyHidden ? "true" : "false");

    // Return focus to the input so the user can keep typing right away
    passwordInput.focus();
  });
}

// ==========================================================================
// FORM SUBMISSION
// ==========================================================================

form.addEventListener("submit", async function (event) {
  // Stop the browser's default full-page-reload behavior.
  event.preventDefault();

  clearFormMessage();

  // Honeypot check: if this hidden field has any value, a bot filled it in.
  // Real users never see or touch it. We quietly stop here — no error shown,
  // since we don't want to tip off the bot that it was caught.
  if (honeypotInput.value !== "") {
    form.reset();
    return;
  }

  // Run our validation. If anything's wrong, stop here — errors are
  // already displayed by validateForm().
  if (!validateForm()) {
    return;
  }

  // Show the loading state and disable the button so it can't be
  // clicked multiple times while we wait for a response.
  setLoadingState(true);

  try {
    const formData = new FormData(form);

    const response = await fetch(WEB_APP_URL, {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (result.result === "success") {
      form.reset();
      heroSection.hidden = true;
      confirmationSection.hidden = true;
    } else {
      // Our backend sent back a specific error message — show it.
      showFormMessage(result.message || "Something went wrong. Please try again.", "error");
    }

  } catch (error) {
    // This runs if the request itself failed (e.g. no internet,
    // wrong URL, or the server didn't respond at all).
    showFormMessage("Network error. Please check your connection and try again.", "error");
    console.error("Submission error:", error);

  } finally {
    // Always re-enable the button, whether it succeeded or failed.
    setLoadingState(false);
  }
});


// form.addEventListener("submit", async function (event) {
//   // Stop the browser's default full-page-reload behavior.
//   event.preventDefault();

//   clearFormMessage();

//   // Honeypot check: if this hidden field has any value, a bot filled it in.
//   // Real users never see or touch it. We quietly stop here — no error shown,
//   // since we don't want to tip off the bot that it was caught.
//   if (honeypotInput.value !== "") {
//     form.reset();
//     return;
//   }

//   // Run our validation. If anything's wrong, stop here — errors are
//   // already displayed by validateForm().
//   if (!validateForm()) {
//     return;
//   }

//   // Show the loading state and disable the button so it can't be
//   // clicked multiple times while we wait for a response.
//   setLoadingState(true);

//   try {
//     const formData = new FormData(form);

//     const response = await fetch(WEB_APP_URL, {
//       method: "POST",
//       body: formData,
//     });

//     const result = await response.json();

//     if (result.result === "success") {
//       showFormMessage("Thank you! Your submission was received.", "success");
//       form.reset();
//     } else {
//       // Our backend sent back a specific error message — show it.
//       showFormMessage(result.message || "Something went wrong. Please try again.", "error");
//     }

//   } catch (error) {
//     // This runs if the request itself failed (e.g. no internet,
//     // wrong URL, or the server didn't respond at all).
//     showFormMessage("Network error. Please check your connection and try again.", "error");
//     console.error("Submission error:", error);

//   } finally {
//     // Always re-enable the button, whether it succeeded or failed.
//     setLoadingState(false);
//   }
// });
