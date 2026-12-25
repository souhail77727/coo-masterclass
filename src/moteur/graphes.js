/* Diagrammes en graphe : activités, classes, objets, packages. Dessin, contrôle, lecture et éditeur commun. */
import { C } from "../coo.js";

const { esc, norm } = C;
let seq = 0;
const INK = "#151515", clone = o => JSON.parse(JSON.stringify(o));
const wrap = (t, max) => { const out = []; let l = ""; String(t || "").split(/\s+/).forEach(w => { if ((l + " " + w).trim().length > max && l) { out.push(l); l = w; } else l = (l + " " + w).trim(); }); if (l) out.push(l); return out.length ? out : [""]; };
const BOX = { class: 1, object: 1, package: 1 };
C.wrap = wrap;

/* ---- Tailles ---- */
const tw = (s, k) => String(s).length * (k || 7.7);
function size(n) {
  switch (n.type) {
    case "init": return { w: 26, h: 26 };
    case "end": case "flow": return { w: 30, h: 30 };
    case "fork": case "join": return { w: n.w || 220, h: 8 };
    case "merge": return { w: 46, h: 46 };
    case "dec": { const k = wrap(n.name, 17).length; return { w: n.name ? 196 : 60, h: n.name ? 58 + k * 17 : 46 }; }
    case "act": return { w: 186, h: 26 + wrap(n.name, 22).length * 18 };
    case "package": { const L = n.attrs || []; return { w: Math.max(190, tw(n.name, 9) + 40, ...L.map(x => tw(x) + 62)), h: 58 + L.length * 40 }; }
    default: { const a = n.attrs || [], o = n.ops || []; return { w: Math.max(116, tw(n.name, 8.8) + 26, ...a.concat(o).map(x => tw(x) + 22)), h: Math.max(n.mh || 0, 32 + (n.st ? 17 : 0) + (a.length ? a.length * 19 + 10 : 9) + (n.type === "object" ? 0 : o.length ? o.length * 19 + 10 : 9)) }; }
  }
}
function dims(m) {
  let w = 0, h = 0; m.nodes.forEach(n => { const s = size(n); w = Math.max(w, n.x + s.w / 2); h = Math.max(h, n.y + s.h / 2); });
  const L = (m.lanes || []).length;
  return { W: Math.max(m.w || 0, w + 30, L * (m.lw || 230), 320), H: Math.max(m.h || 0, h + 30, 200) };
}
function nodeSvg(n, cls) {
  const s = size(n), at = `class="nd ${n.type} ${cls}" data-id="${esc(n.id)}" transform="translate(${n.x} ${n.y})"`, x = -s.w / 2, y = -s.h / 2;
  if (n.type === "init") return `<g ${at}><circle class="hit" r="24"/><circle class="full" r="12"/></g>`;
  if (n.type === "end") return `<g ${at}><circle class="hit" r="24"/><circle r="14"/><circle class="full" r="8"/></g>`;
  if (n.type === "flow") return `<g ${at}><circle class="hit" r="24"/><circle r="14"/><path d="M-10 -10L10 10M10 -10L-10 10"/></g>`;
  if (n.type === "fork" || n.type === "join") return `<g ${at}><rect class="hit" x="${x}" y="-20" width="${s.w}" height="40"/><rect class="full" x="${x}" y="-4" width="${s.w}" height="8"/></g>`;
  if (n.type === "merge" || n.type === "dec") { const L = n.name ? wrap(n.name, 17) : []; return `<g ${at}><path class="shape" d="M0 ${y}L${-x} 0L0 ${-y}L${x} 0Z"/>${L.map((t, i) => `<text class="sm" y="${(i - (L.length - 1) / 2) * 16 + 5}">${esc(t)}</text>`).join("")}</g>`; }
  if (n.type === "act") { const L = wrap(n.name || "Sans nom", 22); return `<g ${at}><rect x="${x}" y="${y}" width="${s.w}" height="${s.h}" rx="16"/>${L.map((t, i) => `<text y="${(i - (L.length - 1) / 2) * 18 + 5}">${esc(t)}</text>`).join("")}</g>`; }
  if (n.type === "package") { const L = n.attrs || [], tab = Math.min(s.w - 20, tw(n.name, 9) + 24); return `<g ${at}><rect x="${x}" y="${y}" width="${tab}" height="26"/><rect x="${x}" y="${y + 26}" width="${s.w}" height="${s.h - 26}"/><text class="b" style="text-anchor:start" x="${x + 10}" y="${y + 18}">${esc(n.name)}</text>${L.map((t, i) => `<rect x="${x + 16}" y="${y + 38 + i * 40}" width="${s.w - 32}" height="32"/><text y="${y + 59 + i * 40}">${esc(t)}</text>`).join("")}</g>`; }
  const a = n.attrs || [], o = n.ops || []; let yy = y + (n.st ? 38 : 21), out = "";
  if (n.st) out += `<text class="st" y="${y + 17}">«${esc(n.st)}»</text>`;
  out += `<text class="b ${n.type === "object" ? "u" : ""} ${n.abs ? "it" : ""}" y="${yy}">${esc(n.name || "Sans nom")}</text>`;
  let l = y + 32 + (n.st ? 17 : 0); out += `<path d="M${x} ${l}H${-x}"/>`;
  a.forEach((t, i) => (out += `<text class="ln2" x="${x + 9}" y="${l + 19 + i * 19}">${esc(t)}</text>`)); l += a.length ? a.length * 19 + 10 : 9;
  if (n.type !== "object") { out += `<path d="M${x} ${l}H${-x}"/>`; o.forEach((t, i) => (out += `<text class="ln2" x="${x + 9}" y="${l + 19 + i * 19}">${esc(t)}</text>`)); }
  return `<g ${at}><rect x="${x}" y="${y}" width="${s.w}" height="${s.h}"/>${out}</g>`;
}

