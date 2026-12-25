/* Dessin, lecture, contrôle et édition d'un diagramme de cas d'utilisation. */
import { C } from "../coo.js";

const esc = C.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = C.norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").replace(/\s+/g, " ").trim();
let seq = 0;
const REL = C.REL = {
  assoc: "association", secondary: "association «secondary»", include: "«include»", extend: "«extend»", gen: "généralisation"
};
const isActor = n => n.type !== "uc";
const W0 = 960, FX = 180;

function wrap(t, max) {
  const out = []; let l = "";
  String(t || "").split(/\s+/).forEach(w => { if ((l + " " + w).trim().length > max && l) { out.push(l); l = w; } else l = (l + " " + w).trim(); });
  if (l) out.push(l);
  return out.length ? out.slice(0, 4) : [""];
}
function size(n) {
  if (n.type === "uc") { const k = wrap(n.name, 18).length; return { rx: 98, ry: k > 2 ? 24 + k * 8 : 31 }; }
  if (n.type === "system") return { w: 138, h: 40 + wrap(n.name, 16).length * 18 };
  return { w: 46, h: 78 };
}
function border(n, tx, ty) {
  const dx = tx - n.x, dy = ty - n.y, s = size(n);
  if (!dx && !dy) return [n.x, n.y];
  if (n.type === "uc") { const k = 1 / Math.sqrt((dx * dx) / (s.rx * s.rx) + (dy * dy) / (s.ry * s.ry)); return [n.x + dx * k, n.y + dy * k]; }
  const below = n.type === "actor" && dy > 0 ? 64 + (wrap(n.name, 16).length - 1) * 18 : s.h / 2 + 4; // passe sous le nom de l'acteur
  const k = Math.min(Math.abs((s.w / 2 + 4) / (dx || 1e-6)), Math.abs(below / (dy || 1e-6)));
  return [n.x + dx * k, n.y + dy * k];
}
function dims(m) {
  const W = m.w || W0;
  let low = 0; m.nodes.forEach(n => { low = Math.max(low, n.y + size(n).h / 2 || n.y + size(n).ry); });
  const H = Math.max(m.h || 320, low + 60);
  return { W, H, fx: FX, fy: 14, fw: W - FX * 2, fh: H - 28 };
}
function nodeSvg(n, cls) {
  const s = size(n);
  if (n.type === "uc") {
    const L = wrap(n.name || "Sans nom", 18);
    return `<g class="nd uc ${cls}" data-id="${esc(n.id)}" transform="translate(${n.x} ${n.y})"><ellipse rx="${s.rx}" ry="${s.ry}"/>${L.map((t, i) => `<text y="${(i - (L.length - 1) / 2) * 18 + 5}">${esc(t)}</text>`).join("")}</g>`;
  }
  const L = wrap(n.name || "Sans nom", 16);
  if (n.type === "system")
    return `<g class="nd sy ${cls}" data-id="${esc(n.id)}" transform="translate(${n.x} ${n.y})"><rect x="${-s.w / 2}" y="${-s.h / 2}" width="${s.w}" height="${s.h}"/><text class="st" y="${-s.h / 2 + 18}">«actor»</text>${L.map((t, i) => `<text y="${-s.h / 2 + 38 + i * 18}">${esc(t)}</text>`).join("")}</g>`;
  return `<g class="nd ac ${cls}" data-id="${esc(n.id)}" transform="translate(${n.x} ${n.y})"><rect class="hit" x="-60" y="-42" width="120" height="${88 + L.length * 18}"/><circle cy="-28" r="11"/><path d="M0 -17V12M-19 -7H19M0 12L-16 36M0 12L16 36"/>${L.map((t, i) => `<text y="${54 + i * 18}">${esc(t)}</text>`).join("")}</g>`;
}
function edgeSvg(m, e, uid, cls) {
  const a = m.nodes.find(n => n.id === e.from), b = m.nodes.find(n => n.id === e.to);
  if (!a || !b) return "";
  const p = border(a, b.x, b.y), q = border(b, a.x, a.y);
  const dash = e.type === "include" || e.type === "extend";
  const mk = dash ? `marker-end="url(#o${uid})"` : e.type === "gen" ? `marker-end="url(#t${uid})"` : "";
  const lab = e.type === "include" ? "«include»" : e.type === "extend" ? "«extend»" : e.secondary ? "«secondary»" : "";
  const f = e.lab == null ? .5 : e.lab;
  const mx = p[0] + (q[0] - p[0]) * f, my = p[1] + (q[1] - p[1]) * f;
  const flat = Math.abs(q[1] - p[1]) < 26;
  return `<g class="ed ${cls}" data-id="${esc(e.id)}"><path class="hit" d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}"/><path class="ln" d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" ${dash ? 'stroke-dasharray="7 5"' : ""} ${mk}/>${lab ? `<text x="${mx}" y="${my + (flat ? -8 : 5)}">${lab}</text>` : ""}</g>`;
}
// opts : visible (Set d'ids), fresh (Set), bad (Set), sel, label
function draw(m, o) {
  o = o || {}; const uid = "u" + (++seq), d = dims(m);
  const vis = id => !o.visible || o.visible.has(id);
  const cl = id => (o.fresh && o.fresh.has(id) ? "fresh " : "") + (o.bad && o.bad.has(id) ? "bad " : "") + (o.sel === id ? "sel " : "") + (o.src === id ? "src " : "");
  const frame = vis("frame");
  // hors édition, on retire les marges vides quand il n'y a pas d'acteur de ce côté
  const act = m.nodes.filter(isActor), x0 = !o.edit && !act.some(n => n.x < d.fx) ? d.fx - 12 : 0, x1 = !o.edit && !act.some(n => n.x > d.fx + d.fw) ? d.fx + d.fw + 12 : d.W;
  return `<svg class="uml" viewBox="${x0} 0 ${x1 - x0} ${d.H}" style="min-width:${Math.round((x1 - x0) * .78)}px;max-width:${Math.round((x1 - x0) * 1.15)}px" ${o.edit ? 'role="group"' : 'role="img"'} aria-label="${esc(o.label || describe(m))}"><defs>
<marker id="o${uid}" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L11 6L1 11" fill="none" stroke="#151515" stroke-width="1.6"/></marker>
<marker id="t${uid}" viewBox="0 0 18 18" refX="17" refY="9" markerWidth="18" markerHeight="18" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L17 9L1 17Z" fill="#fff" stroke="#151515" stroke-width="1.6"/></marker></defs>
${frame ? `<g class="fr ${cl("frame")}"><rect x="${d.fx}" y="${d.fy}" width="${d.fw}" height="${d.fh}"/><text x="${d.fx + d.fw / 2}" y="${d.fy + 25}">${esc(m.system || "")}</text></g>` : ""}
<g class="es">${m.edges.filter(e => vis(e.id)).map(e => edgeSvg(m, e, uid, cl(e.id))).join("")}</g><g class="ns">${m.nodes.filter(n => vis(n.id)).map(n => nodeSvg(n, cl(n.id))).join("")}</g></svg>`;
}
const nm = (m, id) => { const n = m.nodes.find(x => x.id === id); return n ? n.name || "Sans nom" : "?"; };
function read(m, e) {
  const a = nm(m, e.from), b = nm(m, e.to), na = m.nodes.find(n => n.id === e.from), nb = m.nodes.find(n => n.id === e.to);
  const A = na && isActor(na), B = nb && isActor(nb);
  if (e.type === "assoc" ? A === B : e.type === "gen" ? A !== B : A || B) return `${a} et ${b} : cette relation est impossible entre ces deux éléments.`;
  if (e.type === "include") return `Chaque fois qu'on fait « ${a} », on fait aussi « ${b} ».`;
  if (e.type === "extend") return `« ${a} » s'ajoute parfois à « ${b} », qui marche aussi sans.`;
  if (e.type === "gen") return na && nb && isActor(na) && isActor(nb) ? `${a} peut faire tout ce que fait ${b}.` : `« ${a} » est une façon de « ${b} ».`;
  const act = na && isActor(na) ? a : b, uc = na && isActor(na) ? b : a;
  return e.secondary ? `${act} est sollicité par « ${uc} » et aide à le terminer.` : `${act} déclenche ou utilise « ${uc} ».`;
}
function describe(m) {
  return `Diagramme de cas d'utilisation ${m.system || ""}. ` + m.edges.map(e => read(m, e)).join(" ");
}
const VERB = /^(s'|se |me )?[a-z-]*(er|ir|oir|re)(?![a-z])/;
function check(m) {
  const out = [], by = {}; m.nodes.forEach(n => (by[n.id] = n));
  const add = (lvl, ids, msg, concept) => out.push({ lvl, ids, msg, concept, cat: "notation" });
  const d = dims(m);
  m.edges.forEach(e => {
    const a = by[e.from], b = by[e.to]; if (!a || !b) return;
    const A = isActor(a), B = isActor(b);
    if (e.type === "assoc" && A && B) add("err", [e.id], `« ${a.name} » et « ${b.name} » sont deux acteurs. La seule relation possible entre eux est la généralisation.`, "heritage");
    if (e.type === "assoc" && !A && !B) add("err", [e.id], `Une association relie un acteur à un cas, jamais deux cas. Entre « ${a.name} » et « ${b.name} », choisis include, extend ou généralisation, ou enlève le trait.`, "association");
    if ((e.type === "include" || e.type === "extend") && (A || B)) add("err", [e.id], `${REL[e.type]} relie deux cas d'utilisation. Un acteur ne peut pas être au bout de cette flèche.`, e.type);
    if (e.type === "gen" && A !== B) add("err", [e.id], `Une généralisation relie deux éléments de même nature : deux acteurs ou deux cas.`, "gencas");
    if (e.type === "include" && m.edges.some(x => x.type === "include" && x.from === e.to && x.to === e.from) && e.from < e.to) add("err", [e.id], `« ${a.name} » et « ${b.name} » s'incluent l'un l'autre. C'est une boucle sans fin.`, "include");
  });
  m.nodes.forEach(n => {
    if (isActor(n) && n.x > d.fx - 10 && n.x < d.fx + d.fw + 10) add("err", [n.id], `« ${n.name} » est dans la frontière. Un acteur est externe au système : place-le dehors.`, "frontiere");
    const linked = m.edges.some(e => e.from === n.id || e.to === n.id);
    if (!linked) add("warn", [n.id], isActor(n) ? `« ${n.name} » n'est relié à rien. Que fait cet acteur avec le système ?` : `« ${n.name} » est isolé. Qui le déclenche, ou quel cas l'utilise ?`, "association");
    if (n.type === "uc" && n.name && !VERB.test(norm(n.name))) add("warn", [n.id], `« ${n.name} » ne commence pas par un verbe à l'infinitif. Un cas d'utilisation nomme une action.`, "cas");
  });
  const seen = {};
  m.nodes.forEach(n => { const k = norm(n.name); if (k && seen[k]) add("warn", [n.id, seen[k]], `« ${n.name} » apparaît deux fois.`, "cas"); seen[k] = n.id; });
  if (m.nodes.some(n => n.type === "uc") && !String(m.system || "").trim()) add("warn", ["frame"], "La frontière n'a pas de nom de système.", "frontiere");
  m.edges.filter(e => e.type === "include").forEach(e => {
    const f = m.edges.find(x => x.type === "include" && x.from === e.to), g = f && m.edges.find(x => x.type === "include" && x.from === f.to);
    if (g && g.to !== e.from) add("warn", [e.id, f.id, g.id], "Quatre cas enchaînés par include : vérifie que tu ne racontes pas un déroulement. L'ordre des étapes appartient au scénario, pas à ce diagramme.", "include");
  });
  return out;
}
function serialize(m) {
  const t = { actor: "acteur humain (stick man)", system: "acteur système ou matériel (classeur «actor»)", uc: "cas d'utilisation" };
  return [`Frontière du système : "${m.system || "(sans nom)"}"`, "Éléments :"].concat(
    m.nodes.map(n => `- ${n.name || "(sans nom)"} : ${t[n.type]}`), ["Relations :"],
    m.edges.map(e => `- ${nm(m, e.from)} --${e.secondary ? REL.secondary : REL[e.type]}--> ${nm(m, e.to)}${e.type === "assoc" ? " (trait continu sans flèche)" : ""}`)).join("\n");
}

/* ---- Lecteur pas à pas ---- */
function player(host, m, steps, opts) {
  opts = opts || {}; let i = opts.start == null ? 0 : opts.start;
  const id = "p" + (++seq);
  host.innerHTML = `<div class="player"><div class="cv" tabindex="0" aria-label="Diagramme, défile horizontalement si besoin"></div><div class="cap" aria-live="polite"></div><div class="pbar"><button class="btn o" data-a="prev">Précédent</button><span class="cnt"></span><button class="btn k" data-a="next">Suivant</button><button class="btn t" data-a="all">Tout voir</button></div></div>`;
  const $ = s => host.querySelector(s);
  function show() {
    const vis = new Set(), all = i >= steps.length;
    steps.slice(0, all ? steps.length : i + 1).forEach(s => s.add.forEach(x => vis.add(x)));
    $(".cv").innerHTML = C.dg.draw(m, { visible: vis, fresh: all ? null : new Set(steps[i].add) });
    const txt = all ? (opts.end || "Diagramme complet. Relis chaque trait à voix haute avec sa phrase.") : steps[i].t;
    $(".cap").innerHTML = txt;
    $(".cnt").textContent = all ? "Complet" : `Étape ${i + 1} sur ${steps.length}`;
    $('[data-a="prev"]').disabled = i === 0; $('[data-a="next"]').disabled = all; $('[data-a="all"]').disabled = all;
  }
  host.querySelector(".pbar").addEventListener("click", ev => {
    const a = ev.target.closest("[data-a]"); if (!a) return;
    i = a.dataset.a === "prev" ? i - 1 : a.dataset.a === "next" ? i + 1 : steps.length; show();
  });
  host.id = host.id || id; show();
}

// Le dessin ne saute pas à l'écran quand le panneau du dessus change de hauteur
C.steady = (el, fn) => { const y = el.getBoundingClientRect().top; fn(); const d = el.getBoundingClientRect().top - y; if (Math.abs(d) > 1 && y < innerHeight && y > -el.offsetHeight) scrollBy(0, d); };
/* ---- Éditeur ---- */
const empty = w => ({ system: "", w: w || W0, h: 520, nodes: [], edges: [] });
function editor(host, model, o) {
  o = Object.assign({ live: true, onChange() {} }, o || {});
  let m = JSON.parse(JSON.stringify(model && model.nodes ? model : empty(o.w)));
  let sel = null, tool = null, src = null, undo = [], redo = [], bad = new Set(), naming = null;
  const u = "e" + (++seq);
  host.innerHTML = `<div class="ed-box">
<div class="tb" role="toolbar" aria-label="Ajouter un élément"><span class="tl">Ajouter</span><button data-add="actor">Acteur humain</button><button data-add="system">Acteur système</button><button data-add="uc">Cas d'utilisation</button></div>
<div class="tb" role="toolbar" aria-label="Relier deux éléments"><span class="tl">Relier</span><button data-rel="assoc">Association</button><button data-rel="secondary">«secondary»</button><button data-rel="include">«include»</button><button data-rel="extend">«extend»</button><button data-rel="gen">Généralisation</button><span class="sp"></span><button data-a="undo" aria-label="Annuler la dernière action">Annuler</button><button data-a="redo" aria-label="Rétablir">Rétablir</button></div>
<div class="insp" aria-live="polite"></div>
<div class="cv" ></div>
<div class="ed-foot"><label for="${u}s">Nom du système (frontière)</label><input id="${u}s" class="sysname" autocomplete="off" placeholder="À lire dans l'énoncé" maxlength="60"></div>
<details class="alt"><summary>Ajouter une relation sans la souris</summary><form class="relform"><label>Départ<select name="f"></select></label><label>Relation<select name="r">${Object.keys(REL).map(k => `<option value="${k}">${REL[k]}</option>`).join("")}</select></label><label>Arrivée<select name="t"></select></label><button class="btn k">Ajouter</button></form></details>
<div class="reads"></div><div class="chk" aria-live="polite"></div></div>`;
  const $ = s => host.querySelector(s), cv = $(".cv");
  const node = id => m.nodes.find(n => n.id === id), edge = id => m.edges.find(e => e.id === id);
  const nid = () => "n" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const push = () => { undo.push(JSON.stringify(m)); if (undo.length > 60) undo.shift(); redo = []; };
  function commit() { bad.clear(); render(); o.onChange(JSON.parse(JSON.stringify(m))); }
  function slot(type) {
    const d = dims(m), xs = [];
    const free = (x, y) => !m.nodes.some(n => Math.abs(n.x - x) < (type === "uc" ? 180 : 90) && Math.abs(n.y - y) < (type === "uc" ? 74 : 110));
    if (type === "uc") { for (let x = d.fx + 115; x <= d.fx + d.fw - 105; x += Math.max(230, (d.fw - 230) / Math.max(1, Math.floor((d.fw - 230) / 230)))) xs.push(x); }
    else xs.push(90, d.W - 90);
    if (type === "system") xs.reverse();
    if (type === "uc") { // une colonne après l'autre : les traits ne passent pas derrière les ellipses
      const rows = Math.max(5, Math.floor((d.H - 60) / 96));
      for (const x of xs) for (let r = 0; r < rows; r++) if (free(x, 92 + r * 96)) return [Math.round(x), 92 + r * 96];
    }
    for (let y = type === "uc" ? 92 : 80; y < 3000; y += type === "uc" ? 96 : 130) for (const x of xs) if (free(x, y)) return [Math.round(x), y];
    return [xs[0], 90];
  }
  function clampNode(n) {
    const d = dims(m);
    n.x = Math.max(n.type === "uc" ? d.fx + 102 : 66, Math.min(n.type === "uc" ? d.fx + d.fw - 102 : d.W - 66, n.x));
    n.y = Math.max(n.type === "uc" ? 78 : 50, Math.min(1600, n.y));
  }
  function insp() {
    const box = $(".insp"); let h = "";
    if (naming) {
      const L = { actor: "Nom de l'acteur humain", system: "Nom du système ou du matériel externe", uc: "Nom du cas (verbe à l'infinitif)" };
      h = `<form class="nm"><label for="${u}n">${L[naming.type]}</label><input id="${u}n" autocomplete="off" maxlength="60" value="${esc(naming.name)}"><button class="btn k">${naming.id ? "Renommer" : "Ajouter"}</button><button type="button" class="btn o" data-a="cancel">Fermer</button></form>`;
    } else if (tool) {
      h = `<p><b>${esc(REL[tool][0].toUpperCase() + REL[tool].slice(1))}.</b> ${src ? `Départ : ${esc(nm(m, src))}. Choisis maintenant l'arrivée.` : "Choisis le départ, puis l'arrivée."}</p><button class="btn o" data-a="cancel">Arrêter</button>`;
    } else if (sel && node(sel)) {
      h = `<p><b>${esc(node(sel).name)}</b></p><button class="btn o" data-a="rename">Renommer</button><button class="btn o" data-a="del">Supprimer</button>`;
    } else if (sel && edge(sel)) {
      h = `<p>${esc(o.live ? read(m, edge(sel)) : nm(m, edge(sel).from) + ", " + (edge(sel).secondary ? "«secondary»" : REL[edge(sel).type]) + ", " + nm(m, edge(sel).to))}</p>${edge(sel).type !== "assoc" ? '<button class="btn o" data-a="flip">Inverser la flèche</button>' : ""}<button class="btn o" data-a="del">Supprimer</button>`;
    } else h = `<p>${m.nodes.length ? "Touche un élément pour le modifier. Glisse-le pour le déplacer." : o.live ? "Commence par les acteurs : qui est dehors et agit directement ?" : "Ajoute un premier élément."}</p>`;
    C.steady($(".cv"), () => (box.innerHTML = h));
  }
  function render(keep) {
    const act = document.activeElement, fid = act && cv.contains(act) ? act.dataset.id : null;
    cv.innerHTML = draw(m, { sel, src, bad, edit: true, label: "Zone de dessin" });
    cv.querySelectorAll(".nd,.ed").forEach(g => {
      g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
      const n = node(g.dataset.id); g.setAttribute("aria-label", n ? `${n.type === "uc" ? "Cas" : "Acteur"} ${n.name}` : o.live ? read(m, edge(g.dataset.id)) : "Relation");
    });
    if (fid) { const g = cv.querySelector(`[data-id="${CSS.escape(fid)}"]`); if (g) g.focus({ preventScroll: true }); }
    host.querySelectorAll("[data-rel]").forEach(b => b.setAttribute("aria-pressed", String(tool === b.dataset.rel)));
    $('[data-a="undo"]').disabled = !undo.length; $('[data-a="redo"]').disabled = !redo.length;
    const s = $(".sysname"); if (s !== document.activeElement) s.value = m.system || "";
    const opts = m.nodes.map(n => `<option value="${esc(n.id)}">${esc(n.name)}</option>`).join("");
    host.querySelectorAll(".relform select").forEach(x => { if (x.name !== "r") { const v = x.value; x.innerHTML = opts; if (node(v)) x.value = v; } });
    if (!keep) insp();
    $(".reads").innerHTML = o.live && m.edges.length ? `<h4>Tes relations, lues en français</h4><ul>${m.edges.map(e => `<li><button data-sel="${esc(e.id)}"><b>${esc(e.secondary ? "«secondary»" : REL[e.type][0].toUpperCase() + REL[e.type].slice(1))} :</b> ${esc(read(m, e))}</button></li>`).join("")}</ul>` : "";
    const c = o.live ? check(m) : [];
    $(".chk").innerHTML = o.live && m.nodes.length ? `<h4>Contrôle de la notation</h4>${c.length ? `<ul>${c.map((x, i) => `<li class="${x.lvl}"><button data-chk="${i}"><b>${x.lvl === "err" ? "✕ Erreur" : "! À vérifier"}</b> ${esc(x.msg)}</button></li>`).join("")}</ul>` : '<p class="okl"><b>✓ Notation correcte.</b> Cela ne dit pas encore si ton diagramme répond à l\'énoncé.</p>'}` : "";
  }
  function link(a, b, t) {
    if (a === b) return;
    const type = t === "secondary" ? "assoc" : t;
    const dup = m.edges.find(e => (e.from === a && e.to === b) || (type === "assoc" && e.type === "assoc" && e.from === b && e.to === a));
    push();
    if (dup) { dup.type = type; dup.secondary = t === "secondary"; } else m.edges.push({ id: nid(), type, from: a, to: b, secondary: t === "secondary" });
    src = null; sel = null; commit();
  }
  function pick(id) {
    if (tool) {
      if (!node(id)) return;
      if (!src) { src = id; render(); } else if (src === id) { src = null; render(); } else link(src, id, tool);
    } else { naming = null; sel = sel === id ? null : id; render(); }
  }
  function remove(id) {
    if (!id) return; push();
    m.edges = m.edges.filter(e => e.id !== id && e.from !== id && e.to !== id); m.nodes = m.nodes.filter(n => n.id !== id);
    sel = null; commit();
  }
  function ask(type, id) { tool = src = null; sel = id || null; naming = { type, id, name: id ? node(id).name : "" }; render(); const i = $(".nm input"); i.focus({ preventScroll: true }); i.select(); }
  host.addEventListener("submit", ev => {
    ev.preventDefault();
    if (ev.target.matches(".nm")) {
      const v = ev.target.querySelector("input").value.replace(/\s+/g, " ").trim(); if (!v) return;
      push();
      if (naming.id) { node(naming.id).name = v; naming = null; commit(); }
      else { const [x, y] = slot(naming.type); m.nodes.push({ id: nid(), type: naming.type, name: v, x, y }); const t = naming.type; commit(); ask(t); }
    } else if (ev.target.matches(".relform")) { const f = ev.target.elements; if (f.f.value && f.t.value) link(f.f.value, f.t.value, f.r.value); }
  });
  host.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.add) return ask(b.dataset.add);
    if (b.dataset.rel) { tool = tool === b.dataset.rel ? null : b.dataset.rel; src = sel = naming = null; return render(); }
    if (b.dataset.sel) { sel = b.dataset.sel; tool = src = naming = null; return render(); }
    if (b.dataset.chk) { const x = check(m)[+b.dataset.chk]; bad = new Set(x ? x.ids : []); return render(); }
    switch (b.dataset.a) {
      case "cancel": tool = src = naming = null; return render();
      case "rename": return ask(node(sel).type, sel);
      case "del": return remove(sel);
      case "flip": { push(); const e = edge(sel); [e.from, e.to] = [e.to, e.from]; return commit(); }
      case "undo": if (undo.length) { redo.push(JSON.stringify(m)); m = JSON.parse(undo.pop()); sel = src = null; commit(); } return;
      case "redo": if (redo.length) { undo.push(JSON.stringify(m)); m = JSON.parse(redo.pop()); sel = src = null; commit(); } return;
    }
  });
  $(".sysname").addEventListener("input", ev => { m.system = ev.target.value; cv.querySelector(".fr text").textContent = m.system; o.onChange(JSON.parse(JSON.stringify(m))); });
  $(".sysname").addEventListener("change", () => render());
  let drag = null;
  const pt = ev => { const r = cv.querySelector("svg").getBoundingClientRect(), d = dims(m); return [(ev.clientX - r.left) * d.W / r.width, (ev.clientY - r.top) * d.H / r.height]; };
  cv.addEventListener("pointerdown", ev => {
    const g = ev.target.closest(".nd,.ed"); if (!g || ev.button) { return; }
    const n = node(g.dataset.id), p = pt(ev);
    drag = { id: g.dataset.id, g, n, dx: n ? n.x - p[0] : 0, dy: n ? n.y - p[1] : 0, sx: ev.clientX, sy: ev.clientY, moved: false, before: JSON.stringify(m) };
    if (n) try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  cv.addEventListener("pointermove", ev => {
    if (!drag || !drag.n) return;
    if (!drag.moved && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) < 5) return;
    drag.moved = true; const p = pt(ev);
    drag.n.x = Math.round(p[0] + drag.dx); drag.n.y = Math.round(p[1] + drag.dy); clampNode(drag.n);
    drag.g.setAttribute("transform", `translate(${drag.n.x} ${drag.n.y})`);
    const uid = cv.querySelector("marker").id.slice(1);
    cv.querySelector(".es").innerHTML = m.edges.map(e => edgeSvg(m, e, uid, "")).join("");
  });
  const end = ev => {
    if (!drag) { return; } const d = drag; drag = null;
    if (d.moved) { undo.push(d.before); redo = []; commit(); } else if (ev.type === "pointerup") pick(d.id);
  };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("keydown", ev => {
    const g = ev.target.closest(".nd,.ed"); if (!g) return; const id = g.dataset.id, n = node(id);
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(id); }
    else if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); remove(id); }
    else if (n && ev.key.startsWith("Arrow")) { ev.preventDefault(); push(); n.x += ev.key === "ArrowLeft" ? -15 : ev.key === "ArrowRight" ? 15 : 0; n.y += ev.key === "ArrowUp" ? -15 : ev.key === "ArrowDown" ? 15 : 0; clampNode(n); commit(); }
  });
  render();
  return { get: () => JSON.parse(JSON.stringify(m)), mark(ids) { bad = new Set(ids); render(); } };
}
C.uml = { draw, player, editor, check, serialize, read, empty, isActor, describe };
