/* Diagramme de séquence (système et objets) : dessin, contrôle, lecture et éditeur. */
import { C } from "../coo.js";

const { esc, norm, wrap } = C, INK = "#151515", clone = o => JSON.parse(JSON.stringify(o));
let seq = 0;
// m : {kind:"seq", mode:"dss"|"dso", parts:[{id,type:actor|system|ext|object,name}], items:[msg|frag|ref]}
// msg : {id,t:"msg",k:sync|async|ret|create|destroy,from,to,name} ; frag : {id,t:"frag",op,ops:[{g,items}]} ; ref : {id,t:"ref",name}
const each = (items, f, path) => items.forEach((x, i) => { f(x, items, i, path || []); if (x.t === "frag") x.ops.forEach((o, k) => each(o.items, f, (path || []).concat([[x, k]]))); });
const flat = m => { const r = []; each(m.items, (x, a, i, p) => r.push({ x, p })); return r; };
const part = (m, id) => m.parts.find(p => p.id === id), pn = (m, id) => { const p = part(m, id); return p ? p.name || "Sans nom" : "?"; };
const isA = p => p && (p.type === "actor" || p.type === "ext");
const LW = 27, TW = 7.55;

/* ---- Mise en page ---- */
function layout(m) {
  const P = m.parts, n = P.length, ix = id => P.findIndex(p => p.id === id), gap = Array(Math.max(0, n)).fill(m.gap || 168), F = flat(m);
  const need = (a, b, w) => { const k = b - a; let have = 0; for (let i = a; i < b; i++) have += gap[i]; if (have < w) for (let i = a; i < b; i++) gap[i] += (w - have) / k; };
  const hw = p => Math.max(56, Math.max(...wrap(p.name, 20).map(l => l.length)) * 8.6 / 2 + 14);
  F.forEach(({ x }) => { if (x.t !== "msg") return; const a = ix(x.from), b = ix(x.to); if (a < 0 || b < 0) return; const w = Math.max(...wrap(x.name, LW).map(l => l.length)) * TW + 44; if (a === b) { if (a < n - 1) need(a, a + 1, w + 28); } else need(Math.min(a, b), Math.max(a, b), w + (x.k === "create" ? hw(P[b]) : 0)); });
  for (let i = 0; i < n - 1; i++) need(i, i + 1, hw(P[i]) + hw(P[i + 1]) + 18);
  const xs = []; let x = n ? Math.max(80, hw(P[0]) + 14) : 80; P.forEach((p, i) => { xs.push(Math.round(x)); x += gap[i]; });
  const depth = Math.max(0, ...F.map(o => o.p.length + (o.x.t === "frag" ? 1 : 0))); const pad = depth * 9; xs.forEach((v, i) => (xs[i] += pad));
  let right = n ? xs[n - 1] + hw(P[n - 1]) + 16 : 400; F.forEach(({ x }) => { if (x.t === "msg" && x.from === x.to) { const i = ix(x.from); if (i >= 0) right = Math.max(right, xs[i] + 44 + Math.max(...wrap(x.name, LW).map(l => l.length)) * TW + 12); } });
  right += pad;
  const top = P.some(p => p.type === "actor") ? 96 : 46, pos = {}, born = {}, dead = {}, ev = []; let y = top + 26, num = 0; const frs = [];
  const run = (items, d) => items.forEach(x => {
    if (x.t === "frag") {
      const f = { x, d, y0: y, seps: [], ops: [] }; y += 34; x.ops.forEach((o, k) => { if (k) { f.seps.push(y - 6); y += 12; } const hasG = o.g || x.op === "alt"; f.ops.push({ y: k ? y + 6 : f.y0 + 15, k }); y += k ? 24 : hasG ? 14 : 4; if (!o.items.length) y += 26; run(o.items, d + 1); }); f.y1 = y - 4; y += 16; frs.push(f);
    } else if (x.t === "ref") { pos[x.id] = { y: y + 4, h: 46 }; y += 64; }
    else {
      const L = wrap((++num) + ".\u00a0" + (x.name || (x.k === "create" || x.k === "destroy" ? "«" + x.k + "»" : "…")), LW), st = !!x.name && (x.k === "create" || x.k === "destroy"), h = L.length * 17 + (st ? 16 : 0), self = x.from === x.to;
      if (self) { pos[x.id] = { y: y + 4, L, self, num }; ev.push([x, y + 4, y + 26]); y += Math.max(44, h + 14); }
      else { const yy = y + h + 2; pos[x.id] = { y: yy, L, num, st }; ev.push([x, yy, yy]); if (x.k === "create") { born[x.to] = yy; y = yy + 44; } else y = yy + 20; if (x.k === "destroy") { dead[x.to] = yy; y += 8; } }
    }
  });
  run(m.items, 0); const H = y + 18;
  // zones d'activation
  const act = []; P.forEach((p, i) => { if (p.type === "actor") return; let cur = null; const E = ev.filter(e => e[0].from === p.id || e[0].to === p.id); E.forEach((e, k) => { const inn = e[0].to === p.id && e[0].from !== p.id && e[0].k !== "ret" && e[0].k !== "destroy" && e[0].k !== "create"; if (!cur) { if (inn || (e[0].from === p.id && (e[0].k !== "ret"))) cur = { i, a: e[1], b: e[2] + 16 }; } else cur.b = Math.max(cur.b, e[2] + (e[0].from === p.id && e[0].k === "ret" ? 0 : 12)); const nx = E[k + 1]; if (cur && (!nx || (e[0].k === "ret" && e[0].from === p.id && nx[0].from !== p.id))) { act.push(cur); cur = null; } }); if (dead[p.id]) act.forEach(a => { if (a.i === i) a.b = Math.min(a.b, dead[p.id]); }); });
  return { xs, ix, W: Math.max(right, 360), H: Math.max(H, 220), pos, frs, act, born, dead, top, hw };
}
const bx = (T, k, c) => T.map((t, i) => `<text class="${c || ""}" x="${k[0]}" y="${k[1] + i * 17}" style="text-anchor:${k[2]}">${esc(t)}</text>`).join("");
function head(p, x, y, g, cls, dso) {
  const L = wrap(p.name || "Sans nom", 20), at = `class="nd pt ${p.type} ${cls}" data-id="${esc(p.id)}" transform="translate(${x} ${y})"`;
  if (p.type === "actor") return `<g ${at}><rect class="hit" x="-45" y="-82" width="90" height="82"/><circle cx="0" cy="-70" r="9"/><path d="M0 -61v23M-15 -52h30M0 -38l-12 15M0 -38l12 15"/>${bx(L, [0, -6, "middle"])}</g>`;
  const w = g.hw(p) * 2, h = (p.type === "ext" ? 20 : 8) + L.length * 17 + 6;
  return `<g ${at}><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}"/>${p.type === "ext" ? `<text class="st" y="${-h + 15}">«Actor»</text>` : ""}${bx(L, [0, -h + (p.type === "ext" ? 32 : 19), "middle"], p.type === "object" ? "u b" : "b")}</g>`;
}
function draw(m, o) {
  o = o || {}; const u = "s" + (++seq), g = layout(m), X = id => g.xs[g.ix(id)], F = flat(m);
  const vis = id => !o.visible || o.visible.has(id), cl = id => (o.fresh && o.fresh.has(id) ? "fresh " : "") + (o.bad && o.bad.has(id) ? "bad " : "") + (o.sel === id ? "sel " : "") + (o.src === id ? "src " : "");
  const seen = F.filter(z => vis(z.x.id) && z.x.t === "msg"), H = g.H;
  let s = "", gt = "";
  g.frs.slice().sort((a, b) => a.d - b.d).forEach(f => {
    if (!vis(f.x.id)) return; const inn = 6 + f.d * 9, ws = f.x.op.length * 9 + 26;
    const used = []; each([f.x], x => { if (x.t === "msg") { used.push(g.ix(x.from), g.ix(x.to)); } if (x.t === "ref") used.push(0, m.parts.length - 1); }); const ok = used.filter(i => i >= 0), depthIn = (x => { let k = 0; each([x], (y, a, i, p) => (k = Math.max(k, p.length + (y.t === "frag" ? 1 : 0)))); return k; })(f.x) * 9;
    let x0 = ok.length ? g.xs[Math.min(...ok)] - 46 - depthIn : inn, x1 = ok.length ? g.xs[Math.max(...ok)] + 34 + depthIn : g.W - inn; each([f.x], x => { if (x.k === "create") x1 = Math.max(x1, X(x.to) + g.hw(part(m, x.to)) + 12); }); each([f.x], x => { if (x.t === "msg" && x.from === x.to) x1 = Math.max(x1, X(x.from) + 46 + Math.max(...g.pos[x.id].L.map(l => l.length)) * TW + depthIn); }); const gl = Math.max(...f.x.ops.map(q => (q.g || "").length)) * TW + ws + 34; x0 = Math.max(4, x0); x1 = Math.max(x1, x0 + gl); x1 = Math.min(g.W - 4, x1); if (x1 - x0 < gl) x0 = Math.max(4, x1 - gl);
    s += `<g class="nd frg ${cl(f.x.id)}" data-id="${esc(f.x.id)}"><rect class="fb" x="${x0}" y="${f.y0}" width="${x1 - x0}" height="${f.y1 - f.y0}"/><path class="tag" d="M${x0} ${f.y0}h${ws}v14l-9 9H${x0}Z"/><text class="b" x="${x0 + ws / 2 - 3}" y="${f.y0 + 17}">${esc(f.x.op)}</text></g>`;
    f.seps.forEach(y => (s += `<path class="ln sep" d="M${x0} ${y}H${x1}" stroke-dasharray="7 5"/>`));
    f.ops.forEach(q => { const id = f.x.id + "#" + q.k, t = f.x.ops[q.k].g; if (o.edit) s += `<g class="nd opd ${cl(id)}" data-id="${esc(id)}"><rect class="hit" x="${q.k ? x0 : x0 + ws}" y="${q.y - 16}" width="${x1 - x0 - (q.k ? 0 : ws)}" height="32"/><text class="b" style="text-anchor:start" x="${q.k ? x0 + 12 : x0 + ws + 10}" y="${q.y + 3}">[${esc(t || "condition ?")}]</text></g>`; else if (t) gt += `<text class="b" style="text-anchor:start" x="${q.k ? x0 + 12 : x0 + ws + 10}" y="${q.y + 3}">[${esc(t)}]</text>`; });
  });
  // lignes de vie sous les cadres
  const P0 = m.parts.map((p, i) => { if (!vis(p.id)) return ""; const y0 = g.born[p.id] ? g.born[p.id] + 20 : g.top, y1 = g.dead[p.id] || H - 6; return `<path class="life" d="M${g.xs[i]} ${y0}V${y1}"/>`; }).join("");
  const bars = g.act.filter(a => vis(m.parts[a.i].id) && seen.some(z => (z.x.from === m.parts[a.i].id || z.x.to === m.parts[a.i].id) && g.pos[z.x.id].y >= a.a - 1 && g.pos[z.x.id].y <= a.b)).map(a => `<rect class="abar" x="${g.xs[a.i] - 6}" y="${a.a}" width="12" height="${Math.max(18, a.b - a.a)}"/>`).join("");
  let ms = ""; const has = (id, y) => g.act.some(a => m.parts[a.i].id === id && y >= a.a - 1 && y <= a.b + 1);
  F.forEach(({ x }) => {
    if (!vis(x.id)) return; const q = g.pos[x.id];
    if (x.t === "ref") { const x0 = g.xs[0] - 50, x1 = g.xs[g.xs.length - 1] + 50; ms += `<g class="nd refb ${cl(x.id)}" data-id="${esc(x.id)}"><rect x="${x0}" y="${q.y}" width="${x1 - x0}" height="${q.h}"/><path class="tag" d="M${x0} ${q.y}h48v14l-9 9H${x0}Z"/><text class="b" x="${x0 + 21}" y="${q.y + 17}">ref</text><text x="${(x0 + x1) / 2}" y="${q.y + 30}">${esc(x.name)}</text></g>`; return; }
    if (x.t !== "msg" || g.ix(x.from) < 0 || g.ix(x.to) < 0) return;
    const a = X(x.from), b = X(x.to), ret = x.k === "ret", open = ret || x.k === "async", mk = `marker-end="url(#${open ? "o" : "f"}${u})"`, da = ret ? 'stroke-dasharray="7 5"' : "";
    let d, t;
    if (q.self) { const k = has(x.from, q.y) ? 6 : 0; d = `M${a + k} ${q.y}H${a + 34}V${q.y + 22}H${a + k + 1}`; t = bx(q.L, [a + 42, q.y + 6, "start"]); }
    else { const s = Math.sign(b - a), ka = has(x.from, q.y) ? 6 : 0, kb = has(x.to, q.y) ? 6 : 0, bb = x.k === "create" ? b - s * g.hw(part(m, x.to)) : b - s * kb; d = `M${a + s * ka} ${q.y}H${bb - s}`; const mid = (a + bb) / 2, st = q.st ? `<text class="st" x="${mid}" y="${q.y - q.L.length * 17 - 6}">«${x.k}»</text>` : ""; t = st + bx(q.L, [mid, q.y - 6 - (q.L.length - 1) * 17, "middle"]); if (x.k === "destroy") t += `<path class="kx" d="M${b - 10} ${q.y - 10}l20 20M${b + 10} ${q.y - 10}l-20 20"/>`; }
    ms += `<g class="ed ${cl(x.id)}" data-id="${esc(x.id)}"><path class="hit" d="${d}"/><path class="ln" d="${d}" ${da} ${mk}/>${t}</g>`;
  });
  const hd = m.parts.map((p, i) => vis(p.id) ? head(p, g.xs[i], g.born[p.id] ? g.born[p.id] + 18 : g.top, g, cl(p.id)) : "").join("");
  return `<svg class="uml seq" viewBox="0 0 ${g.W} ${H}" style="min-width:${Math.round(g.W * .76)}px;max-width:${Math.round(g.W * 1.1)}px" ${o.edit ? 'role="group"' : 'role="img"'} aria-label="${esc(o.label || describe(m))}"><defs>
<marker id="o${u}" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L11 6L1 11" fill="none" stroke="${INK}" stroke-width="1.7"/></marker>
<marker id="f${u}" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L11 6L1 11Z" fill="${INK}" stroke="${INK}"/></marker></defs>${P0}${s}${bars}${gt}${ms}${hd}</svg>`;
}

