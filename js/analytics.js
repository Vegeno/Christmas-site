// Sends a custom event to Google, but only if Google's code has loaded
function track(eventName, details = {}) {
  if (typeof gtag === "function") {
    gtag("event", eventName, details);
  }
}

// 1. Store link clicks: records which store the visitor chose
document.querySelectorAll(".card a").forEach(function (link) {
  link.addEventListener("click", function () {
    track("store_click", {
      store_name: link.textContent.trim(),
      page_section: "gifts"
    });
  });
});

// 2. Quiz completion: main.js sends this event once all three answers are picked
const trackedQuizForm = document.getElementById("quiz-form");
trackedQuizForm.addEventListener("quizcomplete", function (event) {
  track("quiz_complete", {
    who: event.detail.who,
    budget: event.detail.budget,
    style: event.detail.style
  });
});

// 3. Section views: records each section once when at least half of it is on screen
const seenSections = new Set();
const observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting && !seenSections.has(entry.target.id)) {
      seenSections.add(entry.target.id);
      track("section_view", { section_name: entry.target.id });
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll("section").forEach(function (section) {
  observer.observe(section);
});

// 4. Scroll depth: records once when the visitor has scrolled halfway down
let halfwayReached = false;
window.addEventListener("scroll", function () {
  const bottomOfView = window.scrollY + window.innerHeight;
  const pageHeight = document.documentElement.scrollHeight;
  if (!halfwayReached && bottomOfView >= pageHeight / 2) {
    halfwayReached = true;
    track("scroll_50", {});
  }
});
