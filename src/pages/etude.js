import { C } from "../coo.js";
import { answerBox, enonce, missing, resultHtml, resultMount, wireHl } from "../app/exercice.js";
import { $, draft, esc, exams, head, num, store } from "../app/outils.js";

/* ---- Page étude ---- */
function etude(id) {
  const cs = C.caseById(id);
  if (!cs || (cs.exam && !exams().some(e => e.end && e.case === id))) return null;
  let cur = cs.qs.find(q => !draft(id).res[q.id]) || cs.qs[0];
  const f = () => `<div class="head"><p class="mut">${cs.exam ? "Sujet d'examen, à l'entraînement" : `Niveau ${cs.level}, ${cs.lname.toLowerCase()}`}</p><h1 tabindex="-1">${cs.title}</h1></div><nav class="steps" aria-label="Questions" id="qtabs"></nav><div class="two">${enonce(cs, draft(id).hl)}<div id="qz"></div></div>`;
  f.mount = () => {
    wireHl(cs, () => draft(id).hl, hl => { const d = draft(id); d.hl = hl; store.set("draft-" + id, d); });
    $("#qtabs").addEventListener("click", ev => { const a = ev.target.closest("[data-qq]"); if (a) { ev.preventDefault(); cur = cs.qs.find(q => q.id === a.dataset.qq); show(true); } });
    show();
  };
  function show(focus) {
    const d = draft(id), q = cur, r = d.res[q.id], z = $("#qz"), i = cs.qs.indexOf(q);
    $("#qtabs").innerHTML = cs.qs.map((x, k) => `<a href="#etude-${id}" data-qq="${x.id}" ${x === q ? 'aria-current="step"' : ""}>${d.res[x.id] ? "✓ " : ""}${k + 1}. ${x.title}</a>`).join("");
    const head = `<section class="c w"><h2 tabindex="-1" id="qh">Question ${i + 1}. ${q.title}</h2><p class="mut sm">${num(q.pts)} points. Barème proposé par la plateforme.</p><p class="read">${q.ask}</p></section>`;
    const nx = cs.qs[i + 1];
    if (r) {
      z.innerHTML = `<div class="stack">${head}${q.type === "desc" || q.type === "text" ? `<section class="c w"><h3>Ta réponse</h3><div class="pre">${esc(C.answerText(q, d.a[q.id]))}</div></section>` : ""}${resultHtml(q, r, d.a[q.id])}<div class="row">${nx ? '<button class="btn" id="nx">Question suivante</button>' : `<a class="btn" href="#progression">Voir ma progression</a>`}<button class="btn o" id="again">Reprendre cette question</button></div><div id="think"></div></div>`;
      resultMount(q, r, d.a[q.id], rr => { revise(q, rr); show(true); });
      if (nx) $("#nx").addEventListener("click", () => { cur = nx; show(true); });
      $("#again").addEventListener("click", () => { const e = draft(id); delete e.res[q.id]; e.seen[q.id] = 1; store.set("draft-" + id, e); show(true); });
    } else {
      const h = d.hints[q.id] || 0, hs = q.hints || [];
      z.innerHTML = `<div class="stack">${head}<section class="c w" id="ans"></section>${hs.length ? `<section class="c w"><h3>Indices</h3><p class="sm mut">Avec un indice, la réussite est notée « avec aide » et ne compte pas pour la maîtrise.</p>${hs.slice(0, h).map((x, k) => `<p class="hint"><b>Indice ${k + 1}.</b> ${x}</p>`).join("")}${h < hs.length ? `<button class="btn o" id="hb">Voir l'indice ${h + 1} sur ${hs.length}</button>` : ""}</section>` : ""}<div class="row"><button class="btn" id="go">Soumettre ma réponse</button><span class="msg" role="status" id="gm"></span></div><div id="think"></div></div>`;
      answerBox($("#ans"), q, d.a[q.id], true, a => { const e = draft(id); e.a[q.id] = a; store.set("draft-" + id, e); });
      if ($("#hb")) $("#hb").addEventListener("click", () => { const y = scrollY, e = draft(id); e.hints[q.id] = h + 1; store.set("draft-" + id, e); show(); scrollTo(0, y); });
      $("#go").addEventListener("click", () => { const m = missing(q, draft(id).a[q.id]); $("#gm").textContent = m; if (!m) submit(q); });
    }
    if (focus) { $("#qh").focus({ preventScroll: true }); $("#qtabs").scrollIntoView({ block: "start" }); }
  }
  const src = q => id + ":" + q.id, aided = (d, q) => !!(cs.exam || d.hints[q.id] || d.seen[q.id]);
  function submit(q) {
    const d = draft(id), r = C.correct.run(q, d.a[q.id]), t = Date.now(); d.res[q.id] = r; store.set("draft-" + id, d);
    store.set("try-" + t, { case: id, q: q.id, at: t, pts: C.correct.total(q, r), mode: r.mode, aided: aided(d, q) });
    C.correct.evidence(src(q), q, r, aided(d, q)); show(true);
  }
  // Note revue (nom équivalent ou variante défendue) : elle remplace la dernière tentative
  function revise(q, r) {
    const d = draft(id); d.res[q.id] = r; store.set("draft-" + id, d);
    const l = store.list("try-").filter(t => t.case === id && t.q === q.id).pop();
    if (l) { const k = l.id; delete l.id; store.set(k, Object.assign(l, { pts: C.correct.total(q, r), mode: r.mode })); }
    C.prog.forget(src(q)); C.correct.evidence(src(q), q, r, aided(d, q));
  }
  return f;
}

export { etude };
