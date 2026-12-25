import test from "node:test";
import assert from "node:assert/strict";
import { C } from "./outils.js";

test("une réponse est encore là après un rechargement", () => { C.store.set("draft-club", { a: { q1: 1 } }); C.store.load(); assert.deepEqual(C.store.get("draft-club").a, { q1: 1 }); });
test("une copie exportée puis importée rend la même progression", () => {
  C.prog.step("ch1-concepts"); const f = C.store.backup(); C.store.list("").forEach(d => C.store.remove(d.id)); assert.equal(C.store.list("").length, 0);
  assert.equal(C.store.restore(f), ""); assert.ok(C.prog.all().steps["ch1-concepts"]); C.store.load(); assert.ok(C.store.get("draft-club"));
});
test("un mauvais fichier n'efface rien", () => { assert.notEqual(C.store.restore("bonjour"), ""); assert.notEqual(C.store.restore('{"a":1}'), ""); assert.ok(C.store.get("draft-club")); });
