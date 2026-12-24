const countdownEl = document.getElementById("countdown");

function getChristmasDate() {
  const now = new Date();
  const dec26 = new Date(now.getFullYear(), 11, 26); // month 11 = December
  if (now >= dec26) {
    return new Date(now.getFullYear() + 1, 11, 25);
  }
  return new Date(now.getFullYear(), 11, 25);
}


function updateCountdown() {
  const now = new Date();
  const target = getChristmasDate();
  const diff = target - now; // time left, in milliseconds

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

updateCountdown();
setInterval(updateCountdown, 1000);

const quizForm = document.getElementById("quiz-form");
const quizResult = document.getElementById("quiz-result");
let quizCompleted = false; // makes sure the tracking event fires only once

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


/* ==========================================================
   Snow: lands on the big sections and on each chapter, then melts.
   Clouds ("Did you know?") drop snow onto the chapter below.
   Added by script so index.html stays clean.
   ========================================================== */
(function () {
  function flakes(count, offset, spread) {
    var out = "";
    for (var i = 0; i < count; i++) {
      var x = 4 + i * (spread / count) + (i % 2) * 3;
      var size = 3 + (i % 3) * 1.5;
      out += '<span class="snow-flake" style="--x:' + x + '%;--sz:' + size + 'px;--t:' + (2.4 + (i % 4) * 0.5) +
             's;--d:' + (-i * 0.6 - offset) + 's"></span>';
    }
    return out;
  }

  /* Big sections: snow falls from above, a heap grows, then melts and drips */
  document.querySelectorAll("#story, #wish, #quiz, #support").forEach(function (el, index) {
    el.classList.add("has-snow");
    var cap = document.createElement("div");
    cap.className = "snow-cap";
    cap.setAttribute("aria-hidden", "true");
    var html = '<div class="snow-mound" style="animation-delay:' + (-index * 3) + 's"></div>' + flakes(9, index, 90);
    for (var j = 0; j < 5; j++) {
      html += '<span class="snow-drip" style="--x:' + (12 + j * 19) + '%;--d:' + (-(index * 3) - j * 0.6) + 's"></span>';
    }
    cap.innerHTML = html;
    el.insertBefore(cap, el.firstChild);
  });

  /* Chapters: a smaller heap of snow on top of each one */
  document.querySelectorAll(".chapter").forEach(function (el, index) {
    el.classList.add("has-snow");
    var cap = document.createElement("div");
    cap.className = "snow-cap small";
    cap.setAttribute("aria-hidden", "true");
    var html = '<div class="snow-mound" style="animation-delay:' + (-(index * 2.4) - 1) + 's"></div>';
    for (var j = 0; j < 3; j++) {
      html += '<span class="snow-drip" style="--x:' + (20 + j * 27) + '%;--d:' + (-(index * 2.4) - 1 - j * 0.5) + 's"></span>';
    }
    cap.innerHTML = html;
    el.insertBefore(cap, el.firstChild);
  });

  /* Clouds: snow falls from the cloud down onto the chapter below */
  document.querySelectorAll(".dyk").forEach(function (el, index) {
    var fall = document.createElement("div");
    fall.className = "cloud-snow";
    fall.setAttribute("aria-hidden", "true");
    fall.innerHTML = flakes(6, index * 0.8, 84);
    el.appendChild(fall);
  });
})();