/* ---- Traits des boîtes (classes, objets, packages) ---- */
function clip(n, sx, sy, tx, ty) { // sort du rectangle n en partant de (sx,sy) vers (tx,ty)
  const s = size(n), dx = tx - sx, dy = ty - sy; let k = 1;
  if (dx) { const e = (n.x + Math.sign(dx) * s.w / 2 - sx) / dx; if (e >= 0) k = Math.min(k, e); }
  if (dy) { const e = (n.y + Math.sign(dy) * s.h / 2 - sy) / dy; if (e >= 0) k = Math.min(k, e); }
  return [sx + dx * k, sy + dy * k];
}
function boxPath(m, e) {
  const a = m.nodes.find(n => n.id === e.from), b = m.nodes.find(n => n.id === e.to); if (!a || !b) return null;
  if (a === b) { const s = size(a), r = a.x + s.w / 2 - 16, l = a.x - s.w / 2 + 16, t = a.y - s.h / 2; return [[r, t], [r, t - 40], [l, t - 40], [l, t]]; }
  const twins = m.edges.filter(x => (x.from === e.from && x.to === e.to) || (x.from === e.to && x.to === e.from)), k = twins.indexOf(e), sa = size(a), sb = size(b);
  let ax = a.x, ay = a.y, bx = b.x, by = b.y;
  // aligne le trait si les boîtes se recouvrent sur un axe : lignes bien droites
  const ox = [Math.max(a.x - sa.w / 2, b.x - sb.w / 2), Math.min(a.x + sa.w / 2, b.x + sb.w / 2)], oy = [Math.max(a.y - sa.h / 2, b.y - sb.h / 2), Math.min(a.y + sa.h / 2, b.y + sb.h / 2)];
  if (ox[1] - ox[0] > 24) ax = bx = (ox[0] + ox[1]) / 2; else if (oy[1] - oy[0] > 24) ay = by = (oy[0] + oy[1]) / 2;
  if (twins.length > 1) {
    const d = k - (twins.length - 1) / 2;
    if (Math.abs(bx - ax) > Math.abs(by - ay)) { const g = Math.min(52, (oy[1] - oy[0] - 16) / Math.max(1, twins.length - 1)); ay += d * Math.max(18, g); by += d * Math.max(18, g); } else { const g = Math.min(90, (ox[1] - ox[0] - 16) / Math.max(1, twins.length - 1)); ax += d * Math.max(18, g); bx += d * Math.max(18, g); }
  }
  return [clip(a, ax, ay, bx, by), clip(b, bx, by, ax, ay)];
}
const T = (x, y, t, anc, cls) => t ? `<text x="${x}" y="${y}" style="text-anchor:${anc || "middle"}" class="${cls || ""}">${esc(t)}</text>` : "";
function boxEdge(m, e, uid, cls) {
  const P = boxPath(m, e); if (!P) return ""; const p = P[0], q = P[P.length - 1], d = "M" + P.map(x => x[0] + " " + x[1]).join("L");
  const dia = e.type === "aggr" ? `marker-start="url(#a${uid})"` : e.type === "comp" ? `marker-start="url(#c${uid})"` : "";
  const mk = e.type === "gen" ? `marker-end="url(#t${uid})"` : e.type === "dep" ? `marker-end="url(#o${uid})"` : "";
  let lab = "", mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  if (P.length > 2) { mid = [(p[0] + q[0]) / 2, p[1] - 40]; lab = T(p[0] + 7, p[1] - 8, e.m1, "start") + T(p[0] + 7, p[1] - 25, e.r1, "start", "sm") + T(q[0] + 7, q[1] - 8, e.m2, "start") + T(q[0] + 7, q[1] - 25, e.r2, "start", "sm") + T(mid[0], mid[1] - 7, e.name, "middle", "sm"); }
  else {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len, h = Math.abs(ux) > Math.abs(uy) * 1.2, g = dia ? 34 : 9;
    const put = (pt, s, gap, mu, ro) => h ? T(pt[0] + s * Math.sign(ux) * gap, pt[1] + s * uy * gap - 8, mu, s * ux > 0 ? "start" : "end") + T(pt[0] + s * Math.sign(ux) * gap, pt[1] + s * uy * gap + 18, ro, s * ux > 0 ? "start" : "end", "sm")
      : T(pt[0] + s * ux * (gap + 12) + 9, pt[1] + s * Math.sign(uy) * (gap + 9) + 5, mu, "start") + T(pt[0] + s * ux * (gap + 12) - 9, pt[1] + s * Math.sign(uy) * (gap + 9) + 5, ro, "end", "sm");
    lab = put(p, 1, g, e.m1, e.r1) + put(q, -1, e.type === "gen" ? 22 : 9, e.m2, e.r2) + (h ? T(mid[0], mid[1] - 8, e.name || (e.type === "dep" ? "«use»" : ""), "middle", "sm") : T(mid[0] - 9, mid[1] + 5, e.name || (e.type === "dep" ? "«use»" : ""), "end", "sm"));
  }
  let ac = ""; const c = e.ac && m.nodes.find(n => n.id === e.ac);
  if (c) { const z = clip(c, c.x, c.y, mid[0], mid[1]); ac = `<path class="ln" stroke-dasharray="6 5" d="M${mid[0]} ${mid[1]}L${z[0]} ${z[1]}"/>`; }
  return `<g class="ed ${cls}" data-id="${esc(e.id)}"><path class="hit" d="${d}"/><path class="ln" d="${d}" ${e.type === "dep" ? 'stroke-dasharray="7 5"' : ""} ${dia} ${mk}/>${ac}${lab}</g>`;
}

/* ---- Traits des activités : à angles droits ---- */
function route(m, e) {
  const a = m.nodes.find(n => n.id === e.from), b = m.nodes.find(n => n.id === e.to); if (!a || !b || a === b) return null;
  const A = size(a), B = size(b), top = n => n.y - size(n).h / 2, bot = n => n.y + size(n).h / 2, dx = b.x - a.x, dir = Math.sign(dx) || 1;
  const hit = (x, y1, y2) => m.nodes.some(n => { if (n === a || n === b) return false; const s = size(n); return Math.abs(n.x - x) < s.w / 2 + 6 && n.y + s.h / 2 > Math.min(y1, y2) && n.y - s.h / 2 < Math.max(y1, y2); });
  const hitH = (y, x1, x2) => m.nodes.some(n => { if (n === a || n === b) return false; const s = size(n); return Math.abs(n.y - y) < s.h / 2 + 4 && n.x + s.w / 2 > Math.min(x1, x2) && n.x - s.w / 2 < Math.max(x1, x2); });
  const bar = n => n.type === "fork" || n.type === "join";
  const around = side => { // contourne par le côté
    const lo = Math.min(a.y, b.y) - 4, hi = Math.max(a.y, b.y) + 4, xs = m.nodes.filter(n => bot(n) > lo && top(n) < hi && (side > 0 ? n.x >= Math.min(a.x, b.x) - 20 : n.x <= Math.max(a.x, b.x) + 20) && Math.abs(n.x - (side > 0 ? Math.max(a.x, b.x) : Math.min(a.x, b.x))) < 150).map(n => n.x + side * size(n).w / 2);
    const X = (side > 0 ? Math.max(...xs) : Math.min(...xs)) + side * (24 + (e.off || 0));
    const ax = bar(a) ? a.x : a.x + side * A.w / 2;
    return [[ax, a.y], [X, a.y], [X, b.y], [b.x + side * B.w / 2, b.y]];
  };
  if (e.side) return around(e.side);
  if (Math.abs(a.y - b.y) < 12) return hitH(a.y, a.x, b.x) ? around(1) : [[a.x + dir * A.w / 2, a.y], [b.x - dir * B.w / 2, b.y]];
  if (b.y < a.y) return around(dx < -60 ? -1 : 1);
  if (bar(a) && Math.abs(dx) <= A.w / 2 && !hit(b.x, bot(a), top(b))) return [[b.x, bot(a)], [b.x, top(b)]];
  if (bar(b) && Math.abs(dx) <= B.w / 2 && !hit(a.x, bot(a), top(b))) return [[a.x, bot(a)], [a.x, top(b)]];
  if (Math.abs(dx) < 8) return hit(a.x, bot(a), top(b)) ? around(1) : [[a.x, bot(a)], [b.x, top(b)]];
  if ((a.type === "dec" || a.type === "merge") && Math.abs(dx) > A.w / 2 + 8 && top(b) > a.y + 6 && !hit(b.x, a.y, top(b)) && !hitH(a.y, a.x, b.x)) return [[a.x + dir * A.w / 2, a.y], [b.x, a.y], [b.x, top(b)]];
  if ((b.type === "merge" || b.type === "end" || b.type === "flow" || (e.g && 0)) && !hit(a.x, bot(a), b.y) && !hitH(b.y, a.x, b.x)) return [[a.x, bot(a)], [a.x, b.y], [b.x - dir * B.w / 2, b.y]];
  const my = top(b) - 17; return [[a.x, bot(a)], [a.x, my], [b.x, my], [b.x, top(b)]];
}
function actEdge(m, e, uid, cls) {
  const P = route(m, e); if (!P) return ""; const d = "M" + P.map(x => x[0] + " " + x[1]).join("L"), [p, q] = P, h = Math.abs(p[1] - q[1]) < 1;
  const g = e.g ? "[" + e.g + "]" : "";
  return `<g class="ed ${cls}" data-id="${esc(e.id)}"><path class="hit" d="${d}"/><path class="ln" d="${d}" marker-end="url(#o${uid})"/>${g ? (h ? T(p[0] + Math.sign(q[0] - p[0]) * 6, p[1] - 8, g, q[0] > p[0] ? "start" : "end", "sm") : T(p[0] + 8, p[1] + 18, g, "start", "sm")) : ""}</g>`;
}

