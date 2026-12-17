function track(eventName, details = {}) {
  if (typeof gtag === "function") {
    gtag("event", eventName, details);
  }
}


document.querySelectorAll(".card a").forEach(function (link) {
  link.addEventListener("click", function () {
    track("store_click", {
      store_name: link.textContent.trim(),
      page_section: "gifts"
    });
  });
});


const trackedQuizForm = document.getElementById("quiz-form");
trackedQuizForm.addEventListener("quizcomplete", function (event) {
  track("quiz_complete", {
    who: event.detail.who,
    budget: event.detail.budget,
    style: event.detail.style
  });
});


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


let halfwayReached = false;
window.addEventListener("scroll", function () {
  const bottomOfView = window.scrollY + window.innerHeight;
  const pageHeight = document.documentElement.scrollHeight;
  if (!halfwayReached && bottomOfView >= pageHeight / 2) {
    halfwayReached = true;
    track("scroll_50", {});
  }
});
