// Actualiza esta fecha para cambiar el contador.
const eventDate = new Date("2027-02-06T21:00:00-03:00");

const countdownElements = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
};
const countdownNote = document.querySelector("#countdown-note");

const welcomeOverlay = document.querySelector("#welcome-overlay");
const openInvitationButton = document.querySelector("#open-invitation");

openInvitationButton.addEventListener("click", () => {
  openInvitationButton.disabled = true;
  welcomeOverlay.classList.add("is-closing");
});

welcomeOverlay.addEventListener("transitionend", (event) => {
  if (event.propertyName !== "opacity" || !welcomeOverlay.classList.contains("is-closing")) {
    return;
  }

  document.body.classList.remove("welcome-open");
  welcomeOverlay.remove();
});

function updateCountdown() {
  const remaining = eventDate.getTime() - Date.now();

  if (remaining <= 0) {
    Object.values(countdownElements).forEach((element) => {
      element.textContent = "0";
    });
    countdownNote.textContent = "¡Hoy celebramos! Gracias por acompañarnos.";
    return false;
  }

  const seconds = Math.floor(remaining / 1000);
  countdownElements.days.textContent = String(Math.floor(seconds / 86400));
  countdownElements.hours.textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
  countdownElements.minutes.textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  countdownElements.seconds.textContent = String(seconds % 60).padStart(2, "0");
  return true;
}

if (updateCountdown()) {
  const countdownTimer = window.setInterval(() => {
    if (!updateCountdown()) {
      window.clearInterval(countdownTimer);
    }
  }, 1000);
}

const rsvpForm = document.querySelector("#rsvp-form");
const attendanceSelect = document.querySelector("#attendance");
const attendingDetails = document.querySelector("#attending-details");
const menuSelect = document.querySelector("#menu");
const formMessage = document.querySelector("#form-message");

function updateAttendingFields() {
  const isAttending = attendanceSelect.value === "yes";
  attendingDetails.hidden = !isAttending;
  menuSelect.required = isAttending;
}

attendanceSelect.addEventListener("change", updateAttendingFields);

rsvpForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!rsvpForm.reportValidity()) {
    return;
  }

  const guestName = document.querySelector("#guest-name").value.trim();
  const isAttending = attendanceSelect.value === "yes";
  formMessage.textContent = isAttending
    ? `¡Gracias, ${guestName}! Tu respuesta quedó lista en esta demostración.`
    : `Gracias por avisarnos, ${guestName}. ¡Te vamos a extrañar!`;
});
