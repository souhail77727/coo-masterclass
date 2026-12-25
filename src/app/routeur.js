import { C } from "../coo.js";
import { $, $$, V, cleanup, main, store } from "./outils.js";
import "../pages/accueil.js";
import "../pages/chapitres.js";
import "../pages/masterclass.js";
import "../pages/revision.js";
import "../pages/progression.js";
import { etude } from "../pages/etude.js";
import { copie, tick } from "../pages/examen.js";

/* ---- Routeur ---- */
const NAVOF = h => /^(ch|m0-|module-)/.test(h) || h === "cours" ? "cours" : /^(uml-|duel-|exo-|atelier|masterclass)/.test(h) ? "masterclass" : h.startsWith("etude") || h.startsWith("examen") ? "etudes" : h;
function render(top) {
  const h = (location.hash || "#accueil").slice(1); if (h === "contenu") return;
  cleanup.splice(0).forEach(f => f());
  paint(h, top);
}
function paint(h, top) {
  let f = Object.prototype.hasOwnProperty.call(V, h) ? V[h] : h.startsWith("etude-") ? etude(h.slice(6)) : h.startsWith("examen-") ? copie(h.slice(7)) : null;
  if (!f) { h = "accueil"; f = V.accueil; }
  main.innerHTML = f().split(/(<textarea[\s\S]*?<\/textarea>|<pre[\s\S]*?<\/pre>)/).map((x, i) => i % 2 ? x : C.nb(x)).join(""); if (f.mount) f.mount();
  $$("#nav a").forEach(a => { if (a.dataset.n === NAVOF(h)) { a.setAttribute("aria-current", "page"); a.parentNode.scrollLeft = a.offsetLeft - 60; } else a.removeAttribute("aria-current"); });
  const cs = $(".steps [aria-current]"); if (cs) cs.parentNode.scrollLeft = cs.offsetLeft - 60;
  if (top) { scrollTo(0, 0); const t = $("h1", main); if (t) t.focus({ preventScroll: true }); }
  if (goto) { const d = document.getElementById(goto); goto = null; if (d) { d.open = true; d.scrollIntoView(); $("summary", d).focus({ preventScroll: true }); } }
}
let goto = null;
document.addEventListener("click", ev => { const a = ev.target.closest("[data-goto]"); if (a) goto = a.dataset.goto; });
$("#skip").addEventListener("click", ev => { ev.preventDefault(); main.focus(); });
addEventListener("hashchange", () => render(true));
const sv = $("#save"), ST = { saved: "✓ Enregistré dans ce navigateur", full: "Stockage du navigateur plein : exporte une copie dans Progression", off: "Le navigateur bloque la sauvegarde : tes réponses seront perdues à la fermeture" };
function start() {
  const paintSave = s => { sv.textContent = ST[s]; sv.classList.toggle("ko", s !== "saved"); };
  store.load(); store.onStatus(paintSave); paintSave(store.status);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // demande au navigateur de ne pas nettoyer tout seul
  render(); setInterval(tick, 1000); tick();
}

export { render, start };
