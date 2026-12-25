import { C } from "../coo.js";
import { answerBox, enonce, missing, resultHtml, resultMount, wireHl } from "../app/exercice.js";
import { $, $$, V, caseScore, day, dg, esc, exams, num, running, store, ul } from "../app/outils.js";
import { render } from "../app/routeur.js";

/* ---- Examen ---- */
const left = e => Math.max(0, e.start + e.dur - Date.now());
const clock = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`; };
const strip = e => { const x = Object.assign({}, e); delete x.id; return x; };
function closeExam(e, auto) { const x = strip(store.get(e.id)); x.end = Math.min(Date.now(), e.start + e.dur); x.auto = !!auto; store.set(e.id, x); location.hash = "examen-" + e.id.slice(5); if (location.hash === "#examen-" + e.id.slice(5)) render(); $("#exambar").hidden = true; }
function tick() {
  const e = running(), bar = $("#exambar");
  document.body.classList.toggle("exam-on", !!e);
  if (!e) { bar.hidden = true; return; }
  if (!left(e)) { closeExam(e, true); return; }
  if (bar.dataset.e !== e.id || bar.hidden) { bar.hidden = false; bar.dataset.e = e.id; bar.innerHTML = `<span>Examen ${esc(C.caseById(e.case).title)}</span><b></b><a href="#examen">Retour au sujet</a><span class="wm" role="status"></span>`; }
  $("b", bar).textContent = "Reste " + clock(left(e));
  const m = left(e) / 6e4, w = m <= 5 ? "Moins de 5 minutes." : m <= 10 ? "Moins de 10 minutes." : ""; if ($(".wm", bar).textContent !== w) $(".wm", bar).textContent = w;
}
V.examen = () => {
  const e = running();
  if (!e) return `<div class="head"><h1 tabindex="-1">Mode examen</h1><p>Plusieurs questions sur le même cas. Aucun indice, aucun contrôle de notation et aucune correction avant la remise. Le chronomètre continue si tu fermes la page. À la fin du temps, ta copie est remise automatiquement.</p></div><div class="g">${C.exams.map((c, i) => `<section class="c ${"yblpb"[i % 5]} s6"><span class="pill">${c.min} minutes, ${c.qs.length} questions, 20 points</span> <span class="pill">${c.chs.length > 1 ? "Chapitres 1 à " + c.chs[c.chs.length - 1] : "Chapitre " + c.chs[0]}</span><h2>${c.title}</h2><p>${c.src}</p><p>${c.qs.map((q, k) => `${k + 1}. ${q.title} (${num(q.pts)} pts)`).join("<br>")}</p><button class="btn" data-start="${c.id}">Commencer maintenant</button></section>`).join("")}</div>${exams().length ? `<section class="sec"><h2>Tes copies</h2><ul class="list">${exams().reverse().map(x => `<li><a href="#examen-${x.id.slice(5)}">${C.caseById(x.case).title}, ${day(x.end)}</a></li>`).join("")}</ul></section>` : ""}`;
  const cs = C.caseById(e.case);
  return `<div class="head"><p class="mut">Examen en cours</p><h1 tabindex="-1">${cs.title}</h1></div><nav class="steps" id="qtabs" aria-label="Questions"></nav><div class="two">${enonce(cs, e.hl)}<div id="qz"></div></div>`;
};
V.examen.mount = () => {
  const e0 = running();
  if (!e0) { $$("[data-start]").forEach(b => b.addEventListener("click", () => { const c = C.caseById(b.dataset.start), t = Date.now(); store.set("exam-" + t, { case: c.id, start: t, dur: c.min * 6e4, a: {}, hl: [], res: {} }); tick(); render(true); })); return; }
  const cs = C.caseById(e0.case), id = e0.id; let cur = cs.qs[0];
  const upd = f => { const x = store.get(id); if (!x || x.end) return; f(x); store.set(id, x); };
  wireHl(cs, () => (store.get(id) || {}).hl || [], hl => upd(x => (x.hl = hl)));
  const show = focus => {
    const e = store.get(id), q = cur, i = cs.qs.indexOf(q), nx = cs.qs[i + 1];
    $("#qtabs").innerHTML = cs.qs.map((x, k) => `<a href="#examen" data-qq="${x.id}" ${x === q ? 'aria-current="step"' : ""}>${k + 1}. ${x.title}</a>`).join("");
    $("#qz").innerHTML = `<div class="stack"><section class="c w"><h2 tabindex="-1" id="qh">Question ${i + 1}. ${q.title}</h2><p class="mut sm">${num(q.pts)} points</p><p class="read">${q.ask}</p></section><section class="c w" id="ans"></section><div class="row">${nx ? '<button class="btn k" id="nx">Question suivante</button>' : ""}<button class="btn ${nx ? "o" : ""}" id="end">Remettre ma copie</button></div><div id="conf"></div></div>`;
    answerBox($("#ans"), q, e.a[q.id], false, a => upd(x => (x.a[q.id] = a)));
    if (nx) $("#nx").addEventListener("click", () => { cur = nx; show(true); });
    $("#end").addEventListener("click", () => {
      const x = store.get(id), no = cs.qs.filter(y => missing(y, x.a[y.id])).map(y => y.title);
      $("#conf").innerHTML = `<div class="c s"><p><b>Remettre définitivement ta copie ?</b> ${no.length ? "Incomplet : " + no.join(", ") + "." : "Toutes les questions ont une réponse."}</p><div class="row"><button class="btn" id="yes">Oui, remettre</button><button class="btn o" id="nop">Continuer l'examen</button></div></div>`;
      $("#yes").addEventListener("click", () => closeExam(store.get(id) && Object.assign({ id }, store.get(id)))); $("#nop").addEventListener("click", () => ($("#conf").innerHTML = "")); $("#yes").focus();
    });
    if (focus) { $("#qh").focus({ preventScroll: true }); $("#qtabs").scrollIntoView({ block: "start" }); }
  };
  $("#qtabs").addEventListener("click", ev => { const a = ev.target.closest("[data-qq]"); if (a) { ev.preventDefault(); cur = cs.qs.find(q => q.id === a.dataset.qq); show(true); } });
  show();
};
function copie(key) {
  const id = "exam-" + key, e = store.get(id); if (!e || !e.end) return null;
  const cs = C.caseById(e.case); let cur = cs.qs[0];
  const f = () => `<div class="head"><p class="mut">Copie du ${day(e.end)}${e.auto ? ", remise à la fin du temps" : ""}. Temps utilisé : ${clock(e.end - e.start)}.</p><h1 tabindex="-1">${cs.title}</h1></div><div id="sum"></div><nav class="steps" id="qtabs" aria-label="Questions" style="margin-top:24px"></nav><div class="two">${enonce(cs, e.hl)}<div id="qz"></div></div>`;
  f.mount = () => {
    $(".hlz").remove();
    $("#qtabs").addEventListener("click", ev => { const a = ev.target.closest("[data-qq]"); if (a) { ev.preventDefault(); cur = cs.qs.find(q => q.id === a.dataset.qq); show(true); } });
    show();
  };
  const src = q => id + ":" + q.id;
  const put = (q, r) => { const x = store.get(id), again = !!x.res[q.id]; x.res[q.id] = r; store.set(id, x); if (again) C.prog.forget(src(q)); C.correct.evidence(src(q), q, r, false); };
  function correctAll() {
    cs.qs.forEach(q => {
      const x = store.get(id); if (x.res[q.id]) return;
      if (!missing(q, x.a[q.id])) { put(q, C.correct.run(q, x.a[q.id])); return; }
      const crits = q.crit || [{ id: "tri" }], zero = { mode: "auto", crit: {}, just: [], vars: [], synth: "Réponse absente ou trop courte pour être notée.", errs: [{ cat: "oubli", concept: q.concept, what: "Question sans réponse suffisante.", why: "Une question vide vaut zéro, même quand tu connais une partie du cours.", how: "", avoid: "Réserve cinq minutes par question restante et écris au moins le début.", ids: [] }] };
      crits.forEach(c => (zero.crit[c.id] = { pts: 0, note: "" })); put(q, zero);
    });
    show();
  }
  function show(focus) {
    const x = store.get(id), q = cur, r = x.res[q.id], all = cs.qs.every(y => x.res[y.id]);
    $("#sum").innerHTML = all ? `<section class="c b"><span class="pill">Note proposée, barème de la plateforme</span><p class="big">${num(caseScore(cs, x.res))} / 20</p><p class="read">Ouvre chaque question pour voir tes erreurs. Tu peux y déclarer un nom équivalent ou défendre une variante.</p><div class="row"><a class="btn k" href="#progression">Voir l'analyse de mes erreurs</a><a class="btn o" href="#etude-${cs.id}">Reprendre ce sujet à l'entraînement</a></div></section>` : `<section class="c s"><h2>Copie remise</h2><p class="read">Chaque question est notée avec le barème de la plateforme. Ensuite, tu pourras revoir la note d'une variante que tu sais justifier.</p><div class="row"><button class="btn" id="cor">Lancer la correction</button></div></section>`;
    if ($("#cor")) $("#cor").addEventListener("click", correctAll);
    $("#qtabs").innerHTML = cs.qs.map((y, k) => `<a href="#examen-${key}" data-qq="${y.id}" ${y === q ? 'aria-current="step"' : ""}>${k + 1}. ${y.title}${x.res[y.id] && x.res[y.id].crit ? ` (${num(C.correct.total(y, x.res[y.id]))} / ${y.pts})` : ""}</a>`).join("");
    const a = x.a[q.id], txt = !C.isDg(q.type) ? `<section class="c w"><h3>Ta réponse</h3><div class="pre">${esc(a ? C.answerText(q, a) : "Pas de réponse.")}</div></section>` : r ? "" : `<section class="c w"><h3>Ton diagramme</h3>${a && (a.nodes || a.parts || []).length ? `<div class="cv">${dg.draw(a)}</div>` : "<p>Pas de réponse.</p>"}</section>`;
    $("#qz").innerHTML = `<div class="stack"><section class="c w"><h2 tabindex="-1" id="qh">${q.title}</h2><p class="read">${q.ask}</p></section>${txt}${r ? resultHtml(q, r, a && (a.nodes || a.parts) ? a : null) : ""}</div>`;
    if (r) resultMount(q, r, a, rr => { put(q, rr); show(true); });
    if (focus) { $("#qh").focus({ preventScroll: true }); $("#qtabs").scrollIntoView({ block: "start" }); }
  }
  return f;
}

export { copie, left, tick };
