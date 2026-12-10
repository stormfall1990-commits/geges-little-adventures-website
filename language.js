"use strict";
// Both languages share the same anchor IDs. Use local index.html paths for file previews.
(() => {
  const link = document.querySelector("[data-language-link]");
  if (!link) return;
  const base = link.getAttribute("href");
  const destination = location.protocol === "file:" ? base + "index.html" : base;
  const sections = Array.from(document.querySelectorAll("main > section[id]"));
  const header = document.querySelector("header");
  const updateLink = () => {
    const marker = (header?.getBoundingClientRect().bottom || 0) + 32;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) current = section;
    }
    // The final section can be shorter than a viewport.
    if (sections.length && window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2) current = sections[sections.length - 1];
    link.setAttribute("href", destination + (current && current.id !== "start" ? "#" + current.id : ""));
  };
  updateLink();
  window.addEventListener("scroll", updateLink, { passive: true });
  window.addEventListener("resize", updateLink);
  window.addEventListener("hashchange", updateLink);
  link.addEventListener("focus", updateLink);
  link.addEventListener("click", updateLink);
})();
