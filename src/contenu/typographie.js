/* Typographie française (espaces insécables) appliquée aux textes, une seule fois. */
import { C } from "../coo.js";

C.nb = s => s.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const seen = new WeakSet(), SKIP = { code: 1, id: 1, ids: 1, add: 1, h: 0 };
const walk = o => {
  if (!o || typeof o !== "object" || o instanceof RegExp || seen.has(o)) return; seen.add(o);
  if (o.nodes || o.parts || (o.re && o.k)) return; // diagrammes et règles de correction
  Object.keys(o).forEach(k => { if (SKIP[k]) return; const v = o[k]; if (typeof v === "string") { if (!/<pre/.test(v)) o[k] = C.nb(v); } else walk(v); });
};
[C.CATS, C.CONCEPTS, C.WHY, C.phrases, C.bugs, C.bugs2, C.intrus, C.trois, C.sit, C.duels, C.pages, C.arbre, C.pieges, C.veille, C.jour, C.triggers, C.chapters, C.vues, C.cases, C.exams, C.oldExams].forEach(walk);
C.caseById = id => C.cases.concat(C.exams, C.oldExams).find(c => c.id === id);
