import { C } from "../coo.js";
import { printBtn } from "../app/impression.js";
import { $, $$, CH, V, conceptHref, hash, head, low, prog, quiz, table, ul } from "../app/outils.js";
import { render } from "../app/routeur.js";
import { ckMount, fiche } from "./chapitres.js";

/* ---- Révision ---- */
let revCh = -1;
V.revision = () => {
  const p = prog.all(), all = C.allQuiz().filter(q => revCh < 0 || C.chapterOf[q.concept] === revCh), rank = q => { const l = prog.level(q.concept, p), s = p.quiz[q.id]; return (s && !s.ok ? 0 : l === "weak" ? 1 : !s ? 2 : 3) * 1e14 + (s ? s.t : hash(q.id)); };
  const pick = all.slice().sort((a, b) => rank(a) - rank(b)).slice(0, 5);
  return `${head("Révision", "Cinq questions choisies pour toi, puis toutes tes fiches.")}
<nav class="steps" aria-label="Dans cette page">${[["r-fiches", "Fiches"], ["r-quel", "Quel diagramme ?"], ["r-pieges", "Pièges classiques"], ["r-veille", "Veille d'examen"]].map(x => `<a href="#revision" data-to2="${x[0]}">${x[1]}</a>`).join("")}</nav>
<section><h2>Cinq questions pour toi</h2><p class="read">D'abord tes erreurs, puis tes concepts fragiles, puis ce que tu n'as pas encore vu.</p><div class="tb" style="margin:12px 0" id="rch" role="group" aria-label="Chapitre">${[[-1, "Tout"]].concat(CH.map(d => [d.n, d.name])).map(x => `<button data-rc="${x[0]}" aria-pressed="${x[0] === revCh}">${x[1]}</button>`).join("")}</div><div class="stack">${pick.map(q => quiz(q, true)).join("")}</div><div class="row" style="margin-top:16px"><button class="btn" id="more">Cinq autres questions</button></div></section>
<section class="sec" id="r-fiches"><h2>Les fiches</h2><p class="read">Une fiche par chapitre. Ouvre-la ici, ou imprime-la en A4.</p><div class="row" style="margin:14px 0">${printBtn("tout", "Imprimer toutes les fiches")}</div><div class="stack">${CH.map(d => `<details class="concept c ${d.col}"><summary><h2>${d.name} : ${low(d.title)}</h2></summary>${fiche(d)}</details>`).join("")}</div></section>
<section class="sec" id="r-quel"><h2>Quel diagramme ?</h2><div class="c w">${table(C.chapters[0].fiche.head, C.chapters[0].fiche.notation)}</div><div class="row" style="margin-top:14px"><a class="btn" href="#masterclass">Ouvrir la carte de décision</a><a class="btn o" href="#exo-choix">M'entraîner à choisir</a></div></section>
<section class="sec" id="r-pieges"><h2>Les pièges classiques</h2><div class="c w">${table(["Diagramme", "Le piège", "Pourquoi on tombe dedans", "Le réflexe", "Revoir"], C.pieges.map(x => x.slice(0, 4).concat(`<a href="${conceptHref(x[4])}" data-goto="c-${x[4]}">${C.CONCEPTS[x[4]]}</a>`)))}</div><div class="row" style="margin-top:14px">${printBtn("pieges", "Imprimer les pièges")}</div></section>
<section class="sec" id="r-veille"><h2>Veille d'examen</h2><div class="g"><section class="c w s7"><h3>Je vérifie</h3><ul class="chkl">${C.veille.map((x, i) => `<li><label><input type="checkbox" data-ck="v${i}" ${p.checks["v" + i] && p.checks["v" + i].on ? "checked" : ""}><span>${x}</span></label></li>`).join("")}</ul></section><section class="c y s5"><h3>Pendant l'examen</h3>${ul(C.jour, "ol")}${printBtn("veille", "Imprimer cette page")}</section></div></section>`;
};
V.revision.mount = () => {
  ckMount(); $("#more").addEventListener("click", () => render(true));
  $("#rch").addEventListener("click", ev => { const b = ev.target.closest("[data-rc]"); if (b) { revCh = +b.dataset.rc; const y = scrollY; render(); scrollTo(0, y); $(`[data-rc="${revCh}"]`).focus({ preventScroll: true }); } });
  $$("[data-to2]").forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); const t = document.getElementById(a.dataset.to2); t.tabIndex = -1; t.scrollIntoView(); t.focus({ preventScroll: true }); }));
};