/* ---- Lecture ---- */
function read(m, x) {
  if (x.t === "ref") return `Ici se déroule l'interaction « ${x.name} », décrite ailleurs.`;
  if (x.t === "frag") { const g = x.ops.map(o => o.g || "?"); return { alt: `Un seul de ces cas se produit : ${g.join(" ; ")}.`, opt: `Seulement si ${g[0]}.`, loop: `Se répète${g[0] === "?" ? "" : ` (${g[0]})`}.`, par: "Ces suites se déroulent en parallèle." }[x.op] || x.op; }
  const a = pn(m, x.from), b = pn(m, x.to);
  if (x.from === x.to) return `${a} réalise une action interne : ${x.name}.`;
  return { ret: `${a} répond à ${b} : ${x.name}.`, async: `${a} envoie à ${b}, sans attendre : ${x.name}.`, create: `${a} crée ${b}.`, destroy: `${a} détruit ${b}.` }[x.k] || `${a} demande à ${b} : ${x.name}.`;
}
const describe = m => "Diagramme de séquence. " + flat(m).map(z => read(m, z.x)).join(" ");

/* ---- Contrôle ---- */
function check(m) {
  const out = [], add = (lvl, ids, msg, concept, cat) => out.push({ lvl, ids, msg, concept, cat: cat || "notation" }), F = flat(m), M = F.filter(z => z.x.t === "msg").map(z => z.x), dso = m.mode === "dso", T = t => m.parts.filter(p => p.type === t);
  if (!m.parts.length) return out;
  const first = M[0];
  if (!dso) {
    if (!T("actor").length && !T("ext").length) add("err", [], "Il manque l'acteur principal, à gauche.", "dss", "acteur");
    if (!T("system").length) add("err", [], "Il manque le système, vu comme un seul objet.", "dss");
    if (T("system").length > 1) add("err", T("system").map(p => p.id), "Le système est représenté par une seule ligne de vie : c'est une boîte noire (p. 6).", "dss");
    if (T("object").length) add("err", T("object").map(p => p.id), "Un objet interne apparaît. En séquence système, le système reste une boîte noire. Les objets viennent au chapitre 4.", "dss", "diagramme");
    if (first && !isA(part(m, first.from))) add("warn", [first.id], "Le scénario commence normalement par l'acteur principal, qui déclenche le cas.", "message");
    if (m.parts[0] && m.parts[0].type !== "actor" && T("actor").length) add("warn", [m.parts[0].id], "L'acteur principal se place à gauche (p. 6).", "dss");
  } else {
    if (T("object").length < 2) add("err", [], "Une séquence objet montre au moins deux objets internes qui s'échangent des messages.", "dso");
    T("object").forEach(p => { if (!/:\s*\S/.test(p.name)) add("warn", [p.id], `« ${p.name} » : un objet se note obj:Classe, ou :Classe s'il est anonyme (p. 11).`, "objetvie"); });
    if (T("system").length) add("warn", T("system").map(p => p.id), "Le chapitre 4 remplace la boîte noire « Système » par les objets qui font vraiment le travail.", "dso", "diagramme");
  }
  M.forEach(x => {
    const a = part(m, x.from), b = part(m, x.to); if (!a || !b) return;
    if (!x.name && x.k !== "create" && x.k !== "destroy") add("err", [x.id], `Un message de ${a.name} vers ${b.name} n'a pas de texte.`, "message");
    if (a !== b && isA(a) && isA(b)) add("err", [x.id], `Message direct entre ${a.name} et ${b.name} : le cours l'interdit (p. 8). On ne montre que les échanges avec le système.`, "message");
    if (a === b && a.type === "actor") add("warn", [x.id], `${a.name} s'envoie un message à lui-même. Une action interne se place sur le système, pas sur l'acteur.`, "message");
    if (a === b && x.k === "ret") add("err", [x.id], "Un retour part de celui qui a répondu vers celui qui a demandé, jamais vers soi-même.", "retour");
    if (dso && !isA(b) && (x.k === "sync" || x.k === "async") && x.name && !/\(.*\)/.test(x.name)) add("warn", [x.id], `« ${x.name} » : entre objets, un message est un appel d'opération, avec des parenthèses (p. 13).`, "operation");
    if (dso && x.k === "create" && b.type !== "object") add("err", [x.id], "On ne crée que des objets.", "creation");
  });
  // retours sans demande, vie des objets
  const born = {}, dead = {}; let asked = new Set();
  M.forEach(x => { if (x.k === "create") { if (M.slice(0, M.indexOf(x)).some(y => y.from === x.to || y.to === x.to)) add("err", [x.id], `${pn(m, x.to)} reçoit un message avant d'être créé.`, "creation"); born[x.to] = 1; } if (dead[x.from] || dead[x.to]) add("err", [x.id], `${pn(m, dead[x.to] ? x.to : x.from)} est déjà détruit. Il ne peut plus participer.`, "creation"); if (x.k === "destroy") dead[x.to] = 1; if (x.k === "ret") { if (!asked.has(x.to + ">" + x.from) && x.from !== x.to && !isA(part(m, x.to))) add("warn", [x.id], `Ce retour vers ${pn(m, x.to)} ne répond à aucune demande placée avant.`, "retour"); } else asked.add(x.from + ">" + x.to); });
  F.forEach(({ x }) => { if (x.t !== "frag") return; const n = x.ops.length;
    if (x.op === "alt" && n < 2) add("err", [x.id], "Un alt compare au moins deux cas. Avec un seul cas, c'est un opt.", "alt"); if (x.op === "opt" && n > 1) add("err", [x.id], "Un opt n'a qu'un seul cas : « si… alors ». Pour « sinon », utilise alt.", "opt");
    x.ops.forEach((o, k) => { if (!o.g && x.op !== "par") add(x.op === "loop" ? "warn" : "err", [x.id], x.op === "loop" ? "Ce loop n'a ni condition ni nombre : le cours le lit comme une boucle infinie (p. 14)." : `Un cas du fragment ${x.op} n'a pas de condition de garde entre crochets.`, x.op === "loop" ? "loop" : x.op); if (!o.items.length) add("warn", [x.id], `Un cas du fragment ${x.op} est vide.`, x.op); }); });
  m.parts.forEach(p => { if (M.length && !M.some(x => x.from === p.id || x.to === p.id)) add("warn", [p.id], `${p.name || "Un participant"} n'échange aucun message.`, "message"); });
  return out;
}
const KT = { sync: "message", async: "message asynchrone", ret: "retour", create: "«create»", destroy: "«destroy»" };
function serialize(m) {
  let n = 0; const L = ["Diagramme de séquence " + (m.mode === "dso" ? "objet (conception)" : "système (analyse)"), "Participants, de gauche à droite : " + m.parts.map(p => `${p.name} (${{ actor: "acteur humain", ext: "acteur externe ou secondaire", system: "système", object: "objet" }[p.type]})`).join(", ")];
  const go = (it, d) => it.forEach(x => { const s = "  ".repeat(d); if (x.t === "ref") L.push(s + "ref " + x.name); else if (x.t === "frag") { x.ops.forEach((o, k) => { L.push(s + (k ? "sinon" : x.op) + ` [${o.g || ""}]`); go(o.items, d + 1); }); L.push(s + "fin " + x.op); } else L.push(`${s}${++n}. ${pn(m, x.from)} --> ${pn(m, x.to)} ${x.from === x.to ? "(réflexif)" : `(${KT[x.k]})`} : ${x.name || ""}`); });
  go(m.items, 0); return L.join("\n");
}