/* ---- Dessin ---- */
function draw(m, o) {
  o = o || {}; const uid = "g" + (++seq), d = dims(m), act = m.kind === "act";
  const vis = id => !o.visible || o.visible.has(id), cl = id => (o.fresh && o.fresh.has(id) ? "fresh " : "") + (o.bad && o.bad.has(id) ? "bad " : "") + (o.sel === id ? "sel " : "") + (o.src === id ? "src " : "");
  let xr = d.W; if (!m.lanes || !m.lanes.length) m.edges.forEach(e => { (act ? route(m, e) : boxPath(m, e) || []) && (act ? route(m, e) || [] : boxPath(m, e) || []).forEach(p => (xr = Math.max(xr, p[0] + 20))); if (e.from === e.to) xr = Math.max(xr, (boxPath(m, e) || [[0]])[1] ? boxPath(m, e)[1][0] + 20 + tw(e.name || e.r1 || "") : 0); });
  let xl = 0; if (act) m.edges.forEach(e => (route(m, e) || []).forEach(p => (xl = Math.min(xl, p[0] - 20))));
  const W = xr - xl, H = d.H, n = (m.lanes || []).length, lw = n ? d.W / n : 0;
  return `<svg class="uml g-${m.kind}" viewBox="${xl} 0 ${W} ${H}" style="min-width:${Math.round(W * .74)}px;max-width:${Math.round(W * 1.1)}px" ${o.edit ? 'role="group"' : 'role="img"'} aria-label="${esc(o.label || describe(m))}"><defs>
<marker id="o${uid}" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L11 6L1 11" fill="none" stroke="${INK}" stroke-width="1.6"/></marker>
<marker id="t${uid}" viewBox="0 0 18 18" refX="17" refY="9" markerWidth="18" markerHeight="18" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L17 9L1 17Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/></marker>
<marker id="a${uid}" viewBox="0 0 28 16" refX="1" refY="8" markerWidth="28" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 8L14 1L27 8L14 15Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/></marker>
<marker id="c${uid}" viewBox="0 0 28 16" refX="1" refY="8" markerWidth="28" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 8L14 1L27 8L14 15Z" fill="${INK}" stroke="${INK}" stroke-width="1.6"/></marker></defs>
${n && vis("lanes") ? `<g class="lanes ${cl("lanes")}">${m.lanes.map((t, i) => `<rect x="${i * lw + 1}" y="1" width="${lw - 2}" height="${H - 2}"/><text class="b" x="${(i + .5) * lw}" y="24">${esc(t)}</text>`).join("")}<path d="M1 36H${d.W - 1}"/></g>` : ""}
<g class="es">${m.edges.filter(e => vis(e.id)).map(e => (act ? actEdge : boxEdge)(m, e, uid, cl(e.id))).join("")}</g><g class="ns">${m.nodes.filter(x => vis(x.id)).map(x => nodeSvg(x, cl(x.id))).join("")}</g></svg>`;
}

/* ---- Lecture en français ---- */
const TN = { init: "Nœud initial", end: "Nœud de fin d'activité", flow: "Nœud de fin de flot", fork: "Bifurcation", join: "Union", merge: "Fusion", dec: "Décision" };
const nm = (m, id) => { const n = m.nodes.find(x => x.id === id); return !n ? "?" : n.name || TN[n.type] || "Sans nom"; };
const MULT = /^(\*|\d+|\d+\.\.(\d+|\*))$/;
const say = s => !s ? "un nombre non précisé de" : s === "1" || s === "1..1" ? "exactement 1" : s === "*" || s === "0..*" ? "0, 1 ou plusieurs" : s === "1..*" ? "au moins 1" : s === "0..1" ? "0 ou 1" : /^\d+$/.test(s) ? "exactement " + s : "de " + s.replace("..", " à ").replace("*", "plusieurs");
function read(m, e) {
  const a = nm(m, e.from), b = nm(m, e.to);
  if (m.kind === "act") return `Après « ${a} »${e.g ? `, si ${e.g}` : ""}, on passe à « ${b} ».`;
  if (e.type === "gen") return `${a} est une sorte de ${b} : même attributs, mêmes méthodes, mêmes associations.`.replace("même a", "mêmes a");
  if (e.type === "dep") return `${a} utilise ${b} : si ${b} change, ${a} peut être touché.`;
  if (m.kind === "obj") return `${a} est relié à ${b}${e.name ? ` (${e.name})` : ""}.`;
  const t = e.type === "aggr" ? `${b} fait partie de ${a}, mais existe aussi sans lui. ` : e.type === "comp" ? `${b} est un composant de ${a} et disparaît avec lui. ` : "";
  return `${t}Pour 1 ${a}${e.r1 ? ` (${e.r1})` : ""} : ${say(e.m2)} ${b}${e.r2 ? ` (${e.r2})` : ""}. Pour 1 ${b} : ${say(e.m1)} ${a}.${e.ac ? ` Les informations du lien sont dans ${nm(m, e.ac)}.` : ""}`;
}
const KIND = { act: "Diagramme d'activités", cls: "Diagramme de classes", obj: "Diagramme d'objets", pkg: "Diagramme de package" };
const describe = m => `${KIND[m.kind]}. ${m.edges.slice(0, 40).map(e => read(m, e)).join(" ")}`;

