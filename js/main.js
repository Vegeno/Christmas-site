// ---------- COUNTDOWN ----------

// Find the paragraph that shows the countdown
const countdownEl = document.getElementById("countdown");

// Work out the next Christmas date.
// If today is Dec 26 or later, aim for next year's Dec 25.
function getChristmasDate() {
  const now = new Date();
  const dec26 = new Date(now.getFullYear(), 11, 26); // month 11 = December
  if (now >= dec26) {
    return new Date(now.getFullYear() + 1, 11, 25);
  }
  return new Date(now.getFullYear(), 11, 25);
}

// Update the text on the page with the time left
function updateCountdown() {
  const now = new Date();
  const target = getChristmasDate();
  const diff = target - now; // time left, in milliseconds

  // On Christmas Day the target is already in the past
  if (diff <= 0) {
    countdownEl.textContent = "It's Christmas! Merry Christmas!";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
  const minutes = Math.floor(diff / (1000 * 60)) % 60;
  const seconds = Math.floor(diff / 1000) % 60;

  countdownEl.textContent =
    `${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds until Christmas`;
}

// Run once straight away, then every 1000 milliseconds (1 second)
updateCountdown();
setInterval(updateCountdown, 1000);

// ---------- QUIZ ----------

const quizForm = document.getElementById("quiz-form");
const quizResult = document.getElementById("quiz-result");
let quizCompleted = false; // makes sure the tracking event fires only once

// Runs every time an answer is picked
quizForm.addEventListener("change", function () {
  // Read the chosen answer for each question. Each one is null if nothing was picked.
  const answers = new FormData(quizForm);
  const who = answers.get("q1");
  const budget = answers.get("q2");
  const style = answers.get("q3");

  // Wait until all three questions have an answer
  if (!who || !budget || !style) {
    quizResult.textContent = "";
    return;
  }

  // Choose a gift based on the answers
  let gift;
  if (who === "child") {
    gift = "a storybook or a puzzle";
  } else if (style === "tech") {
    gift = "a wireless speaker or a phone accessory";
  } else if (style === "style") {
    gift = "a stylish bag or a watch";
  } else {
    gift = "a cozy blanket or a food hamper";
  }

  // Add a note about the budget
  let budgetNote;
  if (budget === "low") {
    budgetNote = "Look for good value deals on Jumia or Konga.";
  } else if (budget === "mid") {
    budgetNote = "You have room for a quality option on Jumia or Konga.";
  } else {
    budgetNote = "Consider a premium version on Jumia or Konga.";
  }

  quizResult.textContent = `We suggest ${gift}. ${budgetNote}`;

  // Tell analytics.js the quiz is finished, but only the first time
  if (!quizCompleted) {
    quizCompleted = true;
    quizForm.dispatchEvent(
      new CustomEvent("quizcomplete", { detail: { who, budget, style } })
    );
  }
});

// ---------- PERSONAL GREETING ----------

// If the link has ?to=Ada, show "Merry Christmas, Ada!" in the heading
const heroTitle = document.getElementById("hero-title");
const params = new URLSearchParams(window.location.search);
const friendName = (params.get("to") || "").trim().slice(0, 30);
if (friendName) {
  // textContent (not innerHTML) stops typed text from being treated as code
  heroTitle.textContent = `Merry Christmas, ${friendName}!`;
}

// When someone types a name, build their personal link
const greetingForm = document.getElementById("greeting-form");
const greetingOutput = document.getElementById("greeting-output");

greetingForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const name = document.getElementById("greeting-name").value.trim().slice(0, 30);
  if (!name) {
    greetingOutput.textContent = "Type a name first.";
    return;
  }
  // The site address without any existing ?parameters, plus ?to=Name
  const siteAddress = window.location.href.split("?")[0];
  greetingOutput.textContent = `${siteAddress}?to=${encodeURIComponent(name)}`;
  // Later: this is where the greeting_create tracking event will be sent
});

// ---------- WISH GENERATOR ----------

// Wrapped in a function so its names don't clash with the names above
(function () {
  // Your Worker address, with no slash at the end
  var WISH_API = "https://christmas-site.vees-properties.workers.dev";

  var form = document.querySelector("#wish-form");
  if (!form) return; // this page has no wish form, so do nothing

  var nameInput = document.querySelector("#wish-name");
  var toneSelect = document.querySelector("#wish-tone");
  var button = document.querySelector("#wish-btn");
  var statusEl = document.querySelector("#wish-status");
  var resultBox = document.querySelector("#wish-result");
  var wishText = document.querySelector("#wish-text");
  var whatsappLink = document.querySelector("#wish-whatsapp");
  var copyButton = document.querySelector("#wish-copy");

  // Used only if the Worker cannot be reached at all
  var localBackup = [
    "Merry Christmas, {name}! May your home be full of joy and your heart full of peace.",
    "{name}, wishing you love, laughter and good food this Christmas.",
    "Happy Christmas, {name}! May the new year bring you everything you have been praying for.",
  ];

  function track(eventName, params) {
    if (typeof gtag === "function") gtag("event", eventName, params || {});
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    var name = nameInput.value.trim();
    var tone = toneSelect.value;

    button.disabled = true;
    statusEl.textContent = "Writing your wish...";
    resultBox.hidden = true;

    var data;
    try {
      var res = await fetch(WISH_API.replace(/\/$/, "") + "/api/wish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, tone: tone }),
      });
      data = await res.json();
      if (!res.ok) {
        // For example: the name had invalid characters
        statusEl.textContent = data.error || "Something went wrong. Please try again.";
        button.disabled = false;
        return;
      }
    } catch (err) {
      // Worker unreachable: still give the visitor a wish
      console.warn("Wish service unavailable, using local backup:", err.message);
      var pick = localBackup[Math.floor(Math.random() * localBackup.length)];
      data = { wish: pick.split("{name}").join(name), url: null, source: "local" };
    }

    wishText.textContent = data.wish;
    resultBox.hidden = false;
    statusEl.textContent = "";
    button.disabled = false;

    if (data.url) {
      whatsappLink.href =
        "https://wa.me/?text=" + encodeURIComponent("🎄 A Christmas wish for you: " + data.url);
      whatsappLink.hidden = false;
      copyButton.hidden = false;
      copyButton.textContent = "Copy link";

      copyButton.onclick = async function () {
        try {
          await navigator.clipboard.writeText(data.url);
          copyButton.textContent = "Link copied!";
        } catch (err) {
          copyButton.textContent = data.url; // show it so they can copy by hand
        }
        track("wish_shared", { method: "copy" });
      };
      whatsappLink.onclick = function () {
        track("wish_shared", { method: "whatsapp" });
      };
    } else {
      // No shareable page (database problem or offline): hide the share buttons
      whatsappLink.hidden = true;
      copyButton.hidden = true;
    }

    track("wish_generated", { tone: tone, source: data.source });
  });
})();
