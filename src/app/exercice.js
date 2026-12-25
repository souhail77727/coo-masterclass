import { C } from "../coo.js";
import { $, $$, cleanup, dg, esc, num, table, ul } from "./outils.js";

/* ---- Énoncé et surlignage ---- */
function enonce(cs, hl) {
  return `<details class="c w enc" open><summary>Énoncé</summary>${cs.text.map((t, i) => `${t[0] ? `<h4>${t[0]}</h4>` : ""}<p data-p="${i}">${marked(t[1], (hl || []).filter(h => h[0] === i))}</p>`).join("")}
<div class="hlz"><p class="sm mut">Sélectionne un passage, puis choisis une couleur.</p><div class="row"><button class="hlb mk-b" data-h="b">Besoin</button><button class="hlb mk-d" data-h="d">Donnée</button><button class="hlb mk-r" data-h="r">Règle</button><button class="btn t" data-h="">Effacer</button></div></div>${cs.src ? `<p class="sm mut">${esc(cs.src)}</p>` : ""}</details>`;
}
function marked(t, hs) {
  const col = new Array(t.length).fill(""); hs.forEach(h => { for (let i = h[1]; i < h[2]; i++) col[i] = h[3]; });
  let out = "", i = 0; while (i < t.length) { let j = i; while (j < t.length && col[j] === col[i]) j++; const s = esc(t.slice(i, j)); out += col[i] ? `<mark class="mk-${col[i]}">${s}</mark>` : s; i = j; }
  return out;
}
function wireHl(cs, get, set) {
  let last = null; const enc = $(".enc");
  const grab = () => {
    const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return; const r = s.getRangeAt(0), out = [];
    $$("[data-p]", enc).forEach(p => {
      if (!r.intersectsNode(p)) return; const off = (n, o) => { const x = document.createRange(); x.selectNodeContents(p); x.setEnd(n, o); return x.toString().length; };
      const a = p.contains(r.startContainer) ? off(r.startContainer, r.startOffset) : 0, b = p.contains(r.endContainer) ? off(r.endContainer, r.endOffset) : p.textContent.length;
      if (b > a) out.push([+p.dataset.p, a, b]);
    });
    if (out.length) last = out;
  };
  document.addEventListener("selectionchange", grab); cleanup.push(() => document.removeEventListener("selectionchange", grab));
  $$("[data-h]", enc).forEach(b => b.addEventListener("click", () => {
    let hl = get(); const c = b.dataset.h;
    if (!last) { if (!c) hl = []; else return; } else hl = hl.concat(last.map(x => x.concat(c)));
    set(hl.slice(-80)); last = null; getSelection().removeAllRanges();
    $$("[data-p]", enc).forEach(p => { const i = +p.dataset.p; p.innerHTML = marked(cs.text[i][1], hl.filter(h => h[0] === i)); });
  }));
}

/* ---- Zone de réponse ---- */
const DF = [["acteurs", "Acteurs (principal, secondaires)", 2], ["objectif", "Objectif", 2], ["pre", "Précondition", 2], ["post", "Postcondition", 2], ["nominal", "Scénario nominal, une étape numérotée par ligne", 9], ["alt", "Scénarios alternatifs (exemple : 4.a, 4.a.1)", 7]];
function answerBox(host, q, a, live, save) {
  if (C.isDg(q.type)) { dg.editor(host, q.type, a, { live, w: q.w, onChange: save }); return; }
  if (q.type === "tri") {
    a = a || {}; host.innerHTML = `<div class="triq">${q.items.map((it, i) => `<fieldset><legend>${esc(it[0])}</legend><div class="seg">${q.cats.map((c, j) => `<label><input type="radio" name="t${i}" value="${j}" ${a[i] === j ? "checked" : ""}><span>${c}</span></label>`).join("")}</div></fieldset>`).join("")}</div>`;
    host.addEventListener("change", ev => { a[ev.target.name.slice(1)] = +ev.target.value; save(a); }); return;
  }
  a = a || {};
  host.innerHTML = q.type === "desc" ? DF.map(f => `<div class="f" style="margin-top:14px"><label for="d-${f[0]}">${f[1]}</label><textarea id="d-${f[0]}" data-f="${f[0]}" rows="${f[2]}" style="min-height:${f[2] > 3 ? 180 : 70}px">${esc(a[f[0]] || "")}</textarea></div>`).join("") : `<div class="f"><label for="d-txt">Ta réponse</label><textarea id="d-txt" data-f="txt" rows="8">${esc(a.txt || "")}</textarea></div>`;
  host.addEventListener("input", ev => { a[ev.target.dataset.f] = ev.target.value; save(a); });
}
function missing(q, a) {
  if (!a) return "Commence par répondre. La correction s'ouvrira ensuite.";
  if (q.type === "tri") return Object.keys(a).length < q.items.length ? `Il reste ${q.items.length - Object.keys(a).length} éléments à classer.` : "";
  if (q.type === "dcu") return a.nodes.length < 3 || !a.edges.length ? "Ton diagramme est trop court. Place au moins un acteur, deux cas et une relation." : "";
  if (q.type === "dss" || q.type === "dso") return !a.parts || a.parts.length < 2 || dg.size(a) < 2 ? "Ton diagramme est trop court. Place au moins deux participants et deux messages." : "";
  if (C.isDg(q.type)) return a.nodes.length < (q.type === "act" ? 4 : 2) || !a.edges.length ? "Ton diagramme est trop court. Place les éléments principaux et relie-les." : "";
  if (q.type === "desc") return (a.nominal || "").split("\n").filter(x => x.trim()).length < 3 ? "Écris au moins trois étapes de scénario nominal." : "";
  return (a.txt || "").trim().length < 40 ? "Développe un peu : la phrase de l'énoncé, la règle, puis ta conclusion." : "";
}

