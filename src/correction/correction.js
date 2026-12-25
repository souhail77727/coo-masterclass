/* Correction d'une réponse, entièrement sur l'ordinateur : diagrammes par faits vérifiables, textes par idées attendues. */
import { C } from "../coo.js";

const { norm, uml } = C, r25 = x => Math.round(x * 4) / 4;
const TYPE = { assoc: "une association", secondary: "une association «secondary»", include: "«include»", extend: "«extend»", gen: "une généralisation" };
const etype = e => (e.secondary ? "secondary" : e.type);
const find = (m, f) => m.nodes.filter(n => (f.k === "uc" ? n.type === "uc" : n.type !== "uc") && f.re.test(norm(n.name)));

const isDg = t => ["dcu", "dss", "dso", "act", "cls", "obj", "pkg"].includes(t), size = m => (!m ? 0 : m.parts ? m.parts.length + C.dg.size(m) : (m.nodes || []).length);
function fact(m, f) {
  if (f.k !== "notation" && f.k !== "any") { const r = C.factDg(m, f); if (r) return r; }
  if (f.k === "notation") {
    const c = C.dg.check(m).filter(x => x.lvl === "err" || x.ids.includes("frame"));
    return { s: Math.max(0, 1 - c.length * .34), errs: c.map(x => ({ cat: "notation", concept: x.concept, what: x.msg, ids: x.ids })) };
  }
  if (f.k === "no") {
    const n = find(m, { k: "actor", re: f.re });
    return n.length ? { s: 0, errs: [{ cat: "acteur", concept: "acteur", what: `« ${n[0].name} » ne doit pas être acteur.`, why: f.why, ids: n.map(x => x.id) }] } : { s: 1, errs: [] };
  }
  if (f.k === "any") {
    let best = 0;
    for (const a of f.alts) { const l = Array.isArray(a) ? a : [a], s = l.reduce((t, x) => t + fact(m, x).s, 0) / l.length; if (s > best) best = s; if (s === 1) return { s: 1, errs: [] }; }
    return { s: best > .5 ? .5 : 0, errs: [{ cat: "relation", what: `Attendu : ${f.n}.`, ids: [] }] };
  }
  if (f.k !== "rel") {
    const n = find(m, f);
    if (!n.length) return { s: 0, errs: [{ cat: f.k === "uc" ? "oubli" : "acteur", what: `Il manque ${f.k === "uc" ? "le cas" : "l'acteur"} « ${f.n} », ou son nom ne permet pas de le reconnaître.`, ids: [] }] };
    if (f.k !== "uc" && n[0].type !== f.k) return { s: .5, errs: [{ cat: "notation", concept: "acteur", what: `« ${n[0].name} » doit être dessiné en ${f.k === "system" ? "classeur «actor», car ce n'est pas un humain" : "stick man, car c'est un humain"}.`, ids: [n[0].id] }] };
    return { s: 1, errs: [] };
  }
  const as = find(m, f.a), bs = find(m, f.b);
  if (!as.length || !bs.length) return { s: 0, errs: [{ cat: "oubli", what: `La relation entre « ${f.a.n} » et « ${f.b.n} » manque, car un de ces éléments n'est pas dans ton diagramme.`, ids: [], dep: true }] };
  const A = new Set(as.map(n => n.id)), B = new Set(bs.map(n => n.id)), sym = f.t === "assoc" || f.t === "secondary";
  const fwd = e => A.has(e.from) && B.has(e.to), rev = e => B.has(e.from) && A.has(e.to);
  if (m.edges.some(e => etype(e) === f.t && (fwd(e) || (sym && rev(e))))) return { s: 1, errs: [] };
  if (f.t === "assoc") { // droits reçus par héritage
    const up = new Set(A); for (let i = 0; i < 4; i++) m.edges.forEach(e => { if (e.type === "gen" && up.has(e.from)) up.add(e.to); });
    if (m.edges.some(e => e.type === "assoc" && !e.secondary && ((up.has(e.from) && B.has(e.to)) || (up.has(e.to) && B.has(e.from))))) return { s: 1, errs: [] };
  }
  if (f.t === "include") { // passage par un cas intermédiaire
    const go = new Set(A); for (let i = 0; i < 4; i++) m.edges.forEach(e => { if (e.type === "include" && go.has(e.from)) go.add(e.to); });
    if (Array.from(B).some(b => go.has(b) && !A.has(b))) return { s: 1, errs: [] };
  }
  const inv = m.edges.find(e => etype(e) === f.t && rev(e));
  if (inv) return { s: .4, errs: [{ cat: "notation", concept: f.t === "gen" ? "gencas" : f.t, what: `La flèche ${f.t === "gen" ? "de généralisation" : TYPE[f.t]} est inversée. Elle doit partir de « ${f.a.n} » et aller vers « ${f.b.n} ».`, why: `Telle qu'elle est, on lit : ${uml.read(m, inv)}`, ids: [inv.id] }] };
  const oth = m.edges.find(e => fwd(e) || rev(e));
  if (oth) return { s: .2, errs: [{ cat: f.t === "secondary" || etype(oth) === "secondary" ? "acteur" : "relation", what: `Entre « ${f.a.n} » et « ${f.b.n} », tu as mis ${TYPE[etype(oth)]}. L'énoncé demande ${TYPE[f.t]}.`, why: `Ton diagramme se lit : ${uml.read(m, oth)}`, ids: [oth.id] }] };
  return { s: 0, errs: [{ cat: "oubli", what: `Il manque ${TYPE[f.t]} entre « ${f.a.n} » et « ${f.b.n} ».`, ids: [as[0].id, bs[0].id] }] };
}
const WHY = C.WHY;
// alias : [[id de l'élément, nom attendu]], les noms que l'étudiant déclare équivalents
function local(q, m0, alias) {
  const m = rename(m0, alias), crit = {}, errs = [], just = [], want = [];
  q.crit.forEach(c => {
    const rs = c.need.map(f => fact(f.k === "notation" ? m0 : m, f)), free = c.need.every(f => /^no/.test(f.k)), s = rs.reduce((t, r) => t + r.s, 0) / rs.length * (free ? Math.min(1, size(m) / Math.max(2, Math.min(6, size(q.ref) * .6))) : 1);
    crit[c.id] = { pts: size(m) ? r25(c.pts * s) : 0, note: "" };
    if (s === 1) just.push(c.label + ".");
    rs.forEach((r, i) => { const f = c.need[i]; if (!r.s && KIND[f.k] && f.re && !want.some(w => w.n === f.n)) want.push({ k: f.k, n: f.n }); });
    rs.forEach(r => r.errs.forEach(e => {
      const k = e.concept || c.concept, w = WHY[k] || WHY[c.concept] || WHY.choix;
      if (e.dep && errs.some(x => !x.dep && x.crit === c.id)) return;
      errs.push({ crit: c.id, dep: e.dep, cat: e.cat, concept: k, what: e.what, why: e.why || w[0], how: w[0], avoid: w[1], ids: e.ids || [] });
    }));
  });
  return { mode: "auto", crit, just, errs, vars: [], diffs: diffs(q, m, errs), synth: "", want: want.slice(0, 8), alias: alias || [] };
}
/* Équivalences de noms : un élément bien modélisé mais nommé autrement n'est pas une erreur. */
const KIND = { uc: 1, actor: 1, system: 1, part: 1, msg: 1, acn: 1, cl: 1 };
const named = (m, k) => k === "msg" ? C.sq.flat(m).map(z => z.x).filter(x => x.t === "msg") : k === "part" ? m.parts : m.nodes.filter(n => k === "uc" ? n.type === "uc" : k === "acn" ? n.type === "act" : k === "cl" ? true : n.type !== "uc");
function rename(m, alias) {
  if (!alias || !alias.length) return m;
  const x = JSON.parse(JSON.stringify(m)), all = x.parts ? x.parts.concat(C.sq.flat(x).map(z => z.x)) : x.nodes;
  alias.forEach(([id, n]) => { const e = all.find(y => y.id === id); if (e) e.name = n; });
  return x;
}
// Éléments de la copie qui ne correspondent à rien d'attendu : les seuls qui peuvent être une équivalence
function candidates(q, m, k) {
  const res = q.crit.flatMap(c => (c.need || []).flatMap(f => f.k === "any" ? f.alts.flat() : [f])).filter(f => KIND[f.k] && f.re).map(f => f.re);
  return named(m, k).filter(n => (n.name || "").trim() && !res.some(r => r.test(norm(n.name)) || r.test(norm(n.name).replace(/[\s_:]/g, ""))));
}
// Écarts avec la solution possible qui ne sont pas dans le barème : signalés, jamais pénalisés
function diffs(q, m, errs) {
  if (!q.ref || !["dcu", "cls"].includes(q.type) || !m.nodes) return [];
  const same = n => m.nodes.find(x => norm(x.name) === norm(n)), nm = (g, id) => (g.nodes.find(n => n.id === id) || {}).name, eq = v => v === "0..*" ? "*" : v === "1..1" ? "1" : v || "", used = new Set(errs.flatMap(e => e.ids || [])), out = [];
  q.ref.edges.forEach(r => {
    const a = same(nm(q.ref, r.from)), b = same(nm(q.ref, r.to)); if (!a || !b || a === b) return;
    const es = m.edges.filter(e => (e.from === a.id && e.to === b.id) || (e.from === b.id && e.to === a.id)); if (!es.length || es.some(e => used.has(e.id))) return;
    const sym = r.type === "assoc", ok = es.some(e => { const f = e.from === a.id; if (e.type !== r.type || (!sym && !f)) return false; return q.type === "dcu" || r.type === "gen" || (eq(f ? e.m1 : e.m2) === eq(r.m1) && eq(f ? e.m2 : e.m1) === eq(r.m2)); });
    if (!ok) out.push({ mine: C.dg.read(m, es[0]), ref: C.dg.read(q.ref, r) });
  });
  return out.slice(0, 5);
}
function tri(q, a) {
  const crit = {}, errs = [], just = []; let good = 0;
  q.items.forEach((it, i) => {
    if (a[i] === it[1]) { good++; just.push(`${it[0]} : ${q.cats[it[1]]}. ${it[2]}`); }
    else errs.push({ cat: it[3], concept: it[4], what: `${it[0]} : tu as choisi « ${q.cats[a[i]] || "rien"} ». Attendu : « ${q.cats[it[1]]} ».`, why: it[2], how: (WHY[it[4]] || WHY.choix)[0], avoid: (WHY[it[4]] || WHY.choix)[1], ids: [] });
  });
  crit.tri = { pts: r25(q.pts * good / q.items.length), note: `${good} sur ${q.items.length} bien classés` };
  return { mode: "auto", crit, just, errs, vars: [], synth: "", tri: true };
}