/* ---- Éditeur ---- */
const empty = mode => ({ kind: "seq", mode: mode || "dss", parts: [], items: [] });
function editor(host, model, o) {
  o = Object.assign({ live: true, onChange() {}, mode: "dss" }, o || {}); let m = clone(model && model.parts ? model : empty(o.mode)); const dso = m.mode === "dso", u = "q" + (++seq);
  let sel = null, tool = null, src = null, undo = [], redo = [], bad = new Set(), burst = 0;
  const TOOLS = dso ? [["sync", "Message synchrone"], ["async", "Asynchrone"], ["ret", "Retour"], ["self", "Vers soi-même"], ["create", "«create»"], ["destroy", "«destroy»"]] : [["sync", "Message"], ["ret", "Retour"], ["self", "Action interne"]];
  host.innerHTML = `<div class="ed-box"><div class="tb" role="toolbar" aria-label="Ajouter un participant"><span class="tl">Ajouter</span><button data-p="actor">Acteur</button>${dso ? '<button data-p="object">Objet</button>' : '<button data-p="system">Système</button>'}<button data-p="ext">Acteur externe</button></div>
<div class="tb" role="toolbar" aria-label="Ajouter un message"><span class="tl">Message</span>${TOOLS.map(t => `<button data-t="${t[0]}">${t[1]}</button>`).join("")}</div>
<div class="tb" role="toolbar" aria-label="Ajouter un fragment"><span class="tl">Fragment</span>${["alt", "opt", "loop", "ref"].map(t => `<button data-f="${t}">${t}</button>`).join("")}<span class="sp"></span><button data-a="undo">Annuler</button><button data-a="redo">Rétablir</button></div>
<div class="insp"></div><p class="sm mut where"></p><div class="cv"></div>
<details class="alt"><summary>Ajouter un message sans la souris</summary><form class="relform"><label>De<select name="f"></select></label><label>Type<select name="r">${TOOLS.filter(t => t[0] !== "self").map(t => `<option value="${t[0]}">${t[1]}</option>`).join("")}</select></label><label>Vers<select name="t"></select></label><button class="btn k">Ajouter</button></form></details><div class="reads"></div><div class="chk" aria-live="polite"></div></div>`;
  const $ = s => host.querySelector(s), cv = $(".cv"), nid = () => "m" + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
  const push = () => { undo.push(JSON.stringify(m)); if (undo.length > 60) undo.shift(); redo = []; }, commit = k => { bad.clear(); render(k); o.onChange(clone(m)); };
  const loc = id => { let r = null; each(m.items, (x, a, i, p) => { if (x.id === id) r = { x, a, i, p }; }); return r; };
  const target = () => { if (!sel) return null; if (sel.includes("#")) { const [f, k] = sel.split("#"), l = loc(f); return l ? { a: l.x.ops[+k].items, i: l.x.ops[+k].items.length, g: l.x.ops[+k].g, op: l.x.op } : null; } const l = loc(sel); return l ? { a: l.a, i: l.i + 1, l } : null; };
  const insert = x => { push(); const t = target() || { a: m.items, i: m.items.length }; t.a.splice(t.i, 0, x); };
  const pick = id => {
    const p = part(m, id);
    if (tool) { if (!p) return; if (tool === "self") return addMsg("self", id, id); if (!src) { src = id; return render(); } return addMsg(tool, src, id); }
    sel = sel === id ? null : id; burst = 0; render();
  };
  function addMsg(k, a, b) { const x = { id: nid(), t: "msg", k: k === "self" ? "sync" : k, from: a, to: b, name: "" }; insert(x); src = null; tool = null; sel = x.id; burst = x.id; commit(); const i = $('.insp [data-k="name"]'); if (i) i.focus({ preventScroll: true }); }
  const F = (k, l, v, ph) => `<label class="fi wide">${l}<input data-k="${k}" value="${esc(v || "")}" placeholder="${esc(ph || "")}" autocomplete="off" maxlength="110"></label>`;
  const SEL = (k, l, v, opts) => `<label class="fi">${l}<select data-k="${k}">${opts.map(z => `<option value="${esc(z[0])}" ${z[0] === v ? "selected" : ""}>${esc(z[1])}</option>`).join("")}</select></label>`;
  const MV = '<button class="btn o" data-a="up">Monter</button><button class="btn o" data-a="down">Descendre</button>', DEL = '<button class="btn o" data-a="del">Supprimer</button>';
  function insp() {
    const p = part(m, sel), op = sel && sel.includes("#"), l = sel && !p && loc(op ? sel.split("#")[0] : sel); let h;
    if (tool) h = `<p>${tool === "self" ? "Choisis le participant qui agit." : src ? `De ${esc(pn(m, src))}. Choisis maintenant celui qui reçoit.` : tool === "ret" ? "Choisis d'abord celui qui répond." : "Choisis d'abord celui qui envoie."}</p><button class="btn o" data-a="cancel">Arrêter</button>`;
    else if (p) h = F("name", "Nom du participant", p.name, p.type === "object" ? "p:Panier" : "") + `<button class="btn o" data-a="left">Vers la gauche</button><button class="btn o" data-a="right">Vers la droite</button>` + DEL;
    else if (l && l.x.t === "msg") h = F("name", l.x.k === "ret" ? "Information renvoyée" : dso ? "Opération" : "Texte du message", l.x.name, dso && l.x.k !== "ret" ? "calculerTotal()" : "") + SEL("from", "De", l.x.from, m.parts.map(q => [q.id, q.name])) + SEL("to", "Vers", l.x.to, m.parts.map(q => [q.id, q.name])) + SEL("k", "Type", l.x.k, TOOLS.filter(t => t[0] !== "self")) + MV + DEL;
    else if (l && l.x.t === "ref") h = F("name", "Interaction référencée", l.x.name, "Authentification") + MV + DEL;
    else if (l) { const k = op ? +sel.split("#")[1] : 0; h = (op ? F("g", l.x.op === "loop" ? "Condition ou nombre de tours" : `Condition du cas ${k + 1}`, l.x.ops[k].g, l.x.op === "loop" ? "Tant que…, ou 1, 3" : "Place disponible") : l.x.ops.map((q, j) => F("g" + j, l.x.op === "loop" ? "Condition ou nombre de tours" : `Condition du cas ${j + 1}`, q.g)).join("")) + (l.x.op === "alt" ? '<button class="btn o" data-a="addop">Ajouter un cas</button>' : "") + (op && l.x.ops.length > 1 ? '<button class="btn o" data-a="delop">Supprimer ce cas</button>' : "") + (op ? '<button class="btn o" data-a="out">Continuer après le bloc</button>' : MV + DEL); }
    else h = `<p>${m.parts.length ? "Touche un élément pour le modifier." : o.live ? (dso ? "Commence par l'acteur, puis les objets. Un objet se note obj:Classe." : "Commence par l'acteur principal à gauche, puis le système.") : "Ajoute les participants."}</p>`;
    C.steady(cv, () => ($(".insp").innerHTML = h));
  }
  function render(keep) {
    const act = document.activeElement, fid = act && cv.contains(act) ? act.dataset.id : null, sx = cv.scrollLeft;
    cv.innerHTML = draw(m, { sel, src, bad, edit: true, label: "Zone de dessin" }); cv.scrollLeft = sx;
    cv.querySelectorAll("[data-id]").forEach(g => { const id = g.dataset.id, l = loc(id.split("#")[0]); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", part(m, id) ? pn(m, id) : id.includes("#") ? "Cas " + (+id.split("#")[1] + 1) + " du fragment " + l.x.op : o.live ? read(m, l.x) : l.x.name || l.x.op || "Message"); });
    if (fid) { const g = cv.querySelector(`[data-id="${CSS.escape(fid)}"]`); if (g) g.focus({ preventScroll: true }); }
    host.querySelectorAll("[data-t]").forEach(b => b.setAttribute("aria-pressed", String(tool === b.dataset.t)));
    $('[data-a="undo"]').disabled = !undo.length; $('[data-a="redo"]').disabled = !redo.length;
    const t = target(); $(".where").textContent = m.items.length ? "Le prochain élément sera ajouté " + (t && t.op ? `dans le cas [${t.g || "?"}] du fragment ${t.op}.` : t && t.i < t.a.length ? "juste après l'élément sélectionné." : t && t.l && t.l.p.length ? `à la suite, dans le fragment ${t.l.p[t.l.p.length - 1][0].op}.` : "à la fin.") : "";
    const opts = m.parts.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join(""); host.querySelectorAll(".relform select").forEach(x => { if (x.name !== "r") { const v = x.value; x.innerHTML = opts; if (part(m, v)) x.value = v; } });
    if (!keep) insp();
    const L = flat(m); $(".reads").innerHTML = o.live && L.length ? `<h4>Ton scénario, lu en français</h4><ul>${L.map(z => `<li><button data-sel="${esc(z.x.id)}" style="padding-left:${z.p.length * 18}px">${z.x.t === "frag" ? "<b>" + esc(z.x.op) + " :</b> " : ""}${esc(read(m, z.x))}</button></li>`).join("")}</ul>` : "";
    const c = o.live ? check(m) : []; $(".chk").innerHTML = o.live && m.parts.length ? `<h4>Contrôle de la notation</h4>${c.length ? `<ul>${c.map((x, i) => `<li class="${x.lvl}"><button data-chk="${i}"><b>${x.lvl === "err" ? "✕ Erreur" : "! À vérifier"}</b> ${esc(x.msg)}</button></li>`).join("")}</ul>` : '<p class="okl"><b>✓ Notation correcte.</b> Cela ne dit pas encore si ton diagramme répond à l\'énoncé.</p>'}` : "";
  }
  function move(d) {
    const l = loc(sel); if (!l) return; push(); const { a, i, x, p } = l, up = d < 0, nb = a[i + d];
    a.splice(i, 1);
    if (nb && nb.t === "frag") { const q = nb.ops[up ? nb.ops.length - 1 : 0].items; up ? q.push(x) : q.unshift(x); }
    else if (nb) a.splice(i + d, 0, x);
    else if (p.length) { const [f, k] = p[p.length - 1], par = loc(f.id), nx = f.ops[k + d]; if (nx) up ? nx.items.push(x) : nx.items.unshift(x); else par.a.splice(up ? par.i : par.i + 1, 0, x); }
    else a.splice(i, 0, x);
    commit();
  }
  function del() { push(); if (part(m, sel)) { const id = sel, go = it => it.filter(x => { if (x.t === "frag") x.ops.forEach(o => (o.items = go(o.items))); return !(x.t === "msg" && (x.from === id || x.to === id)); }); m.parts = m.parts.filter(p => p.id !== id); m.items = go(m.items); sel = null; } else { const l = loc(sel); if (l) { l.a.splice(l.i, 1); sel = l.a[l.i - 1] ? l.a[l.i - 1].id : l.p.length ? l.p[l.p.length - 1][0].id + "#" + l.p[l.p.length - 1][1] : null; } } commit(); }
  host.addEventListener("submit", ev => { ev.preventDefault(); const f = ev.target.elements; if (f.f && f.f.value && f.t.value) addMsg(f.r.value, f.f.value, f.t.value); });
  host.addEventListener("input", ev => {
    const k = ev.target.dataset.k; if (!k || !sel) return; if (burst !== sel) { push(); burst = sel; } const p = part(m, sel), v = ev.target.value;
    if (p) p.name = v; else { const l = loc(sel.split("#")[0]); if (!l) return; if (k[0] === "g") l.x.ops[k === "g" ? +sel.split("#")[1] : +k.slice(1)].g = v; else l.x[k] = v; } commit(true);
  });
  host.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return; const D = b.dataset;
    if (D.p) { push(); const n = m.parts.filter(p => p.type === D.p).length, p = { id: nid(), type: D.p, name: { actor: "Acteur", system: "Système", ext: "Système externe", object: "obj:Classe" }[D.p] + (n ? " " + (n + 1) : "") }; const e = m.parts.findIndex(q => q.type === "ext"); D.p !== "ext" && e >= 0 ? m.parts.splice(e, 0, p) : m.parts.push(p); tool = src = null; sel = p.id; burst = p.id; commit(); const i = $(".insp input"); if (i) { i.focus({ preventScroll: true }); i.select(); } return; }
    if (D.t) { tool = tool === D.t ? null : D.t; src = null; return render(); }
    if (D.f) { const x = D.f === "ref" ? { id: nid(), t: "ref", name: "Authentification" } : { id: nid(), t: "frag", op: D.f, ops: D.f === "alt" ? [{ g: "", items: [] }, { g: "", items: [] }] : [{ g: "", items: [] }] }; insert(x); tool = src = null; sel = D.f === "ref" ? x.id : x.id + "#0"; burst = sel; commit(); const i = $(".insp input"); if (i) i.focus({ preventScroll: true }); return; }
    if (D.sel) { sel = D.sel; tool = src = null; burst = 0; return render(); }
    if (D.chk) { const x = check(m)[+D.chk]; bad = new Set(x ? x.ids : []); return render(); }
    const shift = d => { const i = m.parts.findIndex(p => p.id === sel); if (m.parts[i + d]) { push(); [m.parts[i], m.parts[i + d]] = [m.parts[i + d], m.parts[i]]; commit(); } };
    switch (D.a) {
      case "cancel": tool = src = null; return render(); case "del": return del(); case "up": return move(-1); case "down": return move(1); case "left": return shift(-1); case "right": return shift(1);
      case "addop": { push(); const l = loc(sel.split("#")[0]); l.x.ops.push({ g: "", items: [] }); sel = l.x.id + "#" + (l.x.ops.length - 1); return commit(); }
      case "delop": { push(); const [f, k] = sel.split("#"), l = loc(f); l.x.ops.splice(+k, 1); sel = f; return commit(); }
      case "out": sel = sel.split("#")[0]; burst = 0; return render();
      case "undo": if (undo.length) { redo.push(JSON.stringify(m)); m = JSON.parse(undo.pop()); sel = src = null; burst = 0; commit(); } return;
      case "redo": if (redo.length) { undo.push(JSON.stringify(m)); m = JSON.parse(redo.pop()); sel = src = null; burst = 0; commit(); } return;
    }
  });
  cv.addEventListener("click", ev => { const g = ev.target.closest("[data-id]"); if (g) return pick(g.dataset.id); if (tool) { const s = cv.querySelector("svg"), r = s.getBoundingClientRect(), x = (ev.clientX - r.left) * s.viewBox.baseVal.width / r.width, L = layout(m); let b = -1, d = 60; L.xs.forEach((v, i) => { if (Math.abs(v - x) < d) { d = Math.abs(v - x); b = i; } }); if (b >= 0) pick(m.parts[b].id); } });
  cv.addEventListener("keydown", ev => { const g = ev.target.closest("[data-id]"); if (!g) return; if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(g.dataset.id); } else if (ev.key === "Delete" && !g.dataset.id.includes("#")) { sel = g.dataset.id; del(); } });
  render(); return { get: () => clone(m) };
}

