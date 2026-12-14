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
const submitButton = rsvpForm.querySelector('button[type="submit"]');
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwxKsR2SikY7spTGTOxXUtdVXy2ev64C9YLoE_g5kRUvXisECoof2mb0hz7NCLhvUHv/exec";

async function loadSpotifyLink() {
  const spotifyLink = document.querySelector("#spotify-link");

  try {
    const response = await fetch(SCRIPT_URL);
    if (!response.ok) {
      throw new Error(`Spotify URL request failed with status ${response.status}`);
    }

    const data = await response.json();
    if (typeof data.spotifyUrl !== "string") {
      return;
    }

    const spotifyUrl = new URL(data.spotifyUrl);
    if (spotifyUrl.protocol === "http:" || spotifyUrl.protocol === "https:") {
      spotifyLink.href = spotifyUrl.href;
    }
  } catch (error) {
    console.error("No se pudo cargar el enlace de Spotify.", error);
  }
}

loadSpotifyLink();

function updateAttendingFields() {
  const isAttending = attendanceSelect.value === "yes";
  attendingDetails.hidden = !isAttending;
  menuSelect.required = isAttending;
}

attendanceSelect.addEventListener("change", updateAttendingFields);

rsvpForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!rsvpForm.reportValidity()) {
    return;
  }

  const formData = new FormData(rsvpForm);
  const attendance = formData.get("attendance");
  const guestName = formData.get("name").trim();
  const payload = {
    name: guestName,
    email: formData.get("email"),
    attendance,
    menu: attendance === "yes" ? formData.get("menu") : "",
    dietaryNeeds: attendance === "yes" ? formData.get("dietaryNeeds") : "",
    song: attendance === "yes" ? formData.get("song") : "",
  };

  submitButton.disabled = true;
  formMessage.textContent = "";

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (!response.ok || data.status !== "ok") {
      throw new Error(`RSVP submission failed with status ${response.status}`);
    }

    const isAttending = attendance === "yes";
    formMessage.textContent = isAttending
      ? `¡Gracias, ${guestName}! Tu respuesta quedó registrada.`
      : `Gracias por avisarnos, ${guestName}. ¡Te vamos a extrañar!`;
    rsvpForm.reset();
    updateAttendingFields();
  } catch (error) {
    console.error("No se pudo enviar la respuesta de asistencia.", error);
    formMessage.textContent = "No pudimos enviar tu respuesta. Por favor, intentá nuevamente.";
  } finally {
    submitButton.disabled = false;
  }
});
