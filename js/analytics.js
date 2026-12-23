function track(eventName, details = {}) {
  if (typeof gtag === "function") {
    gtag("event", eventName, details);
  }
}


/* Jumia link (now in the footer) */
document.querySelectorAll('a[rel~="sponsored"]').forEach(function (link) {
  link.addEventListener("click", function () {
    track("store_click", {
      store_name: link.dataset.store || link.textContent.trim(),
      page_section: "footer"
    });
  });
});


/* WhatsApp support link and hero buttons */
document.querySelectorAll("a[data-track]").forEach(function (link) {
  link.addEventListener("click", function () {
    track(link.dataset.track, {});
  });
});


/* "Continue reading" opened or closed */
document.querySelectorAll("details.more").forEach(function (box) {
  box.addEventListener("toggle", function () {
    if (box.open) {
      const chapter = box.closest(".chapter");
      track("read_more", { chapter: chapter ? chapter.id : "unknown" });
    }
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


/* Which parts of the page were actually seen (sections, the article, its chapters and the footer) */
const seenSections = new Set();
const observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting && !seenSections.has(entry.target.id)) {
      seenSections.add(entry.target.id);
      track("section_view", { section_name: entry.target.id });
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll("section[id], article[id], .chapter[id], footer[id]").forEach(function (part) {
  observer.observe(part);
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