/* ---- Résultat ---- */
const steps = (max, cur) => Array.from(new Set([0, .25, .5, .75, 1].map(k => Math.round(max * k * 4) / 4).concat(cur, max))).sort((x, y) => x - y);
function resultHtml(q, r, a) {
  const pts = C.correct.total(q, r), src = r.mode === "revu" ? "Note revue par toi" : q.type === "text" || q.type === "desc" ? "Note proposée, à vérifier" : "Correction automatique", dgm = C.isDg(q.type);
  const limit = r.tri ? "" : dgm ? "La correction reconnaît les noms et les relations, puis vérifie les règles du cours. Elle ne lit pas ton raisonnement." : "La correction cherche les idées attendues et vérifie la structure. Elle ne comprend pas le sens de tes phrases : compare toujours avec la réponse attendue.";
  const crits = r.tri || !q.crit ? "" : `<section class="c w"><h3>Barème</h3><p class="limit">${limit}</p><div class="tw"><table style="min-width:0"><tr><th>Critère</th><th>Points</th></tr>${q.crit.map(c => `<tr><td><b>${c.label}</b>${r.crit[c.id].note ? `<br>${esc(r.crit[c.id].note)}` : ""}</td><td>${num(r.crit[c.id].pts)} / ${num(c.pts)}${r.adj && r.adj.auto[c.id] !== r.crit[c.id].pts ? `<br><span class="sm mut">avant : ${num(r.adj.auto[c.id])}</span>` : ""}</td></tr>`).join("")}</table></div>${r.adj ? `<p class="read"><b>Ta justification :</b> ${esc(r.adj.why)}</p>` : ""}${r.synth ? "" : `<details class="alt"><summary>Défendre une variante et revoir la note</summary><p class="read">À l'examen, un choix différent peut être accepté s'il est justifié. Cite la phrase de l'énoncé, la règle du cours, puis conclus. Sois honnête : cette note guide tes révisions.</p>${q.crit.map(c => `<div class="f"><label for="adj-${c.id}">${c.label}</label><select id="adj-${c.id}" data-adj="${c.id}">${steps(c.pts, r.crit[c.id].pts).map(v => `<option value="${v}" ${v === r.crit[c.id].pts ? "selected" : ""}>${num(v)} / ${num(c.pts)}</option>`).join("")}</select></div>`).join("")}<div class="f"><label for="adj-why">Ta justification</label><textarea id="adj-why" rows="4">${esc(r.adj ? r.adj.why : "")}</textarea></div><div class="row"><button class="btn" data-adjok>Enregistrer la note revue</button><span class="msg" role="status"></span></div></details>`}</section>`;
  const eq = dgm && a && r.want && r.want.length ? r.want.map((w, i) => [w, i, C.correct.candidates(q, a, w.k)]).filter(x => x[2].length) : [];
  const equiv = `${r.alias && r.alias.length ? `<section class="c w"><h3>Noms équivalents</h3><ul class="list">${r.alias.map(x => `<li>« ${esc(x[2])} » compte pour « ${esc(x[1])} ».</li>`).join("")}</ul></section>` : ""}${eq.length ? `<section class="c w"><h3>As-tu utilisé un autre nom ?</h3><p class="read">Un autre nom est accepté s'il désigne la même chose. Indique la correspondance, et la correction recommence avec tes relations.</p>${eq.map(([w, i, l]) => `<div class="f"><label for="eq-${i}">« ${esc(w.n)} » chez toi :</label><select id="eq-${i}" data-eq="${i}"><option value="">Il manque vraiment</option>${l.map(n => `<option value="${n.id}">${esc(n.name)}</option>`).join("")}</select></div>`).join("")}<div class="row"><button class="btn" data-eqok>Corriger avec ces noms</button><span class="msg" role="status"></span></div></section>` : ""}`;
  const bad = r.errs.filter(e => !e.dep), dep = r.errs.length - bad.length;
  return `<div class="res"><section class="c ${pts == null ? "s" : pts / q.pts >= .75 ? "b" : "s"}"><span class="pill">${src}</span>${pts == null ? "<h2>À toi de comparer</h2>" : `<p class="big">${num(pts)} / ${num(q.pts)}</p>`}${r.synth ? `<p class="read">${esc(r.synth)}</p>` : ""}</section>
${C.isDg(q.type) && a ? `<section class="c w"><h3>Ton diagramme</h3><div class="cv" id="mine"></div><p class="sm mut">Dans les erreurs, « Montrer sur le dessin » colore l'élément en rouge.</p></section>` : ""}
${r.just.length ? `<section class="c w"><h3>Ce qui est juste</h3><ul class="list">${r.just.map(x => `<li><b class="ok">✓</b> ${esc(x)}</li>`).join("")}</ul></section>` : ""}
${bad.length ? `<section><h3>Ce qui ne va pas</h3><div class="stack" style="margin-top:12px">${bad.map((e, i) => `<div class="errc"><span class="pill k">${C.CATS[e.cat][0]}</span><p><b class="ko">✕</b> <b>${esc(e.what)}</b></p><dl style="margin:0">${e.why ? `<dt>Pourquoi</dt><dd>${esc(e.why)}</dd>` : ""}${e.how && e.how !== e.why ? `<dt>Le bon raisonnement</dt><dd>${esc(e.how)}</dd>` : ""}${e.avoid ? `<dt>Pour l'éviter</dt><dd>${esc(e.avoid)}</dd>` : ""}</dl>${e.ids && e.ids.length && C.isDg(q.type) ? `<button class="btn o" data-show="${r.errs.indexOf(e)}">Montrer sur le dessin</button>` : ""}</div>`).join("")}${dep ? `<p class="sm mut">${dep} relation${dep > 1 ? "s" : ""} en plus dépend${dep > 1 ? "ent" : ""} des éléments manquants.</p>` : ""}</div></section>` : ""}
${r.diffs && r.diffs.length ? `<section class="c w"><h3>À comparer avec la solution</h3><p class="sm mut">La correction n'a pas enlevé de points ici. Vérifie avec l'énoncé si ton choix se défend.</p><ul class="list">${r.diffs.map(d => `<li><b>Chez toi :</b> ${esc(d.mine)}<br><b>Dans la solution :</b> ${esc(d.ref)}</li>`).join("")}</ul></section>` : ""}
${equiv}
${crits}
${q.type === "tri" ? "" : `<section class="c w"><h3>Réponse attendue à l'examen</h3><p class="read">C'est une solution possible, pas la seule.</p>${q.ref ? '<div id="refp"></div>' : `<div class="pre">${esc(q.refText)}</div>`}<h4>Variantes</h4><ul class="list">${q.variants.map(v => `<li>${v}</li>`).join("")}</ul></section>`}
<section class="c y"><h3>Pour la prochaine fois</h3><p>${q.avoid}</p></section></div>`;
}
function resultMount(q, r, a, onChange) {
  const mine = $("#mine"); if (mine) mine.innerHTML = dg.draw(a, { bad: new Set(r.errs.flatMap(e => e.ids || [])) });
  $$("[data-show]").forEach(b => b.addEventListener("click", () => { mine.innerHTML = dg.draw(a, { bad: new Set(r.errs[+b.dataset.show].ids) }); mine.scrollIntoView({ block: "center" }); }));
  if ($("#refp")) dg.player($("#refp"), q.ref, q.steps);
  const adj = $("[data-adjok]"), eqb = $("[data-eqok]");
  if (adj) adj.addEventListener("click", () => {
    const why = $("#adj-why").value.trim(), pts = Object.fromEntries($$("[data-adj]").map(x => [x.dataset.adj, +x.value])), msg = adj.parentNode.querySelector(".msg");
    if (q.crit.every(c => pts[c.id] === r.crit[c.id].pts)) { msg.textContent = "Change d'abord les points d'un critère."; return; }
    if (why.length < 40) { msg.textContent = "Justifie en une ou deux phrases : l'énoncé, la règle, ta conclusion."; $("#adj-why").focus(); return; }
    onChange(C.correct.adjust(q, r, pts, why));
  });
  if (eqb) eqb.addEventListener("click", () => {
    const l = $$("[data-eq]").filter(x => x.value).map(x => [x.value, r.want[+x.dataset.eq].n, x.selectedOptions[0].textContent]), msg = eqb.parentNode.querySelector(".msg");
    if (!l.length) { msg.textContent = "Choisis au moins une correspondance."; return; }
    if (new Set(l.map(x => x[0])).size < l.length) { msg.textContent = "Un même élément ne peut pas compter deux fois."; return; }
    onChange(C.correct.run(q, a, (r.alias || []).concat(l)));
  });
}

export { answerBox, enonce, missing, resultHtml, resultMount, wireHl };
