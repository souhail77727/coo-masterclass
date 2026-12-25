/* Faits vérifiables sur les séquences, activités, classes, objets et packages. Chaque re porte sur un nom normalisé. */
import { C } from "../coo.js";

const { norm } = C, ok = { s: 1, errs: [] }, no = (s, cat, concept, what, ids, why, dep) => ({ s, errs: [{ cat, concept, what, ids: ids || [], why, dep }] });
const ck = s => norm(s || ""), hit = (l, re) => l.filter(x => re.test(ck(x.name)) || re.test(ck(x.name).replace(/[\s_:]/g, "")));
const F = {};
/* Séquences */
F.P = (re, n, type) => ({ k: "part", re, n, type });
F.NP = (re, n, why) => ({ k: "nopart", re, n, why });
F.M = (re, n, a, b, o) => Object.assign({ k: "msg", re, n, a, b }, o || {}); // a, b : re des participants
F.FR = (ops, n, o) => Object.assign({ k: "frag", ops: [].concat(ops), n }, o || {}); // re : contenu ou garde
F.SO = (a, b, n) => ({ k: "sord", a, b, n });
F.RF = (re, n) => ({ k: "refd", re, n });
F.CR = (re, n) => ({ k: "crea", re, n });
/* Activités */
F.AC = (re, n) => ({ k: "acn", re, n });
F.DE = (re, n) => ({ k: "decn", re, n });
F.PA = (a, b, n) => ({ k: "para", a, b, n });
F.AO = (a, b, n) => ({ k: "aord", a, b, n });
F.LO = (re, n) => ({ k: "cyc", re, n });
F.LN = (re, lane, n) => ({ k: "lane", re, lane, n });
/* Classes, objets, packages */
F.K = (re, n) => ({ k: "cl", re, n });
F.NK = (re, n, why) => ({ k: "nocl", re, n, why });
F.AT = (c, re, n, o) => Object.assign({ k: "att", c, re, n }, o || {});
F.ME = (c, re, n) => ({ k: "met", c, re, n });
F.AS = (a, b, ma, mb, n, o) => Object.assign({ k: "ass", a, b, ma: [].concat(ma), mb: [].concat(mb), n }, o || {}); // t : types acceptés
F.GE = (a, b, n) => ({ k: "gene", a, b, n });
F.CA = (c, a, b, n) => ({ k: "cass", c, a, b, n });
F.RO = (a, b, re, n) => ({ k: "rol", a, b, re, n });
F.LK = (a, b, nb, n) => ({ k: "lnk", a, b, nb, n });
F.IN = (p, c, n) => ({ k: "inpk", p, c, n });
F.DP = (a, b, n) => ({ k: "deppk", a, b, n });
C.F = F;