/* ---- Écriture compacte ----
   1re ligne : participants "C=Client* ; S=Système ; B=«Banque» ; p=p:Panier"  (* acteur, « » acteur externe, ":" objet)
   puis "C > S : texte", "S --> C : texte", "S : action interne", "A ->> B : async", "A create B", "A destroy B",
   "alt garde", "else garde", "opt garde", "loop garde", "end", "ref Nom" */
C.seq = (src, mode, o) => {
  const m = Object.assign({ kind: "seq", mode: mode || "dss", parts: [], items: [] }, o || {}), L = src.trim().split("\n").map(s => s.trim()).filter(Boolean); let n = 0; const id = () => "m" + (++n);
  L.shift().split(";").map(s => s.trim()).filter(Boolean).forEach(s => { const r = /^(\w+)=(.+)$/.exec(s); let nm = r[2], t = "system"; if (/\*$/.test(nm)) { t = "actor"; nm = nm.slice(0, -1); } else if (/^«/.test(nm)) { t = "ext"; nm = nm.replace(/[«»]/g, "").trim(); } else if (/:/.test(nm) && m.mode === "dso") t = "object"; m.parts.push({ id: r[1], type: t, name: nm }); });
  const st = [m.items], top = () => st[st.length - 1], ck = i => { if (!part(m, i)) throw new Error("participant " + i); return i; };
  L.forEach(l => {
    let r; if ((r = /^(alt|opt|loop|par)\b\s*(.*)$/.exec(l))) { const f = { id: id(), t: "frag", op: r[1], ops: [{ g: r[2], items: [] }] }; top().push(f); st.push(f.ops[0].items); f.p = 1; st.f = (st.f || []).concat(f); return; }
    if ((r = /^else\b\s*(.*)$/.exec(l))) { const f = st.f[st.f.length - 1], q = { g: r[1], items: [] }; f.ops.push(q); st[st.length - 1] = q.items; return; }
    if (l === "end") { st.pop(); delete st.f.pop().p; return; } if ((r = /^ref (.+)$/.exec(l))) { top().push({ id: id(), t: "ref", name: r[1] }); return; }
    if ((r = /^(\w+) (create|destroy) (\w+)(?: : (.*))?$/.exec(l))) { top().push({ id: id(), t: "msg", k: r[2], from: ck(r[1]), to: ck(r[3]), name: r[4] || "" }); return; }
    if ((r = /^(\w+) (>|-->|->>) (\w+) : (.+)$/.exec(l))) { top().push({ id: id(), t: "msg", k: { ">": "sync", "-->": "ret", "->>": "async" }[r[2]], from: ck(r[1]), to: ck(r[3]), name: r[4] }); return; }
    if ((r = /^(\w+) : (.+)$/.exec(l))) { top().push({ id: id(), t: "msg", k: "sync", from: ck(r[1]), to: r[1], name: r[2] }); return; } throw new Error("seq " + l);
  }); if (st.length !== 1) throw new Error("fragment non fermé " + src); return m;
};
C.sq = { draw, check, serialize, read, describe, editor, empty, flat, layout, part };

