import { C } from "../coo.js";
import { $, CH, GO, LV, V, advice, caseScore, day, esc, exams, head, low, num, pl, prog, store, table, ul } from "../app/outils.js";
import { render } from "../app/routeur.js";

/* ---- Progression ---- */
V.progression = () => {
  const p = prog.all(), cnt = {}; p.errors.forEach(e => (cnt[e.cat] = (cnt[e.cat] || 0) + 1));
  const cats = Object.keys(C.CATS).filter(k => cnt[k]).sort((a, b) => cnt[b] - cnt[a]), max = Math.max(1, ...cats.map(k => cnt[k]));
  const tries = store.list("try-").reverse().filter(t => { const cs = C.caseById(t.case); return cs && cs.qs.some(x => x.id === t.q); }), ex = exams().filter(e => e.end).reverse(), full = (e, cs) => cs.qs.every(q => e.res && e.res[q.id] && e.res[q.id].crit);
  // moyenne par type de réponse : dernière note de chaque question
  const seen = {}, by = {}, LAB = Object.assign({ desc: "Description textuelle", tri: "Classer et trier", text: "Réponses rédigées" }, C.dgLabel);
  const add = (cs, q, pts, key) => { if (seen[key]) return; seen[key] = 1; const b = (by[q.type] = by[q.type] || [0, 0, 0]); b[0] += pts; b[1] += q.pts; b[2]++; };
  ex.forEach(e => { const cs = C.caseById(e.case); cs.qs.forEach(q => { const r = e.res && e.res[q.id]; if (r && r.crit) add(cs, q, C.correct.total(q, r), e.case + q.id); }); });
  tries.forEach(t => { const cs = C.caseById(t.case); add(cs, cs.qs.find(x => x.id === t.q), t.pts, t.case + t.q); });
  const ty = Object.keys(LAB).filter(k => by[k]);
  return `${head("Progression", "Un concept est maîtrisé après deux réussites sans aide, dans deux exercices différents. Une erreur récente le rend fragile.")}<div class="g">
<section class="c w s7"><h2>Maîtrise par chapitre</h2><div class="bars">${CH.map(d => { const n = d.concepts.filter(c => prog.level(c.id, p) === "ok").length, w = d.concepts.filter(c => prog.level(c.id, p) === "weak").length, t = d.concepts.length; return `<div><b>${d.name} : ${low(d.title)}</b><span>${n} / ${t}</span><div class="bar"><i style="width:${n / t * 100}%"></i></div>${w ? `<p class="sm" style="grid-column:1/-1">${pl(w, "concept fragile", "concepts fragiles")}</p>` : ""}</div>`; }).join("")}</div></section>
<section class="c s s5"><h2>Conseils</h2>${advice().slice(0, 4).map(a => `<div><h4>${esc(a.t)}</h4><p>${esc(a.d)}</p><a href="${a.h}" ${a.g ? `data-goto="${a.g}"` : ""}>Y aller</a></div>`).join("")}</section>
<section class="c w s7"><h2>Tes difficultés</h2>${cats.length ? `<div class="bars">${cats.map(k => `<div><b>${C.CATS[k][0]}</b><span>${pl(cnt[k], "erreur")}</span><div class="bar"><i style="width:${cnt[k] / max * 100}%"></i></div><p class="sm" style="grid-column:1/-1">${C.CATS[k][1]} ${GO[k] ? `<a href="${GO[k]}">S'entraîner</a>` : ""}</p></div>`).join("")}</div>` : "<p>Aucune erreur enregistrée. Fais un exercice pour commencer l'analyse.</p>"}</section>
<section class="c w s5"><h2>Notes par type de question</h2>${ty.length ? `<p class="sm mut">Dernière note de chaque question, ramenée sur 20.</p><div class="bars">${ty.map(k => `<div><b>${LAB[k]}</b><span>${num(Math.round(by[k][0] / by[k][1] * 200) / 10)} / 20</span><div class="bar"><i style="width:${by[k][0] / by[k][1] * 100}%"></i></div><p class="sm mut" style="grid-column:1/-1">${pl(by[k][2], "question")}</p></div>`).join("")}</div>` : "<p>Tes moyennes apparaîtront après ta première étude de cas.</p>"}</section>
<section class="c w s12"><h2>Concept par concept</h2>${CH.map(d => `<details><summary class="sum"><b>${d.name} : ${low(d.title)}</b></summary><div class="tw"><table style="min-width:0">${d.concepts.map(c => `<tr><td><a href="#${d.id}-concepts" data-goto="c-${c.id}">${C.CONCEPTS[c.id]}</a></td><td class="lv">${LV[prog.level(c.id, p)]}</td></tr>`).join("")}</table></div></details>`).join("")}</section>
<section class="c w s12"><h2>Dernières erreurs</h2>${p.errors.length ? `<ul class="list">${p.errors.slice(-8).reverse().map(e => `<li><b>${(C.CATS[e.cat] || C.CATS.enonce)[0]}.</b> ${esc(e.txt)}</li>`).join("")}</ul>` : "<p>Rien à signaler.</p>"}</section>
<section class="c w s12"><h2>Résultats</h2>${tries.length || ex.length ? `<div class="tw"><table><tr><th>Date</th><th>Exercice</th><th>Note</th><th>Correction</th></tr>${ex.map(e => { const cs = C.caseById(e.case); return `<tr><td>${day(e.end)}</td><td><a href="#examen-${e.id.slice(5)}">Examen : ${esc(cs.title)}</a></td><td>${full(e, cs) ? num(caseScore(cs, e.res)) + " / 20" : "À corriger"}</td><td>Sans aide</td></tr>`; }).join("")}${tries.slice(0, 30).map(t => { const cs = C.caseById(t.case), q = cs.qs.find(x => x.id === t.q); return `<tr><td>${day(t.at)}</td><td><a href="#etude-${cs.id}">${esc(cs.title)} : ${esc(low(q.title))}</a></td><td>${num(t.pts)} / ${num(q.pts)}</td><td>${{ auto: "Automatique", revu: "Revue par toi" }[t.mode] || "Automatique"}${t.aided ? ", avec aide" : ""}</td></tr>`; }).join("")}</table></div>` : "<p>Tes notes apparaîtront ici.</p>"}</section>
<section class="c w s12"><h2>Tes données</h2><p class="read">Tes réponses, notes et brouillons restent dans ce navigateur, sur cet appareil. Rien n'est envoyé sur Internet. Si tu vides les données du navigateur, elles disparaissent : garde une copie de temps en temps.</p><div class="row"><button class="btn" id="exp">Exporter une copie</button><button class="btn o" id="imp">Importer une copie</button><input type="file" id="impf" accept=".json,application/json" hidden><span class="msg" role="status" id="datam"></span></div><div class="row" id="imp2" hidden><b>Remplacer ta progression actuelle par cette copie ?</b><button class="btn k" id="impy">Oui, remplacer</button><button class="btn o" id="impn">Non</button></div><div class="row"><button class="btn o" id="wipe">Tout effacer et recommencer</button><span id="wipe2" hidden class="row"><b>Effacer définitivement ?</b><button class="btn k" id="wipey">Oui, tout effacer</button><button class="btn o" id="wipen">Non</button></span></div></section></div>`;
};
V.progression.mount = () => {
  let text = "";
  $("#exp").addEventListener("click", () => {
    const a = document.createElement("a"), d = new Date(), z = n => String(n).padStart(2, "0");
    a.href = URL.createObjectURL(new Blob([store.backup()], { type: "application/json" })); a.download = `coo-progression-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000); $("#datam").textContent = "Copie enregistrée dans tes téléchargements.";
  });
  $("#imp").addEventListener("click", () => $("#impf").click());
  $("#impf").addEventListener("change", async ev => { const f = ev.target.files[0]; if (!f) return; text = await f.text(); $("#datam").textContent = f.name; $("#imp2").hidden = false; $("#impn").focus(); ev.target.value = ""; });
  $("#impn").addEventListener("click", () => { $("#imp2").hidden = true; $("#datam").textContent = ""; });
  $("#impy").addEventListener("click", () => { const e = store.restore(text); if (e) { $("#datam").textContent = e; $("#imp2").hidden = true; return; } render(); $("#datam").textContent = "Copie importée."; });
  $("#wipe").addEventListener("click", () => { $("#wipe").hidden = true; $("#wipe2").hidden = false; $("#wipen").focus(); });
  $("#wipen").addEventListener("click", () => { $("#wipe").hidden = false; $("#wipe2").hidden = true; });
  $("#wipey").addEventListener("click", () => { store.list("").forEach(d => store.remove(d.id)); render(); });
};
