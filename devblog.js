"use strict";
const dialog = document.querySelector("#bild-dialog");
const gross = document.querySelector("#bild-gross");
const caption = document.querySelector("#bild-beschriftung");
const prev = document.querySelector("#bild-zurueck");
const next = document.querySelector("#bild-weiter");
let gallery = [], index = 0, trigger = null;
function showImage() {
  const img = gallery[index];
  gross.src = img.currentSrc || img.src;
  gross.alt = img.alt;
  const figcaption = img.closest("figure")?.querySelector("figcaption");
  const description = figcaption?.querySelector("h4")
    ? [figcaption.querySelector("h4").textContent.trim(), figcaption.querySelector("p")?.textContent.trim()].filter(Boolean).join(" – ")
    : figcaption?.textContent.trim();
  caption.textContent = `${index+1} / ${gallery.length} – ${description || img.alt}`;
  prev.disabled = next.disabled = gallery.length < 2;
}
function move(step) { index = (index + step + gallery.length) % gallery.length; showImage(); }
if (dialog && typeof dialog.showModal === "function") {
  document.querySelectorAll(".devblog-beitrag figure img, .galerie-gruppe figure img").forEach(img => {
    const button = document.createElement("button");
    button.type = "button"; button.className = "bild-zoom";
    button.setAttribute("aria-label", (document.documentElement.lang.startsWith("en") ? "Enlarge image: " : "Bild vergrößern: ") + img.alt);
    img.before(button); button.append(img);
    button.addEventListener("click", () => {
      gallery = Array.from(img.closest(".devblog-beitrag, .galerie-gruppe").querySelectorAll("figure img"));
      index = gallery.indexOf(img); trigger = button; showImage(); dialog.showModal();
    });
  });
  prev.addEventListener("click", () => move(-1)); next.addEventListener("click", () => move(1));
  dialog.querySelector(".bild-schliessen").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); move(e.key === "ArrowLeft" ? -1 : 1); } });
  dialog.addEventListener("close", () => { gross.removeAttribute("src"); trigger?.focus(); });
}
function openTarget() { const target = document.getElementById(location.hash.slice(1)); if (target?.matches("details")) { target.open = true; target.scrollIntoView(); } }
window.addEventListener("hashchange", openTarget); openTarget();
document.querySelectorAll(".devblog-beitrag").forEach(post => post.addEventListener("toggle", () => { if (!post.open) post.querySelectorAll("video").forEach(video => video.pause()); }));

// Keep the currently opened post when changing language.
(() => {
  const link = document.querySelector("[data-blog-language-link]");
  if (!link) return;
  const base = link.getAttribute("href");
  const posts = [...document.querySelectorAll("details.devblog-beitrag")];
  let active = posts.find(post => post.open && "#" + post.id === location.hash) || null;
  const update = () => {
    const opened = posts.filter(post => post.open);
    const marker = (document.querySelector("header")?.getBoundingClientRect().bottom || 0) + 32;
    const visible = opened.find(post => {
      const rect = post.getBoundingClientRect();
      return rect.top <= marker && rect.bottom > marker;
    });
    const current = visible || (active?.open ? active : opened.find(post => {
      const rect = post.getBoundingClientRect();
      return rect.bottom > marker && rect.top < window.innerHeight;
    })) || opened[0];
    link.setAttribute("href", base + (current ? "#" + current.id : ""));
  };
  posts.forEach(post => post.addEventListener("toggle", () => {
    if (post.open) active = post;
    else if (active === post) active = null;
    update();
  }));
  window.addEventListener("hashchange", () => { active = posts.find(post => "#" + post.id === location.hash && post.open) || null; update(); });
  window.addEventListener("scroll", update, {passive: true});
  window.addEventListener("resize", update);
  link.addEventListener("focus", update);
  link.addEventListener("click", update);
  update();
})();