const mu = x => ({ "*": "0..*", "1..1": "1", "0..n": "0..*", "1..n": "1..*", n: "0..*" }[(x || "").replace(/\s/g, "").toLowerCase()] || (x || "").replace(/\s/g, ""));
const reach = (m, id) => { const s = new Set(), q = [id]; while (q.length) { const i = q.pop(); m.edges.forEach(e => { if (e.from === i && !s.has(e.to)) { s.add(e.to); q.push(e.to); } }); } return s; };
const TT = { assoc: "une association simple", aggr: "une agrégation", comp: "une composition", gen: "un héritage", dep: "une dépendance" };
const E = {
  part(m, f) {
    const h = hit(m.parts, f.re); if (!h.length) return no(0, "oubli", m.mode === "dso" ? "objetvie" : "dss", `Il manque la ligne de vie « ${f.n} ».`);
    if (f.type && h[0].type !== f.type) return no(.6, "notation", "dss", `« ${h[0].name} » doit être ${{ actor: "un acteur (stick man)", ext: "un acteur externe, en classeur «Actor»", system: "le système, en rectangle", object: "un objet, noté nom:Classe" }[f.type]}.`, [h[0].id]);
    return ok;
  },
  nopart(m, f) { const h = hit(m.parts, f.re); return h.length ? no(0, "acteur", "dss", `« ${h[0].name} » ne doit pas apparaître ici.`, [h[0].id], f.why) : ok; },
  msg(m, f) {
    const L = C.sq.flat(m).map(z => z.x).filter(x => x.t === "msg"), pn = i => ck((C.sq.part(m, i) || {}).name), h = L.filter(x => f.re.test(ck(x.name)) || f.re.test(ck(x.name).replace(/[\s_]/g, "")));
    if (!h.length) return no(0, "oubli", f.c || (m.mode === "dso" ? "operation" : "message"), `Il manque le message « ${f.n} », ou son texte ne permet pas de le reconnaître.`);
    const d = h.filter(x => (!f.a || f.a.test(pn(x.from))) && (!f.b || f.b.test(pn(x.to))));
    if (!d.length) return no(.5, "relation", f.c || (m.mode === "dso" ? "operation" : "message"), `« ${h[0].name} » n'a pas le bon émetteur ou le bon récepteur. Attendu : ${f.n}.`, [h[0].id], "Celui qui demande est au départ de la flèche. Celui qui réalise est à la pointe.");
    if (f.t && !d.some(x => [].concat(f.t).includes(x.k))) return no(.6, "notation", { ret: "retour", async: "asynchrone", sync: "synchrone", create: "creation" }[[].concat(f.t)[0]], `« ${d[0].name} » n'a pas le bon type de flèche. Attendu : ${{ ret: "un retour, en pointillés", async: "un message asynchrone, pointe ouverte", sync: "un message synchrone, pointe pleine", create: "une création «create»" }[[].concat(f.t)[0]]}.`, [d[0].id]);
    return ok;
  },
  frag(m, f) {
    const A = C.sq.flat(m), Fg = A.filter(z => z.x.t === "frag"), h = Fg.filter(z => f.ops.includes(z.x.op)), c = f.ops[0] === "alt" ? (m.mode === "dso" ? "fragobj" : "alt") : m.mode === "dso" ? "fragobj" : f.ops[0];
    if (!h.length) return no(0, "oubli", c, `Il manque un fragment ${f.ops[0]} : ${f.n}.`);
    const txt = z => { const r = []; const go = it => it.forEach(x => { r.push(ck(x.name)); if (x.t === "frag") x.ops.forEach(o => { r.push(ck(o.g)); go(o.items); }); }); z.x.ops.forEach(o => { r.push(ck(o.g)); go(o.items); }); return r.join(" | "); };
    const g = f.re ? h.filter(z => f.re.test(txt(z)) || f.re.test(txt(z).replace(/[\s_]/g, ""))) : h;
    if (!g.length) return no(.4, "relation", c, `Le fragment ${h[0].x.op} n'entoure pas la bonne partie. Attendu : ${f.n}.`, [h[0].x.id]);
    if (g[0].x.op !== "loop" && !g.some(z => z.x.ops.every(o => (o.g || "").trim()))) return no(.7, "notation", c, `Le fragment ${g[0].x.op} n'a pas toutes ses conditions entre crochets.`, [g[0].x.id]);
    if (g[0].x.op === "alt" && !g.some(z => z.x.ops.length > 1)) return no(.6, "relation", "alt", "Ton fragment alt n'a qu'un seul cas. Avec un seul cas, on utilise opt.", [g[0].x.id]);
    return ok;
  },
  sord(m, f) { const L = C.sq.flat(m).map(z => z.x).filter(x => x.t !== "frag"), i = re => L.findIndex(x => re.test(ck(x.name)) || re.test(ck(x.name).replace(/[\s_]/g, ""))), a = i(f.a), b = i(f.b); if (a < 0 || b < 0) return no(0, "oubli", "message", `L'ordre « ${f.n} » n'est pas vérifiable : une étape manque.`, [], "", true); return a < b ? ok : no(0, "relation", "message", `L'ordre est inversé. Attendu : ${f.n}.`, [L[a].id, L[b].id], "Dans une séquence, le temps descend. Ce qui est plus haut arrive avant."); },
  refd(m, f) { const L = C.sq.flat(m).map(z => z.x); return L.some(x => (x.t === "ref" || x.t === "msg") && f.re.test(ck(x.name))) ? ok : no(0, "oubli", "ref", `Il manque ${f.n}.`); },
  crea(m, f) {
    const h = hit(m.parts, f.re); if (!h.length) return no(0, "oubli", "creation", `Il manque l'objet créé : ${f.n}.`);
    return C.sq.flat(m).some(z => z.x.k === "create" && h.some(p => p.id === z.x.to)) ? ok : no(.4, "notation", "creation", `« ${h[0].name} » n'existe pas au début. Il doit naître avec un message «create».`, [h[0].id]);
  },
  acn(m, f) { return hit(m.nodes.filter(n => n.type === "act"), f.re).length ? ok : no(0, "oubli", "action", `Il manque l'action « ${f.n} », ou son nom ne permet pas de la reconnaître.`); },
  decn(m, f) {
    const D = m.nodes.filter(n => n.type === "dec"), o = n => m.edges.filter(e => e.from === n.id), t = n => ck(n.name) + " | " + o(n).map(e => ck(e.g) + " " + ck((m.nodes.find(x => x.id === e.to) || {}).name)).join(" | ") + " | " + m.edges.filter(e => e.to === n.id).map(e => ck((m.nodes.find(x => x.id === e.from) || {}).name)).join(" ");
    if (!D.length) return no(0, "oubli", "decision", `Il manque une décision (losange) : ${f.n}.`);
    const h = D.filter(n => f.re.test(t(n))); if (!h.length) return no(0, "oubli", "decision", `Aucune décision ne correspond à : ${f.n}.`);
    return h.some(n => o(n).length > 1 && o(n).filter(e => (e.g || "").trim()).length > 1) ? ok : no(.6, "notation", "decision", `La décision « ${h[0].name || f.n} » doit avoir au moins deux sorties, avec une condition sur chacune.`, [h[0].id]);
  },
  para(m, f) {
    const N = m.nodes, a = hit(N, f.a).map(n => n.id), b = hit(N, f.b).map(n => n.id), fk = N.filter(n => n.type === "fork" || (n.type !== "join" && n.type !== "dec" && m.edges.filter(e => e.from === n.id).length > 1));
    if (!a.length || !b.length) return no(0, "oubli", "bifurcation", `Le parallélisme « ${f.n} » n'est pas vérifiable : une action manque.`, [], "", true);
    if (!fk.some(n => n.type === "fork")) return no(0, "relation", "bifurcation", `Il manque une barre de bifurcation : ${f.n}.`, a.concat(b));
    for (const k of fk) { const R = m.edges.filter(e => e.from === k.id).map(e => reach(m, e.to).add(e.to)); for (let i = 0; i < R.length; i++) for (let j = 0; j < R.length; j++) if (i !== j && a.some(x => R[i].has(x) && !R[j].has(x)) && b.some(x => R[j].has(x) && !R[i].has(x))) return N.some(n => n.type === "join") ? ok : no(.6, "relation", "union", "Les branches parallèles se séparent, mais ne se rejoignent sur aucune barre d'union.", [k.id]); }
    return no(.3, "relation", "bifurcation", `Ces actions ne sont pas dans deux branches parallèles différentes : ${f.n}.`, a.concat(b));
  },
  aord(m, f) { const a = hit(m.nodes, f.a), b = hit(m.nodes, f.b); if (!a.length || !b.length) return no(0, "oubli", "action", `L'enchaînement « ${f.n} » n'est pas vérifiable : une action manque.`, [], "", true); return a.some(x => { const r = reach(m, x.id); return b.some(y => r.has(y.id)); }) ? ok : no(0, "relation", "action", `Aucun chemin ne va dans cet ordre : ${f.n}.`, [a[0].id, b[0].id]); },
  cyc(m, f) { const h = hit(m.nodes, f.re); if (!h.length) return no(0, "oubli", "iteration", `La répétition « ${f.n} » n'est pas vérifiable : l'action manque.`, [], "", true); return h.some(n => reach(m, n.id).has(n.id)) ? ok : no(0, "relation", "iteration", `Il manque un retour en arrière : ${f.n}.`, [h[0].id]); },
  lane(m, f) {
    if (!m.lanes || !m.lanes.length) return no(0, "notation", "couloir", "Il manque les couloirs, qui montrent qui réalise chaque action.");
    const h = hit(m.nodes.filter(n => n.type === "act"), f.re); if (!h.length) return no(0, "oubli", "couloir", `L'action « ${f.n} » manque.`, [], "", true);
    const w = (m.lw || C.graph.dims(m).W / m.lanes.length), l = n => ck(m.lanes[Math.max(0, Math.min(m.lanes.length - 1, Math.floor(n.x / w)))]);
    return h.some(n => f.lane.test(l(n))) ? ok : no(0, "relation", "couloir", `« ${h[0].name} » n'est pas dans le bon couloir. Attendu : ${f.n}.`, [h[0].id]);
  },
  cl(m, f) { return hit(m.nodes, f.re).length ? ok : no(0, "oubli", m.kind === "obj" ? "objet" : m.kind === "pkg" ? "package" : "classe", m.kind === "obj" ? `Il manque un objet de la classe ${f.n}.` : m.kind === "pkg" ? `Il manque le package « ${f.n} ».` : `Il manque la classe « ${f.n} ».`); },
  nocl(m, f) { const h = hit(m.nodes.filter(n => !n.st), f.re); return h.length ? no(0, "enonce", "classe", `« ${h[0].name} » ne doit pas être une classe.`, [h[0].id], f.why) : ok; },
  att(m, f) {
    const h = hit(m.nodes, f.c); if (!h.length) return no(0, "oubli", "attribut", `La classe qui porte « ${f.n} » manque.`, [], "", true);
    const up = new Set(h.map(n => n.id)); for (let i = 0; i < 4; i++) m.edges.forEach(e => { if (e.type === "gen" && up.has(e.from)) up.add(e.to); });
    const L = m.nodes.filter(n => up.has(n.id)).flatMap(n => (n.attrs || []).map(a => [n, a])), t = a => ck(a).replace(/^[-+#~/\s]+/, ""), a = L.filter(x => f.re.test(t(x[1])));
    const kc = m.kind === "obj" ? "objet" : "attribut";
    if (!a.length) { if (f.der && h.some(n => (n.ops || []).some(o => f.re.test(t(o))))) return ok; const el = m.nodes.find(n => !up.has(n.id) && (n.attrs || []).some(x => f.re.test(t(x)))); return el ? no(.25, "relation", f.lien ? "clsassoc" : kc, `« ${f.n} » est placé dans « ${el.name} ». Sa place est dans « ${h[0].name} ».`, [el.id], "Un attribut appartient à la classe dont il dépend entièrement.") : no(0, "oubli", kc, `Il manque « ${f.n} » dans « ${h[0].name} ».`, [h[0].id]); }
    if (f.der && !a.some(x => /^\s*[-+#~]?\s*\//.test(x[1]))) return no(.6, "notation", "derive", `« ${f.n} » est calculé. Il doit être précédé d'une barre oblique : /.`, [a[0][0].id]);
    if (f.val && !a.some(x => f.val.test(ck(x[1])))) return no(.5, "enonce", "objet", `La valeur de « ${f.n} » ne correspond pas à la situation décrite.`, [a[0][0].id]);
    return ok;
  },
  met(m, f) { const h = hit(m.nodes, f.c); if (!h.length) return no(0, "oubli", "attribut", `La classe qui porte ${f.n} manque.`, [], "", true); return h.some(n => (n.ops || []).some(o => f.re.test(ck(o)) || f.re.test(ck(o).replace(/[\s_]/g, "")))) ? ok : no(0, "oubli", "operation", `Il manque la méthode ${f.n} dans « ${h[0].name} ».`, [h[0].id]); },
  ass(m, f) {
    const a = hit(m.nodes, f.a).map(n => n.id), b = hit(m.nodes, f.b).map(n => n.id), T = [].concat(f.t || ["assoc"]);
    if (!a.length || !b.length) return no(0, "oubli", "assocls", `Le lien « ${f.n} » manque, car une des deux classes n'est pas dans ton diagramme.`, [], "", true);
    const L = m.edges.filter(e => e.type !== "gen" && e.type !== "dep" && ((a.includes(e.from) && b.includes(e.to)) || (a.includes(e.to) && b.includes(e.from)))); if (!L.length) return no(0, "oubli", "assocls", `Il manque un lien : ${f.n}.`, [a[0], b[0]]);
    const one = e => {
      const d = a.includes(e.from) && b.includes(e.to), x = mu(d ? e.m1 : e.m2), y = mu(d ? e.m2 : e.m1), errs = []; let s = .4;
      const A = f.ma.map(mu), B = f.mb.map(mu), na = m.nodes.find(n => n.id === (d ? e.from : e.to)).name, nb = m.nodes.find(n => n.id === (d ? e.to : e.from)).name;
      const wrongSide = (e.type === "aggr" || e.type === "comp") && T.some(t => t !== "assoc") && (f.w === "b") === d;
      if (T.includes(e.type) && !wrongSide) s += .2; else errs.push({ cat: wrongSide ? "notation" : "relation", concept: T.includes("comp") ? "composition" : T.includes("aggr") ? "agregation" : e.type === "comp" ? "composition" : e.type === "aggr" ? "agregation" : "assocls", ids: [e.id], what: wrongSide ? `Le losange est du mauvais côté entre « ${na} » et « ${nb} ». Il touche le tout.` : `Entre « ${na} » et « ${nb} », tu as mis ${TT[e.type]}. Attendu : ${T.map(t => TT[t]).join(" ou ")}.` });
      const okA = A.includes(x), okB = B.includes(y); if (okA) s += .2; if (okB) s += .2;
      if (!okA || !okB) { const inv = A.join() !== B.join() && A.includes(y) && B.includes(x); errs.push({ cat: "multiplicite", concept: "multiplicite", ids: [e.id], what: !x && !y ? `Il n'y a pas de multiplicité entre « ${na} » et « ${nb} ».` : inv ? `Les multiplicités entre « ${na} » et « ${nb} » sont inversées.` : `Entre « ${na} » et « ${nb} », ${!okA ? `du côté de « ${na} » : ${x || "rien"} au lieu de ${f.ma.join(" ou ")}` : ""}${!okA && !okB ? ". " : ""}${!okB ? `${okA ? "d" : "D"}u côté de « ${nb} » : ${y || "rien"} au lieu de ${f.mb.join(" ou ")}` : ""}.`, why: `Pour un objet de « ${na} », compte les « ${nb} » : ${f.mb[0]}. Pour un objet de « ${nb} », compte les « ${na} » : ${f.ma[0]}.` }); }
      return { s: errs.length ? Math.round(s * 100) / 100 : 1, errs };
    };
    return L.map(one).sort((p, q) => q.s - p.s)[0];
  },
  gene(m, f) {
    const a = hit(m.nodes, f.a).map(n => n.id), b = hit(m.nodes, f.b).map(n => n.id); if (!a.length || !b.length) return no(0, "oubli", "heritcls", `L'héritage « ${f.n} » manque, car une des deux classes n'est pas là.`, [], "", true);
    if (m.edges.some(e => e.type === "gen" && a.includes(e.from) && b.includes(e.to))) return ok; const i = m.edges.find(e => e.type === "gen" && a.includes(e.to) && b.includes(e.from));
    return i ? no(.4, "notation", "heritcls", `L'héritage est inversé. Le triangle va vers la classe mère : ${f.n}.`, [i.id]) : no(0, "relation", "heritcls", `Il manque l'héritage : ${f.n}.`, [a[0], b[0]]);
  },
  cass(m, f) {
    const c = hit(m.nodes, f.c).map(n => n.id), a = hit(m.nodes, f.a).map(n => n.id), b = hit(m.nodes, f.b).map(n => n.id); if (!c.length) return no(0, "oubli", "clsassoc", `Il manque la classe qui porte les données du lien : ${f.n}.`);
    const L = (p, q) => m.edges.filter(e => e.type !== "gen" && ((p.includes(e.from) && q.includes(e.to)) || (p.includes(e.to) && q.includes(e.from))));
    if (m.edges.some(e => e.ac && c.includes(e.ac) && ((a.includes(e.from) && b.includes(e.to)) || (a.includes(e.to) && b.includes(e.from))))) return ok;
    const x = L(c, a), y = L(c, b); if (x.length && y.length) { const one = (e, s) => mu(s.includes(e.from) ? e.m1 : e.m2) === "1"; return x.some(e => one(e, a)) && y.some(e => one(e, b)) ? ok : no(.6, "multiplicite", "multiplicite", `Ta classe intermédiaire est une variante valable, mais chaque « ${m.nodes.find(n => n.id === c[0]).name} » doit être liée à exactement 1 objet de chaque côté.`, [x[0].id, y[0].id]); }
    return no(.3, "relation", "clsassoc", `« ${m.nodes.find(n => n.id === c[0]).name} » n'est pas rattachée au bon lien. Attendu : ${f.n}.`, c);
  },
  rol(m, f) { const a = hit(m.nodes, f.a).map(n => n.id), b = hit(m.nodes, f.b).map(n => n.id), L = m.edges.filter(e => (a.includes(e.from) && b.includes(e.to)) || (a.includes(e.to) && b.includes(e.from))); return L.some(e => f.re.test(ck([e.r1, e.r2, e.name].join(" ")))) ? ok : no(0, "oubli", "role", `Il manque le rôle : ${f.n}.`, L.map(e => e.id)); },
  lnk(m, f) {
    const a = hit(m.nodes, f.a).map(n => n.id), b = hit(m.nodes, f.b).map(n => n.id), L = m.edges.filter(e => (a.includes(e.from) && b.includes(e.to)) || (a.includes(e.to) && b.includes(e.from))).length, w = f.nb || 1;
    return L === w ? ok : no(L ? .5 : 0, L ? "enonce" : "oubli", "objet", `Liens attendus : ${f.n}. Tu en as ${L}.`, a.concat(b));
  },
  inpk(m, f) { const h = hit(m.nodes, f.p); if (!h.length) return no(0, "oubli", "package", `Le package qui contient « ${f.n} » manque.`, [], "", true); return h.some(n => (n.attrs || []).some(x => f.c.test(ck(x)))) ? ok : no(0, "relation", "package", `« ${f.n} » n'est pas dans le bon package.`, [h[0].id]); },
  deppk(m, f) { const a = hit(m.nodes, f.a).map(n => n.id), b = hit(m.nodes, f.b).map(n => n.id); if (m.edges.some(e => a.includes(e.from) && b.includes(e.to))) return ok; const i = m.edges.find(e => a.includes(e.to) && b.includes(e.from)); return i ? no(.3, "notation", "package", `La dépendance est inversée. Attendu : ${f.n}.`, [i.id], "La flèche part de celui qui a besoin de l'autre.") : no(0, "oubli", "package", `Il manque la dépendance : ${f.n}.`); }
};
C.factDg = (m, f) => (E[f.k] ? E[f.k](m, f) : null);
