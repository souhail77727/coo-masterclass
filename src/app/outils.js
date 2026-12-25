import { C } from "../coo.js";

const { esc, store, prog } = C, dg = C.dg, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const main = $("#contenu"); 
const LV = { new: "○ À découvrir", weak: "△ Fragile", ok: "✓ Maîtrisé" };
const num = x => String(Math.round(x * 100) / 100).replace(".", ",");
const day = t => new Date(t).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const low = s => s.charAt(0).toLowerCase() + s.slice(1), pl = (n, a, b) => `${n} ${n > 1 ? b || a + "s" : a}`;
const CH = C.chs(), KEYS = CH.flatMap(d => d.concepts.map(c => c.id)), chOf = k => C.chapters[C.chapterOf[k]], conceptHref = k => "#" + chOf(k).id + "-concepts";
const ul = (a, t) => `<${t || "ul"} class="list">${a.map(x => `<li>${x}</li>`).join("")}</${t || "ul"}>`;
const table = (h, rows) => `<div class="tw"><table>${h ? `<tr>${h.map(x => `<th>${x}</th>`).join("")}</tr>` : ""}${rows.map(r => `<tr>${r.map((x, i) => `<td>${i ? x : "<b>" + x + "</b>"}</td>`).join("")}</tr>`).join("")}</table></div>`;

/* ---- État ---- */
const draft = id => Object.assign({ a: {}, hints: {}, hl: [], res: {}, seen: {} }, store.get("draft-" + id) || {});
const caseDone = cs => { const d = draft(cs.id); return cs.qs.every(q => d.res[q.id] && d.res[q.id].crit); };
const caseScore = (cs, res) => cs.qs.reduce((t, q) => t + (C.correct.total(q, res[q.id]) || 0), 0);
const casesOf = d => (d.cases || []).map(C.caseById);
const exams = () => store.list("exam-").filter(e => C.caseById(e.case));
const running = () => exams().find(e => !e.end);
const stepDone = (id, p) => { const r = /^ch(\d)-etudes$/.exec(id); return r ? casesOf(C.chapters[r[1]]).every(caseDone) : !!p.steps[id]; };
const doneN = (d, p) => d.steps.filter(s => stepDone(s[0], p)).length;
const nextStep = p => { for (const d of CH) { const s = d.steps.find(x => !stepDone(x[0], p)); if (s) return { d, s }; } return null; };
const GO = { diagramme: "#exo-choix", notation: "#exo-erreurs", enonce: "#m0-fiche", multiplicite: "#ch3-visuel", relation: "#exo-phrases", acteur: "#ch1-concepts", oubli: "#etudes", incoherence: "#m0-concepts", justification: "#exo-choix" };

function advice() {
  const p = prog.all(), out = [], ex = running();
  if (ex) out.push({ t: "Terminer l'examen en cours", d: "Le chronomètre tourne.", h: "#examen" });
  const weak = KEYS.filter(k => prog.level(k, p) === "weak" && !p.concepts[k].last).sort((a, b) => p.concepts[b].ko - p.concepts[a].ko);
  if (weak[0]) out.push({ t: "Revoir : " + C.CONCEPTS[weak[0]], d: `Ta dernière réponse sur ce concept était fausse (${pl(p.concepts[weak[0]].ko, "erreur")} au total). Relis le concept, puis refais une question.`, h: conceptHref(weak[0]), g: "c-" + weak[0] });
  const cnt = {}; p.errors.slice(-30).forEach(e => (cnt[e.cat] = (cnt[e.cat] || 0) + 1));
  const top = Object.keys(cnt).filter(k => C.CATS[k]).sort((a, b) => cnt[b] - cnt[a])[0];
  if (top && cnt[top] >= 3) out.push({ t: "Difficulté fréquente : " + low(C.CATS[top][0]), d: C.CATS[top][1], h: GO[top] || "#progression" });
  const nx = nextStep(p);
  if (nx) out.push({ t: `Continuer ${nx.d.n ? "le chapitre " + nx.d.n : "le module 0"} : ${low(nx.s[1])}`, d: "C'est la prochaine étape du parcours.", h: "#" + nx.s[0], path: true });
  const learnt = CH.filter(d => p.steps[d.id + "-concepts"]), cs = learnt.flatMap(casesOf).find(c => !caseDone(c));
  if (cs && !(nx && nx.s[0].endsWith("-etudes"))) out.push({ t: "Étude de cas : " + cs.title, d: `Niveau ${cs.level}, ${low(cs.lname)}.`, h: "#etude-" + cs.id });
  if (!ex && learnt.length >= 4) { const e = C.exams.find(c => !exams().some(x => x.case === c.id)); if (e) out.push({ t: "Examen blanc : " + e.title, d: "Teste-toi sans aide, avec le chronomètre.", h: "#examen" }); }
  if (!out.length || (out.length === 1 && !nx)) out.push({ t: "Cinq questions de révision", d: "Choisies d'après tes réponses.", h: "#revision" });
  return out;
}

