/* Correction des réponses rédigées. On cherche des idées, pas des phrases : chaque idée accepte plusieurs formulations.
   Le programme ne comprend pas le sens. Sa note est une proposition, que l'étudiant peut revoir avec une justification. */
import { C } from "../coo.js";

const r25 = x => Math.round(x * 4) / 4;
const flat = s => C.norm(s).replace(/[«»"“”()[\]]/g, " ").replace(/'/g, " ").replace(/ +/g, " ").trim();
const lines = s => String(s || "").split("\n").map(x => x.trim()).filter(Boolean);
const why = k => C.WHY[k] || C.WHY.choix;
const err = (crit, cat, concept, what, w, how) => ({ crit, cat, concept, what, why: w || "", how: how || why(concept)[0], avoid: why(concept)[1], ids: [] });

/* ---- Question rédigée : idées attendues par critère ---- */
function texte(q, a, R) {
  const t = flat(String(a.txt || "").replace(/\n/g, " . ")), crit = {}, errs = [], just = [];
  q.crit.forEach(c => {
    const spec = R[c.id], ok = spec.idees.filter(i => i[1].test(t)), no = spec.idees.filter(i => !i[1].test(t));
    const faux = (spec.faux || []).filter(f => f[1].test(t));
    let s = ok.length / spec.idees.length; if (faux.length) s = Math.min(s, .5);
    crit[c.id] = { pts: r25(c.pts * s), note: ok.length ? "Reconnu : " + ok.map(i => i[0]).join(" ; ") + "." : "Aucune idée attendue n'a été reconnue." };
    if (s === 1) just.push(c.label + ".");
    faux.forEach(f => errs.push(err(c.id, "enonce", c.concept, f[0], f[2])));
    if (no.length) errs.push(err(c.id, "justification", c.concept, "Je n'ai pas reconnu : " + no.map(i => i[0]).join(" ; ") + ".", "L'idée manque, ou elle est écrite avec des mots que le programme ne connaît pas. Relis ta phrase avec la réponse attendue."));
  });
  return { crit, errs, just };
}

/* ---- Description textuelle : structure, puis idées ---- */
const NUM = /^(\d+)\s*[.):-]\s*(?!\s*[a-z]\s*[.):\d])(.*)$/i, ALT = /^(\d+)\s*[.\-]?\s*([a-z])(?![a-zà-ÿ])\s*(?:[.\-]\s*(\d+))?\s*[.):-]?\s*(.*)$/i;
function lire(a) {
  const nom = lines(a.nominal).map((l, i) => { const m = NUM.exec(l); return { n: m ? +m[1] : i + 1, num: !!m, t: flat(m ? m[2] : l) }; });
  const alt = lines(a.alt).map(l => { const m = ALT.exec(l); return m ? { n: +m[1], l: m[2].toLowerCase(), sub: m[3] ? +m[3] : 0, t: flat(m[4]) } : { n: 0, t: flat(l) }; });
  return { nom, alt };
}
function description(q, a, R) {
  const { nom, alt } = lire(a), crit = {}, errs = [], just = [], c = id => q.crit.find(x => x.id === id);
  const put = (id, parts) => { // parts : [poids, note entre 0 et 1, erreur éventuelle]
    const k = c(id), s = parts.reduce((t, p) => t + p[0] * p[1], 0) / parts.reduce((t, p) => t + p[0], 0);
    crit[id] = { pts: r25(k.pts * s), note: "" }; if (s > .99) just.push(k.label + ".");
    parts.forEach(p => { if (p[1] < 1 && p[2]) errs.push(Object.assign({ crit: id }, p[2])); });
  };
  const E = (cat, what, w, how) => err("", cat, "description", what, w, how);
  // Cadre
  const act = flat(a.acteurs), pre = flat(a.pre), post = flat(a.post), noAct = R.acteurs.filter(x => !x[1].test(act));
  const preAct = /^(le |la |l |les )?\S+ (demande|clique|choisi|saisi|selectionne|remplit)/.test(pre) || /^(demander|cliquer|choisir|saisir|remplir)/.test(pre);
  put("cadre", [
    [2, 1 - noAct.length / R.acteurs.length, E("acteur", "Acteurs non reconnus : " + noAct.map(x => x[0]).join(", ") + ".", "Le cadre cite l'acteur qui déclenche le cas et tous ceux que le cas sollicite.")],
    [1, flat(a.objectif).length > 8 ? 1 : 0, E("oubli", "L'objectif manque ou reste trop court.", "L'objectif dit ce que l'acteur obtient à la fin.")],
    [1.5, pre.length < 6 ? 0 : preAct ? .4 : 1, preAct ? E("enonce", "Ta précondition décrit une action.", "Une précondition est un état déjà vrai avant le début. Une action est une étape du scénario.") : E("oubli", "La précondition manque.", "Elle dit ce qui doit être vrai avant de commencer.")],
    [1.5, post.length < 6 ? 0 : R.post.test(post) ? 1 : .5, E("enonce", post.length < 6 ? "La postcondition manque." : `Je n'ai pas reconnu le résultat attendu dans ta postcondition : ${R.postN}.`, "La postcondition dit ce qui a changé dans le système quand le cas a réussi.")]
  ]);
  // Nominal
  const all = nom.map(x => x.t).join(" . "), sys = nom.filter(x => /^(le |la )?(systeme|application|plateforme|site|logiciel)\b/.test(x.t)).length, hum = nom.length - sys;
  const noN = R.etapes.filter(x => !x[1].test(all)), numd = nom.filter(x => x.num).length / Math.max(1, nom.length), ordre = nom.every((x, i) => !i || x.n > nom[i - 1].n);
  const si = nom.find(x => /\b(sinon|insuffisant|refuse|invalide|n est pas valide|n est plus valide|est complete?)\b/.test(x.t) && !R.nominalOk);
  let rang = 0; const melange = R.etapes.some(x => { const k = nom.map((y, i) => (x[1].test(y.t) ? i : -1)).filter(i => i >= 0); if (!k.length) return false; const j = k.find(i => i >= rang); if (j == null) return true; rang = j; return false; });
  put("nominal", [
    [1.2, numd > .8 && ordre ? 1 : numd > .4 ? .5 : 0, E("notation", ordre ? "Toutes les étapes ne sont pas numérotées." : "La numérotation des étapes n'est pas croissante.", "Les numéros servent à rattacher les scénarios alternatifs.")],
    [1.3, nom.length < 4 ? .3 : sys && hum > 0 ? (sys >= 2 && hum >= 2 ? 1 : .7) : .2, E("enonce", nom.length < 4 ? "Le scénario est trop court." : "On ne voit pas assez l'alternance entre l'acteur et le système.", "Une étape commence par celui qui agit : « Le client… », puis « Le système… ».")],
    [5, 1 - noN.length / R.etapes.length, E("oubli", "Étapes non reconnues : " + noN.map(x => x[0]).join(" ; ") + ".", "Ces étapes viennent de l'énoncé, ou elles sont nécessaires pour arriver au résultat.")],
    [.8, melange ? 0 : 1, E("enonce", "Vérifie l'ordre : une étape arrive avant celle dont elle dépend.", "Dans un scénario nominal, chaque étape utilise le résultat des précédentes.")],
    [.7, si ? 0 : 1, E("enonce", `L'étape ${si ? si.n : ""} raconte un problème.`, "Le scénario nominal raconte le cas où tout se passe bien. Le problème va dans les alternatives.")]
  ]);
  // Alternatives : l'idée est là, elle est rattachée à la bonne étape, et elle a une suite
  const groups = {}; alt.forEach(x => { const k = x.n + (x.l || ""); (groups[k] = groups[k] || []).push(x); });
  const G = Object.values(groups).map(g => ({ n: g[0].n, t: g.map(x => x.t).join(" . "), sub: g.some(x => x.sub) || /fin|retour|informe|refus|annul|reprend|aller|va a l etape|termine/.test(g.map(x => x.t).join(" ")) }));
  put("alt", R.alternatives.map(([n, re, cible]) => {
    const h = G.filter(g => re.test(g.t)); if (!h.length) return [1, 0, E("oubli", `Il manque l'alternative : ${n}.`, "Chaque condition de l'énoncé qui change la suite devient un scénario alternatif.")];
    const g = h.find(x => x.n) || h[0]; if (!g.n) return [1, .5, E("notation", `« ${n} » n'est rattachée à aucune étape.`, "Écris le numéro de l'étape, puis une lettre : 4.a, puis 4.a.1.")];
    const s = nom.filter(x => Math.abs(x.n - g.n) <= 1); if (!nom.some(x => x.n === g.n)) return [1, .6, E("incoherence", `« ${n} » renvoie à l'étape ${g.n}, qui n'existe pas dans ton scénario nominal.`, "")];
    if (cible && nom.some(x => cible.test(x.t)) && !s.some(x => cible.test(x.t))) return [1, .6, E("incoherence", `« ${n} » est rattachée à l'étape ${g.n}. Cette étape ne parle pas de cette vérification.`, "L'alternative part de l'étape où le problème apparaît.")];
    return g.sub ? [1, 1] : [1, .8, E("oubli", `« ${n} » : dis ce qui se passe ensuite.`, "Une alternative se termine par « Fin du cas » ou par un retour à une étape.")];
  }));
  // Règles de l'énoncé
  const tout = [pre, all, alt.map(x => x.t).join(" . "), post].join(" . "), noR = R.regles.filter(x => !x[1].test(tout));
  put("regles", [[1, 1 - noR.length / R.regles.length, E("enonce", "Règles non reconnues : " + noR.map(x => x[0]).join(" ; ") + ".", "Reprends l'énoncé phrase par phrase : chaque règle doit se voir quelque part.")]]);
  if (/authentifi|connecte/.test(pre) && nom[0] && /s authentifi|se connecte/.test(nom[0].t)) errs.push(Object.assign(E("incoherence", "L'authentification est à la fois en précondition et à l'étape 1.", "Si c'est déjà vrai avant le début, ce n'est plus une étape."), { crit: "cadre" }));
  return { crit, errs, just };
}

function corrige(q, a) {
  const R = C.attendus[q.key], r = (q.type === "desc" ? description : texte)(q, a || {}, R);
  return Object.assign({ mode: "auto", vars: [], diffs: [], synth: "" }, r);
}
C.textes = { corrige, flat, lire };