/* ---- Contrôle de la notation ---- */
function check(m) {
  const out = [], add = (lvl, ids, msg, concept) => out.push({ lvl, ids, msg, concept, cat: "notation" });
  if (!m.nodes.length) return out;
  return (m.kind === "act" ? checkAct : m.kind === "cls" ? checkCls : m.kind === "obj" ? checkObj : checkPkg)(m, add, out) || out;
}
function checkAct(m, add) {
  const inn = id => m.edges.filter(e => e.to === id), ou = id => m.edges.filter(e => e.from === id), of = t => m.nodes.filter(n => n.type === t);
  if (!of("init").length) add("err", [], "Il manque le nœud initial, le disque noir plein.", "initfin"); if (of("init").length > 1) add("warn", of("init").map(n => n.id), "Plusieurs nœuds initiaux : un seul départ suffit.", "initfin");
  if (!of("end").length) add("err", [], "Il manque le nœud de fin d'activité, le disque cerclé.", "initfin");
  m.nodes.forEach(n => {
    const i = inn(n.id), o = ou(n.id), L = n.name || TN[n.type];
    if (n.type === "init" && i.length) add("err", [n.id], "Aucune transition n'arrive au nœud initial.", "initfin");
    if ((n.type === "end" || n.type === "flow") && o.length) add("err", [n.id], "Aucune transition ne part d'un nœud de fin.", "initfin");
    if (n.type !== "init" && !i.length) add("err", [n.id], `« ${L} » n'est jamais atteint : aucune flèche n'y arrive.`, "action");
    if (n.type !== "end" && n.type !== "flow" && !o.length) add("err", [n.id], `Le flot s'arrête sur « ${L} ». Continue vers une autre étape ou vers une fin.`, "action");
    if (n.type === "act" && o.length > 1) add("err", [n.id], `Deux flèches sortent de « ${L} ». Est-ce un choix (losange) ou du parallélisme (barre) ?`, "decision");
    if (n.type === "act" && i.length > 1) add("warn", [n.id], `Plusieurs flèches arrivent sur « ${L} ». Un nœud de fusion rend le retour ou la réunion plus net. Le cours accepte la flèche directe pour une itération (p. 28).`, "fusion");
    if (n.type === "dec") { if (o.length < 2) add("err", [n.id], `La décision « ${L} » a moins de deux sorties. Que se passe-t-il dans l'autre cas ?`, "decision"); const g = o.filter(e => !e.g); if (g.length) add("err", g.map(e => e.id).concat(n.id), `Une sortie de « ${L} » n'a pas de condition de garde entre crochets.`, "decision"); if (i.length > 1) add("warn", [n.id], `La décision « ${L} » a plusieurs entrées. Elle possède un seul arc entrant (p. 25) : place une fusion avant.`, "fusion"); }
    if (n.type === "merge") { if (i.length < 2) add("warn", [n.id], "Une fusion rassemble au moins deux chemins alternatifs.", "fusion"); if (o.length > 1) add("err", [n.id], "Une fusion n'a qu'une sortie. Avec plusieurs sorties, c'est une décision.", "fusion"); }
    if (n.type === "fork" && o.length < 2) add("err", [n.id], "Une bifurcation ouvre au moins deux flux parallèles.", "bifurcation");
    if (n.type === "fork" && i.length > 1) add("warn", [n.id], "La bifurcation reçoit un seul flux entrant.", "bifurcation");
    if (n.type === "join") {
      if (i.length < 2) add("err", [n.id], "Une union attend au moins deux flux parallèles.", "union"); if (o.length > 1) add("warn", [n.id], "Cette barre a plusieurs sorties : elle joue à la fois l'union et la bifurcation (p. 29).", "union");
      const back = (e, stop) => { const S = new Set([e.id]), q = [e]; while (q.length) { const x = q.pop(); if (x.from === stop) continue; inn(x.from).forEach(y => { if (!S.has(y.id)) { S.add(y.id); q.push(y); } }); } return S; };
      of("dec").forEach(d => { const outs = ou(d.id).map(e => e.id), r = i.map(e => { const s = back(e, d.id); return outs.filter(x => s.has(x)); }); for (let x = 0; x < r.length; x++) for (let y = x + 1; y < r.length; y++) if (r[x].length && r[y].length && !r[x].some(z => r[y].includes(z))) add("err", [n.id, d.id], `L'union attend deux branches de la décision « ${d.name || ""} ». Une seule sera suivie : l'union attendra pour toujours. Utilise une fusion (losange).`, "union"); });
    }
  });
}
const vis = s => /^[-+#]/.test(s.trim());
function checkCls(m, add) {
  const seen = {}, C1 = m.nodes, linked = new Set(m.edges.flatMap(e => [e.from, e.to, e.ac]));
  C1.forEach(n => {
    const k = norm(n.name); if (seen[k]) add("err", [n.id, seen[k]], `La classe « ${n.name} » apparaît deux fois. Une classe se dessine une seule fois.`, "classe"); seen[k] = n.id;
    if (/^[a-zà-ÿ]/.test(n.name || "")) add("warn", [n.id], `« ${n.name} » : une classe est un nom, au singulier, avec une majuscule.`, "classe");
    if (!linked.has(n.id) && !n.st && C1.length > 1) add("warn", [n.id], `« ${n.name} » n'est reliée à rien. Quelle phrase de l'énoncé la relie aux autres ?`, "assocls");
    const a = n.attrs || [], o = n.ops || [];
    if (!n.st && a.concat(o).some(x => !vis(x))) add("warn", [n.id], `Dans « ${n.name} », un attribut ou une méthode n'a pas de visibilité (+, - ou #).`, "visibilite");
    if (o.some(x => !/\(.*\)/.test(x))) add("err", [n.id], `Dans « ${n.name} », une méthode s'écrit avec des parenthèses.`, "attribut");
    if (a.some(x => /\(/.test(x) && !/[[{]/.test(x))) add("err", [n.id], `« ${n.name} » a une méthode dans la case des attributs.`, "attribut");
    const kids = m.edges.filter(e => e.type === "gen" && e.to === n.id); if (kids.length && a.some(x => /^\s*-/.test(x))) add("warn", [n.id], `« ${n.name} » est une classe mère : la prof demande des attributs protégés (#), p. 22.`, "heritcls");
    m.edges.filter(e => e.type !== "gen" && e.type !== "dep" && (e.from === n.id || e.to === n.id)).forEach(e => { const q = e.from === n.id ? e.to : e.from, on = norm(nm(m, q)).replace(/\s/g, ""); const h = a.find(x => norm(x).replace(/[^a-z]/g, "").replace(/^(id|num|numero|code|nom)/, "").startsWith(on + "") && on.length > 3 && q !== n.id && !(e.ac)); if (h) add("warn", [n.id, e.id], `Dans « ${n.name} », « ${h.trim()} » répète l'association avec ${nm(m, q)}. Le trait suffit.`, "assocls"); });
  });
  m.edges.forEach(e => {
    const a = nm(m, e.from), b = nm(m, e.to);
    if (e.type === "gen") { if (e.from === e.to) add("err", [e.id], "Une classe n'hérite pas d'elle-même.", "heritcls"); if (e.m1 || e.m2) add("err", [e.id], "Un héritage ne porte jamais de multiplicité : il relie des classes, pas des objets.", "heritcls"); if (m.edges.some(x => x !== e && x.type === "gen" && x.from === e.to && x.to === e.from)) add("err", [e.id], `${a} et ${b} héritent l'une de l'autre.`, "heritcls"); return; }
    if (e.type === "dep") return;
    [e.m1, e.m2].forEach(x => { if (x && !MULT.test(x.trim())) add("err", [e.id], `« ${x} » n'est pas une multiplicité. Écris par exemple 1, 0..1, 1..* ou *.`, "multiplicite"); });
    if (!e.m2 || (!e.m1 && e.type !== "comp")) add("warn", [e.id], `Entre ${a} et ${b}, il manque une multiplicité. Il en faut une à chaque extrémité (p. 15).`, "multiplicite");
    if (e.type === "comp" && e.m1 && !/^(1|0\.\.1|1\.\.1)$/.test(e.m1.trim())) add("err", [e.id], `Composition : du côté de ${a}, la multiplicité ne dépasse pas 1 (p. 21). Un composant n'a qu'un seul composite.`, "composition");
    if (e.from === e.to && !(e.r1 && e.r2)) add("err", [e.id], `Association réflexive sur ${a} : les rôles sont indispensables (p. 17).`, "reflexive");
  });
}
function checkObj(m, add) {
  m.nodes.forEach(n => { if (!/:\s*\S/.test(n.name)) add("err", [n.id], `« ${n.name} » : un objet se note nom : Classe, souligné.`, "objet"); (n.attrs || []).forEach(x => { if (!/=/.test(x)) add("err", [n.id], `Dans « ${n.name} », « ${x} » n'a pas de valeur. Un objet montre des valeurs réelles : attribut = valeur.`, "objet"); }); if ((n.ops || []).length) add("err", [n.id], "Un objet ne montre pas ses méthodes.", "objet"); if (m.nodes.length > 1 && !m.edges.some(e => e.from === n.id || e.to === n.id)) add("warn", [n.id], `« ${n.name} » n'a aucun lien.`, "objet"); });
  m.edges.forEach(e => { if (e.m1 || e.m2) add("err", [e.id], "Un lien relie deux objets précis : il n'a pas de multiplicité.", "objet"); });
}
function checkPkg(m, add) {
  const w = {}; m.nodes.forEach(n => { if (!(n.attrs || []).length) add("warn", [n.id], `Le package « ${n.name} » est vide.`, "package"); (n.attrs || []).forEach(x => { const k = norm(x); if (w[k]) add("err", [n.id, w[k]], `« ${x} » est dans deux packages. Une classe appartient à un seul package.`, "package"); w[k] = n.id; }); });
  m.edges.forEach(e => { if (m.edges.some(x => x !== e && x.from === e.to && x.to === e.from) && e.from < e.to) add("warn", [e.id], `${nm(m, e.from)} et ${nm(m, e.to)} dépendent l'un de l'autre : une dépendance circulaire est à éviter (p. 26).`, "package"); });
}

/* ---- Le diagramme en texte ---- */
function serialize(m) {
  if (m.kind === "act") return ["Diagramme d'activités" + (m.lanes && m.lanes.length ? ". Couloirs : " + m.lanes.join(", ") : ""), "Nœuds :"].concat(m.nodes.map((n, i) => `- N${i + 1} ${TN[n.type] || "Action"}${n.name ? ` « ${n.name} »` : ""}${m.lanes && m.lanes.length ? ` (couloir ${m.lanes[Math.min(m.lanes.length - 1, Math.max(0, Math.floor(n.x / (dims(m).W / m.lanes.length))))]})` : ""}`), "Transitions :", m.edges.map(e => `- N${m.nodes.findIndex(n => n.id === e.from) + 1} --> N${m.nodes.findIndex(n => n.id === e.to) + 1}${e.g ? ` [${e.g}]` : ""}`)).join("\n");
  const ty = { assoc: "association", aggr: "agrégation (losange vide du côté du premier)", comp: "composition (losange plein du côté du premier)", gen: "héritage (triangle vers le second)", dep: "dépendance «use» (flèche vers le second)" };
  return [KIND[m.kind], "Éléments :"].concat(m.nodes.map(n => `- ${n.st ? `«${n.st}» ` : ""}${n.name}${(n.attrs || []).length ? ` | ${m.kind === "pkg" ? "contient" : "attributs"} : ${n.attrs.join(" ; ")}` : ""}${(n.ops || []).length ? ` | méthodes : ${n.ops.join(" ; ")}` : ""}`), "Relations :", m.edges.map(e => `- ${nm(m, e.from)}${e.r1 ? ` (rôle ${e.r1})` : ""} ${e.m1 ? `[${e.m1}]` : ""} -- ${m.kind === "obj" ? "lien" : ty[e.type]}${e.name ? ` « ${e.name} »` : ""} -- ${e.m2 ? `[${e.m2}]` : ""} ${nm(m, e.to)}${e.r2 ? ` (rôle ${e.r2})` : ""}${e.ac ? `, classe d'association : ${nm(m, e.ac)}` : ""}`)).join("\n");
}

/* ---- Éditeur commun ---- */
const SPEC = {
  act: { adds: [["init", "Début"], ["act", "Action"], ["dec", "Décision"], ["merge", "Fusion"], ["fork", "Bifurcation"], ["join", "Union"], ["end", "Fin d'activité"], ["flow", "Fin de flot"]], rels: [["tr", "Transition"]], first: "Commence par le nœud initial, puis la première action." },
  cls: { adds: [["class", "Classe"], ["enum", "«enumeration»"]], rels: [["assoc", "Association"], ["aggr", "Agrégation ◇"], ["comp", "Composition ◆"], ["gen", "Héritage"]], first: "Commence par les noms importants de l'énoncé : lesquels ont leurs propres données ?" },
  obj: { adds: [["object", "Objet"]], rels: [["assoc", "Lien"]], first: "Un objet se note nom : Classe, avec des valeurs réelles." },
  pkg: { adds: [["package", "Package"]], rels: [["dep", "Dépendance «use»"]], first: "Regroupe les classes par thème, puis cherche qui utilise qui." }
};
const RL = { assoc: "Association", aggr: "Agrégation", comp: "Composition", gen: "Héritage", dep: "Dépendance", tr: "Transition" };
const HELP = { aggr: "Choisis d'abord le tout, puis la partie.", comp: "Choisis d'abord le composite, puis le composant.", gen: "Choisis d'abord la classe fille, puis la classe mère.", dep: "Choisis d'abord celui qui utilise, puis celui qui est utilisé." };
const empty = kind => ({ kind, nodes: [], edges: [], lanes: [], h: 420, w: kind === "act" ? 640 : 860 });
function editor(host, model, o) {
  o = Object.assign({ live: true, onChange() {}, kind: "cls" }, o || {});
  let m = clone(model && model.nodes ? model : empty(o.kind)); m.kind = m.kind || o.kind; const S = SPEC[m.kind], u = "k" + (++seq);
  let sel = null, tool = null, src = null, undo = [], redo = [], bad = new Set(), burst = 0;
  host.innerHTML = `<div class="ed-box"><div class="tb" role="toolbar" aria-label="Ajouter un élément"><span class="tl">Ajouter</span>${S.adds.map(a => `<button data-add="${a[0]}">${a[1]}</button>`).join("")}</div>
<div class="tb" role="toolbar" aria-label="Relier deux éléments"><span class="tl">Relier</span>${S.rels.map(r => `<button data-rel="${r[0]}">${r[1]}</button>`).join("")}<span class="sp"></span><button data-a="undo">Annuler</button><button data-a="redo">Rétablir</button></div>
<div class="insp"></div><div class="cv"></div>${m.kind === "act" ? `<div class="ed-foot"><label for="${u}l">Couloirs (facultatif), séparés par des virgules</label><input id="${u}l" class="lanesin" autocomplete="off" placeholder="Client, Système"></div>` : ""}
<details class="alt"><summary>Ajouter une relation sans la souris</summary><form class="relform"><label>Départ<select name="f"></select></label><label>Relation<select name="r">${S.rels.map(r => `<option value="${r[0]}">${r[1]}</option>`).join("")}</select></label><label>Arrivée<select name="t"></select></label><button class="btn k">Ajouter</button></form></details><div class="reads"></div><div class="chk" aria-live="polite"></div></div>`;
  const $ = s => host.querySelector(s), cv = $(".cv"), node = id => m.nodes.find(n => n.id === id), edge = id => m.edges.find(e => e.id === id);
  const nid = () => "n" + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
  const push = () => { undo.push(JSON.stringify(m)); if (undo.length > 60) undo.shift(); redo = []; };
  const commit = keep => { bad.clear(); render(keep); o.onChange(clone(m)); };
  const snap = n => { const s = size(n), d = dims(m); n.x = Math.max(s.w / 2 + 6, Math.min(2200, n.x)); n.y = Math.max(s.h / 2 + (m.lanes && m.lanes.length ? 46 : 8), Math.min(2600, n.y)); };
  function slot(n) {
    const s = size(n), base = sel && node(sel), free = (x, y) => !m.nodes.some(k => { const z = size(k); return Math.abs(k.x - x) < (z.w + s.w) / 2 + 26 && Math.abs(k.y - y) < (z.h + s.h) / 2 + 26; });
    if (m.kind === "act") {
      const b = base || m.nodes[m.nodes.length - 1]; if (!b) return [m.lanes && m.lanes.length ? dims(m).W / m.lanes.length / 2 : 300, m.lanes && m.lanes.length ? 66 : 34];
      const y0 = b.y + size(b).h / 2 + s.h / 2 + 36; for (let k = 0; k < 14; k++) for (const dx of [0, 230, -230]) { const x = b.x + dx, y = y0 + k * 50; if (x > s.w / 2 && free(x, y)) return [x, y]; }
    }
    for (let y = s.h / 2 + 20; y < 2400; y += 40) for (let x = s.w / 2 + 20; x < 860 - s.w / 2; x += 60) if (free(x, y)) return [x, y]; return [120, 120];
  }
  const F = (k, l, v, ph) => `<label class="fi">${l}<input data-p="${k}" value="${esc(v || "")}" placeholder="${esc(ph || "")}" autocomplete="off" maxlength="90"></label>`, TA = (k, l, v, ph) => `<label class="fi wide">${l}<textarea data-p="${k}" rows="3" placeholder="${esc(ph || "")}">${esc((v || []).join("\n"))}</textarea></label>`;
  const MU = (k, l, v) => `<label class="fi">${l}<input data-p="${k}" list="${u}m" value="${esc(v || "")}" placeholder="1, 0..1, 1..*, *" autocomplete="off" maxlength="9"></label>`;
  function insp() {
    const n = node(sel), e = edge(sel); let h;
    if (tool) h = `<p><b>${RL[tool]}.</b> ${src ? `Départ : ${esc(nm(m, src))}. Choisis maintenant l'arrivée.` : HELP[tool] || "Choisis le départ, puis l'arrivée."}</p><button class="btn o" data-a="cancel">Arrêter</button>`;
    else if (n) {
      const del = '<button class="btn o" data-a="del">Supprimer</button>';
      if (n.type === "act") h = F("name", "Action (verbe)", n.name) + del;
      else if (n.type === "dec") h = F("name", "Question posée (facultatif)", n.name, "Place disponible ?") + del;
      else if (n.type === "class") h = F("name", n.st ? "Nom" : "Nom de la classe", n.name) + TA("attrs", n.st ? "Valeurs, une par ligne" : "Attributs, un par ligne", n.attrs, n.st ? "Lundi" : "-nom : String") + (n.st ? "" : TA("ops", "Méthodes, une par ligne", n.ops, "+annuler()")) + del;
      else if (n.type === "object") h = F("name", "nom : Classe", n.name) + TA("attrs", "Valeurs, une par ligne", n.attrs, 'nom = "Alice"') + del;
      else if (n.type === "package") h = F("name", "Nom du package", n.name) + TA("attrs", "Classes contenues, une par ligne", n.attrs, "Client") + del;
      else h = `<p><b>${TN[n.type]}</b></p>${n.type === "fork" || n.type === "join" ? '<button class="btn o" data-a="wide">Élargir</button><button class="btn o" data-a="narrow">Réduire</button>' : ""}${del}`;
    } else if (e) {
      const del = '<button class="btn o" data-a="del">Supprimer</button>', fl = '<button class="btn o" data-a="flip">Inverser</button>', A = nm(m, e.from), B = nm(m, e.to);
      if (m.kind === "act") h = F("g", `Garde de ${A} vers ${B}`, e.g, "Oui") + fl + del;
      else if (e.type === "gen" || e.type === "dep") h = `<p>${esc(o.live ? read(m, e) : `${A}, ${RL[e.type]}, ${B}`)}</p>` + fl + del;
      else if (m.kind === "obj") h = F("name", `Nom du lien entre ${A} et ${B}`, e.name) + F("r2", `Rôle de ${B}`, e.r2) + del;
      else h = `<label class="fi">Type<select data-p="type">${["assoc", "aggr", "comp"].map(t => `<option value="${t}" ${e.type === t ? "selected" : ""}>${RL[t]}</option>`).join("")}</select></label>` + F("name", "Nom (facultatif)", e.name, "passe") + MU("m1", `Côté ${A}`, e.m1) + MU("m2", `Côté ${B}`, e.m2) + F("r1", `Rôle de ${A}`, e.r1) + F("r2", `Rôle de ${B}`, e.r2) + `<label class="fi">Classe d'association<select data-p="ac"><option value="">Aucune</option>${m.nodes.filter(x => x.id !== e.from && x.id !== e.to && !x.st).map(x => `<option value="${esc(x.id)}" ${e.ac === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` + fl + del + `<datalist id="${u}m"><option>1<option>0..1<option>1..*<option>0..*<option>*</datalist>`;
    } else h = `<p>${m.nodes.length ? "Touche un élément pour le modifier. Glisse-le pour le déplacer." : o.live ? S.first : "Ajoute un premier élément."}</p>`;
    C.steady(cv, () => ($(".insp").innerHTML = h));
  }
  function render(keep) {
    const act = document.activeElement, fid = act && cv.contains(act) ? act.dataset.id : null, sx = cv.scrollLeft;
    cv.innerHTML = draw(m, { sel, src, bad, edit: true, label: "Zone de dessin" }); cv.scrollLeft = sx;
    cv.querySelectorAll(".nd,.ed").forEach(g => { g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", node(g.dataset.id) ? nm(m, g.dataset.id) : o.live ? read(m, edge(g.dataset.id)) : "Relation"); });
    if (fid) { const g = cv.querySelector(`[data-id="${CSS.escape(fid)}"]`); if (g) g.focus({ preventScroll: true }); }
    host.querySelectorAll("[data-rel]").forEach(b => b.setAttribute("aria-pressed", String(tool === b.dataset.rel)));
    $('[data-a="undo"]').disabled = !undo.length; $('[data-a="redo"]').disabled = !redo.length;
    const li = $(".lanesin"); if (li && li !== act) li.value = (m.lanes || []).join(", ");
    const opts = m.nodes.map((n, i) => `<option value="${esc(n.id)}">${esc(n.name || TN[n.type] + " " + (i + 1))}</option>`).join("");
    host.querySelectorAll(".relform select").forEach(x => { if (x.name !== "r") { const v = x.value; x.innerHTML = opts; if (node(v)) x.value = v; } });
    if (!keep) insp();
    const list = m.edges.filter(e => m.kind !== "act");
    $(".reads").innerHTML = o.live && list.length ? `<h4>Tes relations, lues en français</h4><ul>${list.map(e => `<li><button data-sel="${esc(e.id)}"><b>${m.kind === "obj" ? "Lien" : RL[e.type]} :</b> ${esc(read(m, e))}</button></li>`).join("")}</ul>` : "";
    const c = o.live ? check(m) : [];
    $(".chk").innerHTML = o.live && m.nodes.length ? `<h4>Contrôle de la notation</h4>${c.length ? `<ul>${c.map((x, i) => `<li class="${x.lvl}"><button data-chk="${i}"><b>${x.lvl === "err" ? "✕ Erreur" : "! À vérifier"}</b> ${esc(x.msg)}</button></li>`).join("")}</ul>` : '<p class="okl"><b>✓ Notation correcte.</b> Cela ne dit pas encore si ton diagramme répond à l\'énoncé.</p>'}` : "";
  }
  function link(a, b, t) {
    if (a === b && !(m.kind === "cls" && t === "assoc")) return; const twin = !(m.kind === "cls" && t === "assoc") && m.edges.find(e => e.type === t && e.from === a && e.to === b); if (twin) { tool = src = null; sel = twin.id; return render(); } push(); const e = { id: nid(), type: t, from: a, to: b };
    if (m.kind === "act" && node(a).type === "dec") e.g = m.edges.some(x => x.from === a && norm(x.g) === "oui") ? "Non" : "Oui";
    m.edges.push(e); src = null; tool = m.kind === "act" ? tool : null; sel = tool ? null : e.id; commit();
  }
  function pick(id) {
    if (tool) { if (!node(id)) return; if (!src) { src = id; render(); } else if (src === id && !(m.kind === "cls" && tool === "assoc")) { src = null; render(); } else link(src, id, tool); }
    else { sel = sel === id ? null : id; burst = 0; render(); }
  }
  const remove = id => { if (!id) return; push(); m.edges = m.edges.filter(e => e.id !== id && e.from !== id && e.to !== id); m.edges.forEach(e => { if (e.ac === id) delete e.ac; }); m.nodes = m.nodes.filter(n => n.id !== id); sel = null; commit(); };
  host.addEventListener("submit", ev => { ev.preventDefault(); if (ev.target.matches(".relform")) { const f = ev.target.elements; if (f.f.value && f.t.value) link(f.f.value, f.t.value, f.r.value); } });
  host.addEventListener("input", ev => {
    const k = ev.target.dataset.p, x = node(sel) || edge(sel);
    if (ev.target.matches(".lanesin")) { if (!burst) { push(); burst = 1; } const old = dims(m).W / Math.max(1, (m.lanes || []).length); m.lanes = ev.target.value.split(",").map(s => s.trim()).filter(Boolean).slice(0, 6); if (m.lanes.length) m.nodes.forEach(n => { if (n.y < 60) m.nodes.forEach(q => (q.y += 46)); }); return commit(true); }
    if (!k || !x) return; if (burst !== sel) { push(); burst = sel; }
    const v = ev.target.value; if (k === "attrs" || k === "ops") x[k] = v.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 14); else if (v) x[k] = v; else if (k === "name" && node(sel)) x[k] = ""; else delete x[k];
    if (node(sel)) snap(x); commit(true);
  });
  host.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return; const D = b.dataset;
    if (D.add) {
      const t = D.add, n = { id: nid(), type: t === "enum" ? "class" : t, name: { act: "", dec: "", class: "", object: "", package: "" }[t] }; if (t === "enum") n.st = "enumeration"; if (BOX[n.type]) { n.attrs = []; n.ops = []; }
      const old = sel && node(sel); push(); [n.x, n.y] = slot(n); snap(n); const prev = m.kind === "act" && (old || m.nodes[m.nodes.length - 1]); m.nodes.push(n);
      if (prev && t !== "init" && prev.type !== "end" && prev.type !== "flow" && (["dec", "fork"].includes(prev.type) || !m.edges.some(e => e.from === prev.id))) { const e = { id: nid(), type: "tr", from: prev.id, to: n.id }; if (prev.type === "dec") e.g = m.edges.some(x => x.from === prev.id && norm(x.g) === "oui") ? "Non" : "Oui"; m.edges.push(e); }
      tool = src = null; sel = n.id; burst = n.id; commit(); const i = $(".insp input"); if (i) i.focus({ preventScroll: true }); return;
    }
    if (D.rel) { tool = tool === D.rel ? null : D.rel; src = sel = null; return render(); }
    if (D.sel) { sel = D.sel; tool = src = null; burst = 0; return render(); }
    if (D.chk) { const x = check(m)[+D.chk]; bad = new Set(x ? x.ids : []); return render(); }
    switch (D.a) {
      case "cancel": tool = src = null; return render();
      case "del": return remove(sel);
      case "wide": case "narrow": { push(); const n = node(sel); n.w = Math.max(80, (n.w || 220) + (D.a === "wide" ? 80 : -60)); return commit(); }
      case "flip": { push(); const e = edge(sel); [e.from, e.to] = [e.to, e.from]; [e.m1, e.m2] = [e.m2, e.m1]; [e.r1, e.r2] = [e.r2, e.r1]; return commit(); }
      case "undo": if (undo.length) { redo.push(JSON.stringify(m)); m = JSON.parse(undo.pop()); sel = src = null; burst = 0; commit(); } return;
      case "redo": if (redo.length) { undo.push(JSON.stringify(m)); m = JSON.parse(redo.pop()); sel = src = null; burst = 0; commit(); } return;
    }
  });
  let drag = null; const pt = ev => { const s = cv.querySelector("svg"), r = s.getBoundingClientRect(), v = s.viewBox.baseVal; return [v.x + (ev.clientX - r.left) * v.width / r.width, (ev.clientY - r.top) * v.height / r.height]; };
  cv.addEventListener("pointerdown", ev => { const g = ev.target.closest(".nd,.ed"); if (!g || ev.button) return; const n = node(g.dataset.id), p = pt(ev); drag = { id: g.dataset.id, g, n, dx: n ? n.x - p[0] : 0, dy: n ? n.y - p[1] : 0, sx: ev.clientX, sy: ev.clientY, before: JSON.stringify(m) }; if (n) try { cv.setPointerCapture(ev.pointerId); } catch (e) {} });
  cv.addEventListener("pointermove", ev => {
    if (!drag || !drag.n) return; if (!drag.moved && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) < 5) return;
    drag.moved = true; const p = pt(ev), n = drag.n; n.x = Math.round(p[0] + drag.dx); n.y = Math.round(p[1] + drag.dy);
    m.nodes.forEach(k => { if (k !== n) { if (Math.abs(k.x - n.x) < 7) n.x = k.x; if (Math.abs(k.y - n.y) < 5) n.y = k.y; } }); snap(n);
    drag.g.setAttribute("transform", `translate(${n.x} ${n.y})`); const uid = cv.querySelector("marker").id.slice(1); cv.querySelector(".es").innerHTML = m.edges.map(e => (m.kind === "act" ? actEdge : boxEdge)(m, e, uid, "")).join("");
  });
  const end = ev => { if (!drag) return; const d = drag; drag = null; if (d.moved) { undo.push(d.before); redo = []; commit(); } else if (ev.type === "pointerup") pick(d.id); };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("keydown", ev => {
    const g = ev.target.closest(".nd,.ed"); if (!g) return; const id = g.dataset.id, n = node(id);
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(id); } else if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); remove(id); }
    else if (n && ev.key.startsWith("Arrow")) { ev.preventDefault(); push(); n.x += ev.key === "ArrowLeft" ? -15 : ev.key === "ArrowRight" ? 15 : 0; n.y += ev.key === "ArrowUp" ? -15 : ev.key === "ArrowDown" ? 15 : 0; snap(n); commit(); }
  });
  render(); return { get: () => clone(m) };
}

/* ---- Écriture compacte des diagrammes de référence ---- */
// act : "id type texte @col,lig [w]" puis "a > b > c" ou "d > e [garde]" ; "<" ou ">" final force le côté.
C.act = (src, lanes, o) => {
  o = o || {}; const m = { kind: "act", nodes: [], edges: [], lanes: lanes || [] }, cw = o.cw || (lanes ? 240 : 225), rh = o.rh || 88; m.lw = lanes ? cw : undefined;
  src.trim().split("\n").map(s => s.trim()).filter(Boolean).forEach(l => {
    let r = /^(\w+) (init|act|dec|merge|fork|join|end|flow)\s*(.*?)\s*@(-?[\d.]+),([\d.]+)(?: w(\d+))?$/.exec(l);
    if (r) { const n = { id: r[1], type: r[2], name: r[3], x: cw / 2 + r[4] * cw, y: (lanes ? 64 : 34) + r[5] * rh }; if (r[6]) n.w = +r[6]; m.nodes.push(n); return; }
    r = /^(.*?)(?:\s*\[(.+)\])?(?:\s+(<<|>>))?$/.exec(l); const p = r[1].split(">").map(s => s.trim());
    for (let i = 0; i < p.length - 1; i++) { if (!m.nodes.some(n => n.id === p[i]) || !m.nodes.some(n => n.id === p[i + 1])) throw new Error("act " + l); const e = { id: "e" + (m.edges.length + 1), type: "tr", from: p[i], to: p[i + 1] }; if (i === p.length - 2) { if (r[2]) e.g = r[2]; if (r[3]) e.side = r[3] === "<<" ? -1 : 1; } m.edges.push(e); }
  });
  return m;
};
// boîtes : "id=Nom@col,lig | attributs ; ... | méthodes ; ..." puis "A 1 -- 0..* B : nom [r1|r2] <ClasseAssoc>"
const boxes = kind => (src, o) => {
  o = o || {}; const m = { kind, nodes: [], edges: [] }, ty = { cls: "class", obj: "object", pkg: "package" }[kind];
  src.trim().split("\n").map(s => s.trim()).filter(Boolean).forEach(l => {
    let r = /^(?:(\w+)=)?(?:«(\w+)»\s*)?([^@|]+?)@([\d.]+),([\d.]+)(?:\^(\d+))?\s*(?:\|([^|]*))?(?:\|(.*))?$/.exec(l);
    if (r) { const sp = s => (s || "").split(";").map(x => x.trim()).filter(Boolean); const n = { id: r[1] || r[3], type: ty, name: r[3], c: +r[4], r: +r[5], attrs: sp(r[7]), ops: sp(r[8]) }; if (r[6]) n.mh = +r[6]; if (r[2]) n.st = r[2]; m.nodes.push(n); return; }
    r = /^(\S+)\s+(?:([\d.*]+)\s+)?(--\|>|o--|\*--|\.\.>|--)\s+(?:([\d.*]+)\s+)?([^\s:[<]+)\s*(?::\s*([^[<]*?))?\s*(?:\[(.*?)\|(.*?)\])?\s*(?:<(\w+)>)?$/.exec(l); if (!r) throw new Error("boîte " + l);
    const e = { id: "e" + (m.edges.length + 1), type: { "--": "assoc", "o--": "aggr", "*--": "comp", "--|>": "gen", "..>": "dep" }[r[3]], from: r[1], to: r[5] }; if (r[2]) e.m1 = r[2]; if (r[4]) e.m2 = r[4]; if (r[6]) e.name = r[6]; if (r[7]) e.r1 = r[7]; if (r[8]) e.r2 = r[8]; if (r[9]) e.ac = r[9];
    [e.from, e.to, e.ac].forEach(i => { if (i && !m.nodes.some(n => n.id === i)) throw new Error("inconnu " + i + " : " + l); }); m.edges.push(e);
  });
  const by = {}, mn = {}; m.nodes.forEach(n => (by[n.id] = n)); m.edges.forEach(e => { const a = by[e.from], b = by[e.to]; if (Math.abs(a.c - b.c) !== 1 || Math.abs(a.r - b.r) > .6) return; const i = Math.floor(Math.min(a.c, b.c)), w = t => (t ? tw(t) : 0); mn[i] = Math.max(mn[i] || 0, Math.max(w(e.m1) + w(e.m2), w(e.r1) + w(e.r2) - w(e.name)) + w(e.name) * .92 + 34 + (e.type === "aggr" || e.type === "comp" ? 24 : 0)); });
  const axis = (k, d, gap, mn) => { const mx = Math.max(...m.nodes.map(n => Math.floor(n[k]))), sz = Array(mx + 2).fill(60), pos = []; m.nodes.forEach(n => { if (Number.isInteger(n[k])) sz[n[k]] = Math.max(sz[n[k]], size(n)[d]); }); let p = 16; for (let i = 0; i <= mx + 1; i++) { pos.push(p + sz[i] / 2); p += sz[i] + Math.max(gap, mn[i] || 0); } return v => { const f = Math.floor(v); return Math.round(pos[f] + (v - f) * (pos[f + 1] - pos[f])); }; };
  const X = axis("c", "w", o.gx || 110, mn), Y = axis("r", "h", o.gy || 66, {}); m.nodes.forEach(n => { n.x = X(n.c); n.y = Y(n.r); delete n.c; delete n.r; }); if (m.edges.some(e => e.from === e.to)) m.nodes.forEach(n => (n.y += 58)); return m;
};
C.cls = boxes("cls"); C.obj = boxes("obj"); C.pkg = boxes("pkg");
C.graph = { draw, check, serialize, read, describe, editor, empty, size, route, boxPath, dims, MULT };