/* ---- Aiguillage commun à tous les diagrammes ---- */
const eng = k => (k === "seq" ? C.sq : k && k !== "dcu" ? C.graph : C.uml), dcuDraw = C.uml.draw;
C.dg = {
  draw: (m, o) => (m.kind ? eng(m.kind).draw(m, o) : dcuDraw(m, o)), check: m => eng(m.kind).check(m), serialize: m => eng(m.kind).serialize(m), read: (m, e) => eng(m.kind).read(m, e),
  editor: (host, kind, a, o) => (kind === "dcu" ? C.uml.editor(host, a, o) : kind === "dss" || kind === "dso" ? C.sq.editor(host, a, Object.assign({ mode: kind }, o)) : C.graph.editor(host, a, Object.assign({ kind }, o))),
  ids: m => m.kind === "seq" ? m.parts.map(p => p.id).concat(flat(m).map(z => z.x.id)) : (m.kind ? (m.lanes && m.lanes.length ? ["lanes"] : []) : ["frame"]).concat(m.nodes.map(n => n.id), m.edges.map(e => e.id)),
  size: m => !m ? 0 : m.kind === "seq" ? flat(m).length : m.nodes.length, player: C.uml.player,
  // étapes automatiques : "id,id : texte" par ligne ; les ids "a-b" désignent une suite
  steps: (m, txt) => { const all = C.dg.ids(m), used = new Set(); const S = txt.trim().split("\n").map(l => { const k = l.indexOf(" : "), add = []; l.slice(0, k).split(",").map(s => s.trim()).filter(Boolean).forEach(s => { const r = /^(\w+)\.\.(\w+)$/.exec(s); if (r) { const a = all.indexOf(r[1]), b = all.indexOf(r[2]); if (a < 0 || b < 0) throw new Error("étape " + s); add.push(...all.slice(a, b + 1)); } else { if (!all.includes(s)) throw new Error("étape " + s + " / " + all.join()); add.push(s); } }); add.forEach(x => used.add(x)); return { add, t: l.slice(k + 3) }; });
    // relations dont les deux bouts viennent d'apparaître
    if (m.kind !== "seq") { const seen = new Set(); S.forEach(s => { s.add.forEach(x => seen.add(x)); m.edges.forEach(e => { if (!used.has(e.id) && seen.has(e.from) && seen.has(e.to) && (!e.ac || seen.has(e.ac))) { used.add(e.id); s.add.push(e.id); } }); }); }
    const rest = all.filter(x => !used.has(x)); if (rest.length) S[S.length - 1].add.push(...rest); return S; }
};
C.dgLabel = { dcu: "Cas d'utilisation", dss: "Séquence système", act: "Activités", cls: "Classes", obj: "Objets", pkg: "Package", dso: "Séquence objet" };
