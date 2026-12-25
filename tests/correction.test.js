import test from "node:test";
import assert from "node:assert/strict";
import { C, cas, question, reponse, total } from "./outils.js";

test("la solution de référence obtient tous les points, partout", () => cas.forEach(c => c.qs.forEach(q => assert.equal(total(q, C.correct.run(q, reponse(q))), q.pts, c.id + " " + q.id))));

test("une réponse rédigée hors sujet n'obtient presque rien", () => cas.forEach(c => c.qs.filter(q => q.type === "text" || q.type === "desc").forEach(q => {
  const a = q.type === "desc" ? { nominal: "un\ndeux\ntrois" } : { txt: "Je ne sais pas trop répondre à cette question, désolé pour ça." };
  assert.ok(total(q, C.correct.run(q, a)) <= q.pts * .2, q.key);
})));

test("un autre nom est accepté quand l'étudiant déclare l'équivalence", () => {
  const q = question("hotels", "q1"), a = reponse(q), n = a.nodes.find(x => x.name === "Chambre"); n.name = "Piece";
  const r = C.correct.run(q, a); assert.ok(total(q, r) < q.pts);
  const w = r.want.find(x => /chambre/i.test(x.n)); assert.ok(w); assert.ok(C.correct.candidates(q, a, w.k).some(x => x.id === n.id));
  assert.equal(total(q, C.correct.run(q, a, [[n.id, w.n, "Piece"]])), q.pts);
  assert.equal(n.name, "Piece", "la copie n'est pas modifiée");
});

test("une note revue garde l'ancienne note et la justification", () => {
  const q = question("virement", "q3"), r = C.correct.run(q, { txt: "alt parce que le solde est suffisant ou insuffisant, donc deux cas." }), x = C.correct.adjust(q, r, { o: 2 }, "Ma raison");
  assert.equal(total(q, r), 2); assert.equal(total(q, x), 4); assert.equal(x.adj.auto.o, 0); assert.equal(x.mode, "revu"); assert.ok(!x.errs.some(e => e.crit === "o"));
});

// Réponses d'étudiant, avec d'autres mots que la solution : [question, réponse, minimum, maximum] en part des points
const COPIES = [
  ["forma", "q4", "Oui c'est un acteur car c'est un appareil matériel qui est à l'extérieur du système et il interagit avec lui. Il est principal puisque c'est lui qui lance le cas.", 1, 1],
  ["forma", "q4", "Non, le tourniquet n'est pas un acteur car ce n'est pas un humain, c'est juste du matériel.", 0, .5],
  ["forma", "q4", "C'est un acteur externe qui communique avec le système, mais il est secondaire car il aide seulement.", .5, .75],
  ["virement", "q3", "Pour le solde on a deux possibilités, suffisant ou insuffisant, donc alt. Le reçu est facultatif, le client le demande s'il veut, donc opt.", 1, 1],
  ["livraison", "q2", "Une barre de synchronisation parce qu'il faut que les plats soient prêts et que le livreur soit arrivé sur place, les deux branches sont finies. Avec un losange, le premier qui arrive continue sans attendre l'autre, donc le livreur part sans les plats.", 1, 1],
  ["livraison", "q2", "Il faut un losange de fusion car les deux branches se rejoignent et on continue le chemin ensuite.", 0, .4],
  ["notes", "q3", "Si Ali a 12 en maths et 15 en UML, on ne peut stocker qu'une seule note. Il faut une classe d'association entre Etudiant et Matiere qui contient la note.", 1, 1],
  ["crm", "q2", "Appel a une durée et réunion a un lieu, ce sont des attributs spécifiques, et une réunion est une activité. Le statut est juste une valeur qui change, et il n'a pas d'attributs à lui.", 1, 1],
  ["club", "q3", "Include car toute inscription exige l'authentification, c'est obligatoire. La flèche part de S'inscrire vers S'authentifier. Extend car l'ajout à l'agenda se fait s'il le souhaite, donc optionnel. La flèche part de Ajouter à l'agenda vers S'inscrire.", 1, 1],
  ["club", "q3", "Include car toute inscription exige l'authentification, c'est obligatoire. La flèche part de S'inscrire vers S'authentifier. Extend car s'il le souhaite, donc optionnel. La flèche part de S'inscrire vers Ajouter à l'agenda.", .7, .85],
  ["colloque", "q3", "Le comité ne touche pas au système, il se réunit et c'est la secrétaire qui enregistre. Entre deux acteurs on n'a le droit qu'à une généralisation : l'auteur peut faire tout ce que fait le participant. La flèche va de l'auteur vers le participant.", 1, 1],
  ["chambre", "q3", "Le client et l'opération reserver restent les mêmes, avec les deux cas. Par contre le système devient plusieurs objets : en conception on montre comment, alors que l'analyse montre quoi.", 1, 1]
];
COPIES.forEach(([c, k, txt, min, max], i) => test(`copie ${i + 1} : ${c} ${k}`, () => { const q = question(c, k), r = C.correct.run(q, { txt }), p = total(q, r) / q.pts; assert.ok(p >= min && p <= max, `${p} hors de [${min}, ${max}] ${JSON.stringify(r.crit)}`); }));

test("description : une bonne copie écrite autrement garde presque tous les points", () => {
  const q = question("banque", "q2"), a = { acteurs: "client, système interbancaire, conseiller", objectif: "envoyer de l'argent à quelqu'un", pre: "Le client est connecté à son compte", post: "Le compte est débité du montant",
    nominal: "1- Le client choisit de faire un virement\n2- Le système demande les informations\n3- Le client donne le RIB du bénéficiaire et le montant\n4- Le système contrôle le solde\n5- Le système vérifie que le plafond n'est pas dépassé\n6- Le système débite le compte\n7- Le système affiche un message de confirmation",
    alt: "4a : solde insuffisant\n4a1 : le système refuse le virement, fin\n5a : plafond dépassé\n5a1 : le conseiller valide, retour à l'étape 6\n6a : le bénéficiaire est dans une autre banque\n6a1 : le système interbancaire est appelé, retour à 7\n7a : le client veut un reçu\n7a1 : le système imprime le reçu, fin" };
  const r = C.correct.run(q, a); assert.ok(total(q, r) >= 7.5, total(q, r) + JSON.stringify(r.errs.map(e => e.what)));
});
test("description : une alternative mal rattachée est signalée", () => {
  const q = question("banque", "q2"), a = reponse(q); a.alt = a.alt.replace(/^4\.a/gm, "1.a"); const r = C.correct.run(q, a);
  assert.ok(total(q, r) < q.pts); assert.ok(r.errs.some(e => e.cat === "incoherence"));
});
