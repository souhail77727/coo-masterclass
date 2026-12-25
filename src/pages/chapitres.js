import { C } from "../coo.js";
import { printBtn } from "../app/impression.js";
import { $, $$, CH, LV, V, caseScore, casesOf, conceptHref, dg, draft, esc, head, low, main, mini, num, pl, prog, quiz, stepDone, store, table, ul } from "../app/outils.js";

/* ---- Chapitres ---- */
const chapNav = (d, id) => { const p = prog.all(); return `<nav class="steps" aria-label="Étapes : ${d.name}"><a href="#cours" aria-label="Tous les cours">←</a>${d.steps.map(s => `<a href="#${s[0]}" ${s[0] === id ? 'aria-current="page"' : ""}>${stepDone(s[0], p) ? "✓ " : ""}${s[1]}</a>`).join("")}</nav>`; };
const nextBar = (d, id) => { const i = d.steps.findIndex(s => s[0] === id), n = d.steps[i + 1], nd = C.chapters[d.n + 1], to = n ? n[0] : nd ? nd.home : "examen"; return `<div class="sec row"><button class="btn" data-done="${id}" data-to="${to}">${n ? "J'ai compris, suite : " + low(n[1]) : nd ? `Fiche terminée, passer au chapitre ${nd.n}` : "Fiche terminée, passer aux examens"}</button></div>`; };
document.addEventListener("click", ev => { const b = ev.target.closest("[data-done]"); if (b) { if (!/etudes$/.test(b.dataset.done)) prog.step(b.dataset.done); location.hash = b.dataset.to; } });
const getM = path => path.split(".").reduce((o, k) => o[k], C);
const fiche = d => { const F = d.fiche, p = prog.all(), ck = i => (d.n === 1 ? "f" : "f-" + d.id + "-") + i; return `<div class="g"><section class="c w s7"><h2>Définitions</h2>${table(null, F.defs)}</section>
<section class="c ${d.col} s5"><h2>Méthode rapide</h2>${ul(F.method, "ol")}</section>
<section class="c w s12"><h2>${d.n ? "Notation" : "Quel diagramme ?"}</h2>${table(F.head, F.notation)}</section>
<section class="c w s6"><h2>À ne pas confondre</h2><div class="tw"><table style="min-width:0"><tr>${F.diff[0].map(x => `<th>${x}</th>`).join("")}</tr>${F.diff.slice(1).map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table></div></section>
<section class="c ${d.col === "p" ? "y" : "p"} s6"><h2>Pièges</h2>${ul(F.traps)}</section>
<section class="c w s7"><h2>Checklist avant de rendre</h2><ul class="chkl">${F.check.map((x, i) => `<li><label><input type="checkbox" data-ck="${ck(i)}" ${p.checks[ck(i)] && p.checks[ck(i)].on ? "checked" : ""}><span>${x}</span></label></li>`).join("")}</ul></section>
<section class="c s s5"><h2>${d.n ? "Quand choisir ce diagramme" : "Quand relire cette fiche"}</h2><p>${F.when}</p>${printBtn(d.id)}<p class="sm mut">Format A4. Dans la fenêtre d'impression, tu peux aussi choisir « Enregistrer au format PDF ».</p></section></div>`; };
const ckMount = () => $$("[data-ck]").forEach(i => i.addEventListener("change", () => prog.check(i.dataset.ck, i.checked)));
const caseCard = (cs, col, sp) => { const d = draft(cs.id), n = cs.qs.filter(q => d.res[q.id] && d.res[q.id].crit).length, ty = Array.from(new Set(cs.qs.map(q => C.dgLabel[q.type]).filter(Boolean))); return `<a class="c ${col} ${sp || "s4"} col" href="#etude-${cs.id}"><div class="row"><span class="pill">Niveau ${cs.level}, ${low(cs.lname)}</span></div><h2>${cs.title}</h2><p>${cs.blurb}</p>${ty.length ? `<p class="sm">${ty.join(", ")}</p>` : ""}<div class="end"><b>${n === cs.qs.length ? "✓ " + num(caseScore(cs, d.res)) + " / 20" : n ? n + " sur " + pl(cs.qs.length, "question") : "Environ " + cs.min + " min"}</b></div></a>`; };
const cards = (list, col) => `<div class="g">${list.slice().sort((a, b) => a.level - b.level).map(c => caseCard(c, col)).join("")}</div>`;
const TADT = { 2: "Tadhkra se déroule", 3: "Tadhkra prend forme", 4: "Tadhkra, de l'intérieur" };

