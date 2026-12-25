import test from "node:test";
import assert from "node:assert/strict";
import { C, cas } from "./outils.js";

test("les 26 études de cas et les 5 examens sont notés sur 20", () => {
  assert.equal(C.cases.length, 26); assert.equal(C.exams.length, 5);
  cas.forEach(c => assert.equal(c.qs.reduce((t, q) => t + q.pts, 0), 20, c.id));
});
test("le barème de chaque question est complet", () => cas.forEach(c => c.qs.forEach(q => {
  if (q.crit) assert.ok(Math.abs(q.crit.reduce((t, k) => t + k.pts, 0) - q.pts) < 1e-9, c.id + " " + q.id);
  assert.ok(C.CONCEPTS[q.concept], c.id + " " + q.id);
  if (q.type === "text" || q.type === "desc") { const R = C.attendus[q.key]; assert.ok(R, q.key); if (q.type === "text") q.crit.forEach(k => assert.ok(R[k.id], q.key + " " + k.id)); }
})));
test("chaque quiz a exactement une bonne réponse", () => C.allQuiz().forEach(q => assert.equal(q.o.filter(o => o.ok).length, 1, q.id)));
