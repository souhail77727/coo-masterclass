import { C } from "../coo.js";
import { $, $$, V, dg, esc, hash, head, low, num, pl, prog, quiz, store, ul } from "../app/outils.js";

/* ---- UML Masterclass ---- */
const EXOS = [["exo-choix", "Choisis et justifie", "Douze situations. Le bon diagramme mal justifié ne vaut que la moitié.", () => C.sit], ["exo-phrases", "Traduis la phrase", "De l'énoncé vers le bon élément du diagramme de cas d'utilisation.", () => C.phrases], ["exo-intrus", "Trouve l'intrus", "Un élément n'a rien à faire dans le diagramme. Lequel ?", () => C.intrus], ["exo-erreurs", "Trouve l'erreur", "Des diagrammes presque justes, dans les quatre chapitres.", () => C.bugs.concat(C.bugs2)], ["exo-vues", "Un besoin, trois vues", "La même phrase dans trois diagrammes.", () => C.trois.flatMap(t => t.qs)]];
const exoScore = (l, p) => { const s = l.filter(q => p.quiz[q.id]); return s.length ? `${s.filter(q => p.quiz[q.id].ok).length} justes sur ${l.length}` : `${l.length} questions`; };
const back = '<nav class="steps" aria-label="Retour"><a href="#masterclass">← UML Masterclass</a></nav>';
V.masterclass = () => { const p = prog.all(); return `${head("UML Masterclass", "Quel diagramme, quand, et pourquoi. C'est la compétence qui débloque toutes les autres.")}
<section><h2>Quel diagramme choisir ?</h2><div class="c s" id="arbre" style="margin-top:14px"></div></section>
<section class="sec"><h2>Les sept diagrammes</h2><div class="g">${C.pages.map(x => `<a class="c ${x.col} s3 col" href="#uml-${x.id}"><div><span class="pill">Chapitre ${x.n}</span></div><h3>${C.DIAG[x.id]}</h3><p class="end">${x.r[0].replace(/<[^>]+>/g, "").split(". ")[0].replace(/\.$/, "")}.</p></a>`).join("")}<a class="c w s3 col" href="#atelier"><div><span class="pill">Atelier</span></div><h3>Dessine librement</h3><p class="end">Tous les types de diagrammes, avec contrôle de la notation en direct.</p></a></div></section>
<section class="sec"><h2>Les duels</h2><div class="g">${C.duels.map(x => `<a class="c w s6" href="#duel-${x.id}"><h3>${x.t}</h3><p>${x.r}</p></a>`).join("")}</div></section>
<section class="sec"><h2>S'entraîner à choisir</h2><div class="g">${EXOS.map((e, i) => `<a class="c ${"bypls"[i]} ${i < 2 ? "s6" : "s4"} col" href="#${e[0]}"><h3>${e[1]}</h3><p>${e[2]}</p><p class="end"><b>${exoScore(e[3](), p)}</b></p></a>`).join("")}</div></section>`; };
V.masterclass.mount = () => {
  const host = $("#arbre"); let path = ["start"];
  const show = f => {
    const k = path[path.length - 1], leaf = k[0] === "=", x = leaf ? C.pages.find(y => y.id === k.slice(1)) : C.arbre[k];
    host.innerHTML = leaf ? `<div class="stack"><p>Ta réponse mène au diagramme</p><h2 tabindex="-1">${C.DIAG[x.id]}</h2><p class="read">${x.r[0]}</p><div class="row"><a class="btn" href="#uml-${x.id}">Tout savoir sur ce diagramme</a><button class="btn o" data-b="0">Recommencer</button></div></div>` : `<div class="stack"><p class="sm mut">Question ${path.length}</p><h3 tabindex="-1">${x[0]}</h3><div class="opts">${x[1].map((o, i) => `<button class="opt" data-c="${i}">${o[0]}</button>`).join("")}</div>${path.length > 1 ? '<button class="btn t" data-b="1">Revenir à la question précédente</button>' : ""}</div>`;
    if (f) $("[tabindex]", host).focus({ preventScroll: true });
  };
  host.addEventListener("click", ev => { const c = ev.target.closest("[data-c]"), b = ev.target.closest("[data-b]"); if (c) path.push(C.arbre[path[path.length - 1]][1][+c.dataset.c][1]); else if (b) { if (b.dataset.b === "1") path.pop(); else path = ["start"]; } else return; show(true); });
  show();
};
C.pages.forEach((x, i) => {
  const d = C.chapters[x.n], nx = C.pages[i + 1];
  V["uml-" + x.id] = () => `${back}${head("Diagramme " + { cas: "de cas d'utilisation", dss: "de séquence système", act: "d'activités", cls: "de classes", obj: "d'objets", pkg: "de package", dso: "de séquence objet" }[x.id], x.r[0])}
<figure><div class="cv">${dg.draw(x.m)}</div><figcaption class="sm mut">${x.legend}</figcaption></figure>
<div class="g" style="margin-top:20px"><section class="c ${x.col} s6"><h2>Quand l'utiliser ?</h2><p>${x.r[1]}</p></section><section class="c w s6"><h2>Pourquoi ?</h2><p>${x.r[2]}</p></section><section class="c w s6"><h2>Que contient-il ?</h2><p>${x.r[3]}</p></section><section class="c s s6"><h2>En quoi est-il différent ?</h2><p>${x.r[4]}</p></section><section class="c w s7"><h2>Questions d'examen possibles</h2>${ul(x.exam)}</section><section class="c w s5"><h2>Trois réflexes</h2>${ul(x.tips)}</section></div>
<div class="sec row"><a class="btn" href="#${d.id}-concepts">Apprendre ses concepts</a><a class="btn o" href="#atelier" data-kind="${x.id === "cas" ? "dcu" : x.id}">En dessiner un</a>${nx ? `<a class="btn t" href="#uml-${nx.id}">Suivant : ${low(C.DIAG[nx.id])}</a>` : ""}</div>`;
});
C.duels.forEach(x => { V["duel-" + x.id] = () => `${back}${head(x.t, x.p)}<div class="g">${x.ms.map(m => `<section class="c w ${x.ms.length > 1 ? "s6" : "s12"}"><h3>${m[0]}</h3><div class="cv">${dg.draw(m[1])}</div></section>`).join("")}</div><section class="sec"><h2>Point par point</h2>${x.h}</section><section class="sec c y"><h2>La question qui tranche</h2><p class="read">${x.r}</p></section><div class="sec row"><a class="btn" href="#exo-choix">M'entraîner à choisir</a></div>`; });
["exo-phrases", "exo-intrus", "exo-erreurs"].forEach(id => { const e = EXOS.find(x => x[0] === id); V[id] = () => `${back}${head(e[1], e[2] + " Décide, justifie dans ta tête, puis clique.")}<div class="stack">${e[3]().map(q => quiz(q)).join("")}</div>`; });
const sitIn = (s, r) => {
  const D = Object.keys(C.DIAG), ri = s.rs.map((x, i) => [hash(s.id + "·" + i * 7 + s.id), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  if (!r) return `<p class="q">${esc(s.q)}</p><fieldset class="fs"><legend>1. Quel diagramme ?</legend><div class="seg">${D.map(k => `<label><input type="radio" name="d-${s.id}" value="${k}"><span>${C.DIAG[k]}</span></label>`).join("")}</div></fieldset><fieldset class="fs"><legend>2. Pourquoi ?</legend><div class="opts">${ri.map(i => `<label class="opt rad"><input type="radio" name="r-${s.id}" value="${i}"><span>${esc(s.rs[i].t)}</span></label>`).join("")}</div></fieldset><div class="row"><button class="btn" data-sv>Valider</button><span class="msg" role="status"></span></div>`;
  const c = r.choice, dk = c[0] === s.d, rk = !!s.rs[c[1]].ok, pt = dk ? (rk ? 1 : .5) : 0;
  return `<p class="q">${esc(s.q)}</p><p><b class="${dk ? "ok" : "ko"}">${dk ? "✓" : "✕"} ${C.DIAG[c[0]]}.</b> ${dk ? "C'est le bon diagramme." : `Le bon diagramme est : <b>${low(C.DIAG[s.d])}</b>.`}</p><p><b class="${rk ? "ok" : "ko"}">${rk ? "✓" : "✕"} « ${esc(s.rs[c[1]].t)} »</b> ${esc(s.rs[c[1]].w)}</p>${rk ? "" : `<p class="limit"><b>La bonne raison :</b> ${esc(s.rs.find(x => x.ok).t)} ${esc(s.rs.find(x => x.ok).w)}</p>`}<div class="row" role="status"><b>${num(pt)} point sur 1</b><button class="btn t" data-sr>Refaire</button></div>`;
};
V["exo-choix"] = () => { const p = prog.all(); return `${back}${head("Choisis et justifie", "À l'examen, on te demande souvent pourquoi. Ici, le bon diagramme avec une mauvaise raison ne vaut qu'un demi-point.")}<div class="c s" id="sits" role="status"></div><div class="stack" style="margin-top:18px">${C.sit.map(s => `<div class="quiz" data-s="${s.id}">${sitIn(s, p.quiz[s.id])}</div>`).join("")}</div>`; };
V["exo-choix"].mount = () => {
  const sum = () => { const p = prog.all(), l = C.sit.filter(s => p.quiz[s.id]), v = l.reduce((t, s) => { const c = p.quiz[s.id].choice; return t + (c[0] === s.d ? (s.rs[c[1]].ok ? 1 : .5) : 0); }, 0); $("#sits").textContent = l.length ? `${num(v)} sur ${l.length} pour l'instant. ${C.sit.length - l.length ? "Il reste " + pl(C.sit.length - l.length, "situation") + "." : "Exercice terminé."}` : "Aucune réponse pour l'instant."; };
  $$("[data-s]").forEach(b => b.addEventListener("click", ev => {
    const s = C.sit.find(x => x.id === b.dataset.s);
    if (ev.target.closest("[data-sr]")) { b.innerHTML = sitIn(s); $("input", b).focus({ preventScroll: true }); return; }
    if (!ev.target.closest("[data-sv]")) return;
    const d = $(`[name="d-${s.id}"]:checked`, b), r = $(`[name="r-${s.id}"]:checked`, b);
    if (!d || !r) { $(".msg", b).textContent = d ? "Choisis aussi une raison." : "Choisis d'abord un diagramme."; return; }
    const dk = d.value === s.d, ok = dk && !!s.rs[+r.value].ok; prog.quiz(Object.assign({}, s, { cat: dk ? "justification" : "diagramme" }), [d.value, +r.value], ok);
    b.innerHTML = sitIn(s, { choice: [d.value, +r.value] }); $("[data-sr]", b).focus({ preventScroll: true }); sum();
  })); sum();
};
V["exo-vues"] = () => `${back}${head("Un besoin, trois vues", "Une phrase de l'énoncé change de forme selon le diagramme. Réponds aux trois questions pour voir les trois dessins.")}<div class="stack">${C.trois.map(t => `<section class="c w" data-tv="${t.id}"><h2>${t.t}</h2><p class="limit read">${t.need}</p>${t.qs.map(q => quiz(q)).join("")}<div class="tvs"></div></section>`).join("")}</div>`;
V["exo-vues"].mount = () => $$("[data-tv]").forEach(h => {
  const t = C.trois.find(x => x.id === h.dataset.tv), up = () => { const p = prog.all(), b = $(".tvs", h), ok = t.qs.every(q => p.quiz[q.id]); if (ok && !b.innerHTML) b.innerHTML = `<details><summary class="sum"><b>Voir les trois dessins</b></summary><div class="g">${t.ms.map(m => `<div class="s6"><h3 style="margin:10px 0">${m[0]}</h3><div class="cv">${dg.draw(m[1])}</div></div>`).join("")}</div></details>`; };
  h.addEventListener("answered", up); up();
});
let kindNext = null;
document.addEventListener("click", ev => { const a = ev.target.closest("[data-kind]"); if (a) kindNext = a.dataset.kind; });
V.atelier = () => `${back}${head("Atelier libre", "Choisis un diagramme et dessine ce que tu veux. La notation est contrôlée en direct. Il y a un dessin sauvegardé par type.")}<div class="tb" id="kinds" role="group" aria-label="Type de diagramme">${Object.keys(C.dgLabel).map(k => `<button data-k="${k}">${C.dgLabel[k]}</button>`).join("")}</div><div class="c w" id="free" style="margin-top:14px"></div>`;
V.atelier.mount = () => {
  const get = () => Object.assign({ o: {} }, store.get("free") || {}); let k = kindNext || get().k || "dcu"; kindNext = null;
  const show = () => { $$("[data-k]").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k)); const old = $("#free"), h = old.cloneNode(false), f = get(), kk = k; old.replaceWith(h); dg.editor(h, k, k === "dcu" ? f.m : f.o[k], { live: true, onChange: m => { const x = get(); delete x._t; x.k = kk; if (kk === "dcu") x.m = m; else x.o[kk] = m; store.set("free", x); } }); };
  $("#kinds").addEventListener("click", ev => { const b = ev.target.closest("[data-k]"); if (b) { k = b.dataset.k; show(); } }); show();
};