CH.forEach(d => {
  const nav = s => chapNav(d, s), bar = s => nextBar(d, s);
  V[d.home] = () => `${nav(d.home)}${head(d.title, d.lead)}<div class="g">${d.big.map(b => `<section class="c ${b[0]}"><h2>${b[1]}</h2>${b[2]}</section>`).join("")}</div>${bar(d.home)}`;
  const ic = d.id + "-concepts";
  V[ic] = () => {
    const p = prog.all();
    return `${nav(ic)}${head("Les concepts", `${d.concepts.length} concepts, dans l'ordre où tu en as besoin. Chacun finit par un cas limite et une question. Un concept devient maîtrisé après deux réussites sans aide, dans deux exercices différents.`)}
<div class="stack">${d.concepts.map((c, i) => `<details class="c w concept" id="c-${c.id}" ${i === 0 ? "open" : ""}><summary><h2>${i + 1}. ${C.CONCEPTS[c.id]}</h2><span class="lv">${LV[prog.level(c.id, p)]}</span></summary><p class="mut sm">Source : ${c.p.startsWith("p.") ? "cours, " + c.p : c.p}</p>
<div class="read formal"><h4>Définition du cours</h4><p>${c.f}</p></div>${c.m ? `<figure><div class="cv">${dg.draw(c.m)}</div>${c.mc ? `<figcaption class="sm mut">${c.mc}</figcaption>` : ""}</figure>` : ""}${c.code ? `<pre class="code"><code>${esc(c.code)}</code></pre>` : ""}
<div class="six">${mini("En français simple", c.s)}${mini("Exemple concret", c.e)}${mini("Pourquoi c'est important", c.w)}${mini("La confusion fréquente", c.c)}${mini("Le lien avec le reste", c.l)}</div><div class="limit"><h4>Cas limites et compléments</h4><p class="sm mut">Au-delà des diapos, sauf quand une page est citée.</p><p>${c.x}</p></div>${c.q.map(q => quiz(q)).join("")}</details>`).join("")}</div>${bar(ic)}`;
  };
  const iv = d.id + "-visuel";
  V[iv] = () => `${nav(iv)}${head("Comprendre en images", d.n ? "Un trait UML est une phrase. Apprends à la lire, puis à l'écrire." : "Un même besoin change de forme selon la question posée.")}${(d.vis || []).map((v, i) => `<section class="${i ? "sec" : ""}"><h2>${v.t}</h2><p class="read">${v.p}</p><div class="c w" data-pl="${i}" style="margin-top:16px"></div></section>`).join("")}${typeof d.html === "function" ? d.html() : d.html || ""}${bar(iv)}`;
  V[iv].mount = () => {
    $$("[data-pl]").forEach(h => { const v = d.vis[+h.dataset.pl]; dg.player(h, v.m, v.st); });
    $$("[data-m]", main).forEach(h => { h.innerHTML = dg.draw(getM(h.dataset.m)); });
    if ($("#vues")) vuesMount($("#vues"));
  };
  if (d.tad) {
    const it = d.id + "-tadhkra";
    V[it] = () => {
      const n = store.get("notes") || {};
      return `${nav(it)}${head(d.n === 1 ? "Tadhkra, la billetterie" : TADT[d.n], d.n === 1 ? "Tadhkra est un système inventé. Il te suivra dans les quatre chapitres. L'énoncé grandit à chaque épisode, comme un vrai projet. Réponds d'abord : la solution s'ouvre ensuite." : "La même billetterie qu'au chapitre 1, avec une nouvelle question. Réponds d'abord : la solution s'ouvre ensuite.")}
<div class="stack">${d.tad.map(e => `<section class="c w" data-ep="${e.id}"><h2>${e.t}</h2><p class="read limit">${e.txt}</p><div class="f read"><label for="n-${e.id}">${e.ask}</label><textarea id="n-${e.id}" rows="3">${esc(n[e.id] || "")}</textarea></div><div class="row"><button class="btn" data-cmp>Comparer avec la solution</button><span class="msg" role="status"></span></div><div class="sol" hidden></div></section>`).join("")}</div>
<section class="sec c s"><h2>Ce que Tadhkra t'a montré</h2><p class="read">${d.tadEnd}</p></section>${bar(it)}`;
    };
    V[it].mount = () => $$("[data-ep]").forEach((s, i) => {
      const ta = $("textarea", s), ep = d.tad[i];
      ta.addEventListener("input", () => { const n = store.get("notes") || {}; n[ep.id] = ta.value; store.set("notes", n); });
      $("[data-cmp]", s).addEventListener("click", () => {
        if (ta.value.trim().length < 15) { $(".msg", s).textContent = "Écris d'abord ta réponse, même incomplète."; ta.focus(); return; }
        $(".msg", s).textContent = ""; const sol = $(".sol", s); sol.hidden = false;
        sol.innerHTML = `<div class="stack"><p class="read">${ep.good}</p><div class="pl"></div></div>`;
        dg.player($(".pl", sol), ep.pm || ep.m, ep.pst || ep.st, { end: "Relis ta réponse au-dessus. Quelle phrase de l'énoncé t'a échappé ?" });
      });
    });
  }
  if (d.story) {
    const ih = d.id + "-histoire";
    V[ih] = () => `${nav(ih)}${head(d.story.t, d.story.intro)}<div class="g">${d.story.s.map((s, i) => `<section class="c ${"ybplswyb"[i % 8]} s6"><h2>${i + 1}. ${s[0]}</h2><p>${s[1]}</p><p class="limit" style="background:#fff">${s[2]}</p></section>`).join("")}</div>
<section class="sec"><h2>Rejoue la scène</h2><p class="read">Pour chaque objet, dis le concept et sa règle. Puis vérifie.</p><div class="g" style="margin-top:14px">${d.story.s.map(s => `<details class="c w s6"><summary class="sum"><b>${s[0]}</b></summary><p>${s[2]}</p><a href="${conceptHref(s[3])}" data-goto="c-${s[3]}">Revoir le concept</a></details>`).join("")}</div></section>
<section class="sec c s"><h2>${d.n ? "Où l'image s'arrête" : "À garder"}</h2><p class="read">${d.story.end}</p></section>${bar(ih)}`;
  }
  if (d.cases) {
    const ie = d.id + "-etudes";
    V[ie] = () => { const l = casesOf(d), o = l.filter(c => c.off), u = l.filter(c => !c.off); return `${nav(ie)}${head("Études de cas du chapitre", "L'aide diminue d'un niveau à l'autre. La correction s'ouvre seulement après ta réponse.")}${u.length ? `<section><h2>Cas originaux</h2>${cards(u, d.col)}</section>` : ""}${o.length ? `<section class="sec"><h2>Exercices et cas de tes supports</h2>${cards(o, "w")}</section>` : ""}${bar(ie)}`; };
  }
  const ix = d.id + "-fiche";
  V[ix] = () => `${nav(ix)}${head("Fiche de révision", d.fiche.intro + " Récite avant de lire.")}${fiche(d)}${bar(ix)}`;
  V[ix].mount = ckMount;
});
function vuesMount(host) {
  let i = 0; const show = f => { const v = C.vues[i]; host.innerHTML = `<div class="stack"><div class="tb" role="group" aria-label="Diagrammes">${C.vues.map((x, k) => `<button data-v="${k}" aria-pressed="${k === i}">${x[0]}</button>`).join("")}</div><div><h3>${v[1]}</h3></div><div class="cv">${dg.draw(v[3])}</div><p class="cap" aria-live="polite">${v[4]} <a href="${v[5]}">${v[2]}</a></p></div>`; if (f) $(`[data-v="${i}"]`, host).focus({ preventScroll: true }); };
  host.addEventListener("click", ev => { const b = ev.target.closest("[data-v]"); if (b) { i = +b.dataset.v; show(true); } }); show();
}

export { cards, ckMount, fiche };