/* ---- Quiz ---- */
function quiz(q, fresh) {
  const seen = !fresh && prog.all().quiz[q.id];
  return `<div class="quiz" data-q="${q.id}">${quizIn(q, seen)}</div>`;
}
function quizIn(q, r) {
  const ord = q.o.map((o, i) => [hash(q.id + "·" + i * 7 + q.id), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return `<p class="q">${esc(q.q)}</p>${q.m ? `<div class="cv">${dg.draw(q.m)}</div>` : ""}${q.code ? `<pre class="code"><code>${esc(q.code)}</code></pre>` : ""}<div class="opts">${ord.map(i => {
    const o = q.o[i], c = r ? (o.ok ? "good" : r.choice === i ? "badc" : "") : "";
    return `<button class="opt ${c}" data-o="${i}" ${r ? "disabled" : ""}>${esc(o.t)}${r ? `<small>${o.ok ? '<b class="ok">✓ Juste.</b>' : r.choice === i ? '<b class="ko">✕ Ton choix.</b>' : "<b>Pourquoi non.</b>"} ${esc(o.w)}</small>` : ""}</button>`;
  }).join("")}</div>${r ? `<div class="row" role="status"><span class="${r.ok ? "ok" : "ko"}">${r.ok ? "✓ Bonne réponse" : "✕ À revoir"}</span><button class="btn t" data-again>Refaire</button></div>` : ""}`;
}
const QZ = new Map(C.allQuiz().map(q => [q.id, q]));
document.addEventListener("click", ev => {
  const box = ev.target.closest(".quiz[data-q]"); if (!box) return;
  const q = QZ.get(box.dataset.q), b = ev.target.closest(".opt");
  if (b && !b.disabled) {
    const i = +b.dataset.o, ok = !!q.o[i].ok; prog.quiz(q, i, ok); box.innerHTML = quizIn(q, { choice: i, ok });
    const f = box.querySelector("[data-again]"); if (f) f.focus({ preventScroll: true });
    box.dispatchEvent(new CustomEvent("answered", { bubbles: true }));
  } else if (ev.target.closest("[data-again]")) { box.innerHTML = quizIn(q, null); box.querySelector(".opt").focus({ preventScroll: true }); }
});

/* ---- Pages : chaque module de pages/ ajoute ses vues ici ---- */
const V = {};
const cleanup = []; // fonctions appelées quand on quitte une page
const mini = (t, x) => `<div><h4>${t}</h4><p>${x}</p></div>`, head = (t, p) => `<div class="head"><h1 tabindex="-1">${t}</h1><p>${p}</p></div>`;

export { $, $$, CH, GO, KEYS, LV, V, advice, caseDone, caseScore, casesOf, cleanup, conceptHref, day, dg, doneN, draft, esc, exams, hash, head, low, main, mini, num, pl, prog, quiz, running, stepDone, store, table, ul };
