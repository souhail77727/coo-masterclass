/* Un faux localStorage, puis le contenu et les moteurs. Aucune page n'est nécessaire. */
const box = new Map();
globalThis.localStorage = new Proxy({ getItem: k => (box.has(k) ? box.get(k) : null), setItem: (k, v) => { box.set(k, String(v)); }, removeItem: k => { box.delete(k); } }, { ownKeys: () => [...box.keys()], getOwnPropertyDescriptor: (t, k) => (box.has(k) ? { enumerable: true, configurable: true, value: box.get(k) } : undefined) });
await import("../src/donnees.js");
export const { C } = await import("../src/coo.js");
export const cas = C.cases.concat(C.exams);
export const question = (c, q) => C.caseById(c).qs.find(x => x.id === q);
export const total = (q, r) => C.correct.total(q, r);
export const lireReference = texte => {
  const t = texte.replace(/\u00a0/g, " "), g = r => (new RegExp("^" + r + " : (.*)$", "m").exec(t) || [])[1] || "", [nominal, alt] = t.split("Scénario nominal\n")[1].split("\n\nScénarios alternatifs\n");
  return { acteurs: g("Acteurs?"), objectif: g("Objectif"), pre: g("Précondition"), post: g("Postcondition"), nominal, alt };
};
export const reponse = q => (q.ref ? structuredClone(q.ref) : q.type === "tri" ? Object.fromEntries(q.items.map((x, i) => [i, x[1]])) : q.type === "desc" ? lireReference(q.refText) : { txt: q.refText });
