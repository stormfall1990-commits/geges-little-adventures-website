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
    button.setAttribute("aria-label", "Bild vergrößern: " + img.alt);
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