function answerText(q, a) {
  if (isDg(q.type)) return a && (a.nodes || a.parts) ? C.dg.serialize(a) : "(réponse vide)";
  if (q.type === "desc") return `Acteurs : ${a.acteurs || ""}\nObjectif : ${a.objectif || ""}\nPrécondition : ${a.pre || ""}\nPostcondition : ${a.post || ""}\nScénario nominal :\n${a.nominal || ""}\nScénarios alternatifs :\n${a.alt || ""}`;
  return a.txt || "";
}
C.answerText = answerText;
const total = (q, r) => (r && r.crit ? Object.values(r.crit).reduce((t, c) => t + c.pts, 0) : null);
function evidence(src, q, r, aided) {
  if (!r.crit) return;
  const by = {};
  if (r.tri) q.items.forEach(it => { const bad = r.errs.some(e => e.what.startsWith(it[0] + " :")); by[it[4]] = by[it[4]] === false ? false : !bad; });
  else q.crit.forEach(c => { const s = r.crit[c.id].pts / c.pts, k = s >= .75 ? true : s < .5 ? false : null; if (k !== null) by[c.concept] = by[c.concept] === false ? false : k; });
  C.prog.evidence(src, Object.keys(by).map(k => ({ concept: k, ok: by[k] })), r.errs.filter(e => !e.dep).map(e => ({ cat: e.cat, concept: e.concept, txt: e.what })), aided);
}

// Résultat : { mode, crit, just, errs, vars, diffs, synth, want, alias, adj }. mode : auto (automatique) ou revu (ajusté par l'étudiant)
function run(q, a, alias) {
  if (q.type === "tri") return tri(q, a);
  return isDg(q.type) ? local(q, a, alias) : C.textes.corrige(q, a);
}
/* L'étudiant revoit une note : pts = { critère: points }, why = sa justification. */
function adjust(q, r, pts, why) {
  const x = JSON.parse(JSON.stringify(r)), auto = (r.adj && r.adj.auto) || Object.fromEntries(q.crit.map(c => [c.id, r.crit[c.id].pts]));
  q.crit.forEach(c => { if (pts[c.id] != null) x.crit[c.id].pts = r25(Math.max(0, Math.min(c.pts, pts[c.id]))); });
  const full = new Set(q.crit.filter(c => x.crit[c.id].pts === c.pts && auto[c.id] < c.pts).map(c => c.id));
  x.errs = x.errs.filter(e => !full.has(e.crit)); x.mode = "revu"; x.adj = { auto, why: String(why).slice(0, 1500) };
  return x;
}
C.isDg = isDg;
C.correct = { run, local, tri, total, evidence, adjust, candidates };
