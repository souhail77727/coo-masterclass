/* Sauvegarde locale : une copie en mémoire, écrite aussitôt dans le navigateur (localStorage). Aucun compte, aucun serveur. */
import { C } from "./coo.js";

const KEY = "coo1:", FORMAT = "coo-masterclass";
const mem = new Map(); // id -> document
const listeners = new Set();
let status = "saved"; // saved | full | off

const ls = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const clone = o => JSON.parse(JSON.stringify(o));
function setStatus(s) { if (s !== status) { status = s; listeners.forEach(f => f(s)); } }

function write(id) {
  const box = ls();
  if (!box) { setStatus("off"); return; }
  try {
    if (mem.has(id)) box.setItem(KEY + id, JSON.stringify(mem.get(id))); else box.removeItem(KEY + id);
    setStatus("saved");
  } catch { setStatus("full"); }
}
function load() {
  const box = ls(); mem.clear();
  if (!box) { setStatus("off"); return; }
  Object.keys(box).filter(k => k.startsWith(KEY)).forEach(k => {
    try { const d = JSON.parse(box.getItem(k)); if (d && typeof d === "object") mem.set(k.slice(KEY.length), d); } catch { /* document illisible : ignoré */ }
  });
}

C.store = {
  load,
  get status() { return status; },
  onStatus(f) { listeners.add(f); return () => listeners.delete(f); },
  get(id) { const d = mem.get(id); return d ? clone(d) : null; },
  set(id, data) { const d = clone(data); d._t = Date.now(); mem.set(id, d); write(id); },
  remove(id) { mem.delete(id); write(id); },
  list(prefix) { return Array.from(mem.keys()).filter(k => k.startsWith(prefix)).sort().map(k => Object.assign({ id: k }, clone(mem.get(k)))); },
  // Copie de sécurité : un fichier JSON que l'on peut garder ou ouvrir sur un autre ordinateur
  backup() { return JSON.stringify({ format: FORMAT, version: 1, date: new Date().toISOString(), docs: Object.fromEntries(mem) }, null, 1); },
  restore(text) {
    let x; try { x = JSON.parse(text); } catch { return "Ce fichier n'est pas lisible."; }
    if (!x || x.format !== FORMAT || !x.docs || typeof x.docs !== "object") return "Ce fichier n'est pas une copie de COO Masterclass.";
    const ids = Object.keys(x.docs).filter(k => /^(progress|notes|free|(draft|try|exam)-[\w-]+)$/.test(k) && x.docs[k] && typeof x.docs[k] === "object");
    Array.from(mem.keys()).forEach(k => this.remove(k));
    ids.forEach(k => { mem.set(k, clone(x.docs[k])); write(k); });
    return "";
  }
};
// Un autre onglet a enregistré : on reprend sa version pour ne pas l'écraser
if (typeof addEventListener === "function") addEventListener("storage", e => {
  if (e.key === null) { load(); return; }
  if (!e.key.startsWith(KEY)) return;
  const id = e.key.slice(KEY.length);
  try { if (e.newValue) mem.set(id, JSON.parse(e.newValue)); else mem.delete(id); } catch { /* ignoré */ }
});

/* ---- Progression et maîtrise ---- */
C.prog = {
  all() { return Object.assign({ steps: {}, quiz: {}, concepts: {}, checks: {}, errors: [], last: "" }, C.store.get("progress") || {}); },
  save(p) { C.store.set("progress", p); },
  step(id) { const p = this.all(); if (!p.steps[id]) { p.steps[id] = { t: Date.now() }; this.save(p); } },
  last(h) { const p = this.all(); if (p.last !== h) { p.last = h; this.save(p); } },
  check(id, on) { const p = this.all(); p.checks[id] = { on: !!on, t: Date.now() }; this.save(p); },
  quiz(q, choice, ok) {
    const p = this.all(), old = p.quiz[q.id];
    p.quiz[q.id] = { ok, choice, n: ((old && old.n) || 0) + 1, t: Date.now() };
    apply(p, q.concept, ok, "quiz:" + q.id, false);
    if (!ok) addError(p, q.cat, q.concept, "quiz:" + q.id, q.q);
    this.save(p);
  },
  // Une correction revue remplace les erreurs que la première avait notées
  forget(src) { const p = this.all(); p.errors = p.errors.filter(e => e.src !== src); this.save(p); },
  // results : [{concept, ok}], errors : [{cat, concept, txt}]
  evidence(src, results, errors, aided) {
    const p = this.all();
    results.forEach(r => apply(p, r.concept, r.ok, src, aided));
    errors.forEach(e => addError(p, e.cat, e.concept, src, e.txt));
    this.save(p);
  },
  level(id, p) {
    const c = (p || this.all()).concepts[id];
    if (!c) return "new";
    return Object.keys(c.ok || {}).length >= 2 && c.last ? "ok" : "weak";
  }
};
function apply(p, concept, ok, ctx, aided) {
  if (!concept) return;
  const c = p.concepts[concept] || { ok: {}, ko: 0 };
  if (ok) { if (!aided) c.ok[ctx] = Date.now(); c.last = true; }
  else { c.ko = (c.ko || 0) + 1; c.last = false; delete c.ok[ctx]; }
  c.t = Date.now(); p.concepts[concept] = c;
}
function addError(p, cat, concept, src, txt) {
  p.errors.push({ t: Date.now(), cat, concept: concept || "", src, txt: String(txt || "").slice(0, 200) });
  p.errors = p.errors.slice(-200);
}
