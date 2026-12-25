/* Études de cas originales des chapitres 2, 3 et 4. Trois niveaux : guidé, semi-guidé, autonome. */
import { C } from "../coo.js";

const { NOTE } = C.kit, F = C.F, { P, M, FR, SO, AC, DE, PA, AO, AS, GE, CA, AT, ME } = F, CL = F.K;
const nota = (pts, concept) => ({ id: "nota", label: "Notation du cours respectée", pts, concept, cat: "notation", need: [NOTE] });
const K = (id, label, pts, concept, cat, ...need) => ({ id, label, pts, concept, cat, need }), T = (id, label, pts, concept, cat) => ({ id, label, pts, concept, cat });
const any = (n, ...alts) => ({ k: "any", n, alts });
C.kit2 = { nota, K, T, any };
const LV = ["", "Guidé", "Semi-guidé", "Autonome"];
const add = o => { o.qs.forEach(q => { if (typeof q.steps === "string") q.steps = C.dg.steps(q.ref, q.steps); }); o.lname = LV[o.level]; C.cases.push(o); };
const sysR = /systeme|appli|site|plateforme|banque en ligne|miam|boutique/;

/* ===== Chapitre 2 ===== */
add({
  id: "virement", ch: 2, title: "Virement bancaire", level: 1, min: 35, blurb: "Le cas du chapitre 1 revient. Cette fois, tu racontes ce qui se passe.",
  text: [["Contexte", "Un client de Banque en ligne effectue un virement depuis son ordinateur. Il est obligatoirement authentifié avant de commencer."], ["Déroulement", "Le client saisit le compte du bénéficiaire et le montant. Le système vérifie le solde. Si le solde est suffisant, le système demande une confirmation, le client confirme, puis le système enregistre le virement et affiche un message de succès."], ["Cas particulier", "Si le solde est insuffisant, le système refuse le virement et informe le client."], ["Option", "Après un virement réussi, le client peut, s'il le souhaite, télécharger un reçu."]],
  qs: [
    { id: "q1", type: "tri", title: "Trouver le bon fragment", pts: 5, concept: "alt", ask: "Pour chaque phrase, choisis ce que tu dessineras dans la séquence.", cats: ["Message simple", "alt", "opt", "loop", "ref"],
      items: [["Il est obligatoirement authentifié avant de commencer", 4, "L'authentification est une interaction décrite ailleurs : le cours utilise ref.", "relation", "ref"], ["Le client saisit le compte et le montant", 0, "Une demande de l'acteur au système.", "enonce", "message"], ["Si le solde est suffisant… Si le solde est insuffisant…", 1, "Deux cas qui s'excluent, avec deux suites différentes.", "relation", "alt"], ["Le client peut, s'il le souhaite, télécharger un reçu", 2, "Un seul cas, facultatif, sans « sinon ».", "relation", "opt"], ["Le système vérifie le solde", 0, "Une action interne : un message réflexif.", "enonce", "message"]],
      hints: ["Combien de suites différentes vois-tu pour chaque phrase ?", "alt : plusieurs cas. opt : un seul cas facultatif. ref : un renvoi.", "La troisième phrase a deux « si » opposés."], variants: ["Pour l'authentification, écrire les messages au lieu de ref : acceptable dans un diagramme, plus long."], avoid: "Compte les suites possibles avant de choisir entre alt et opt." },
    { id: "q2", type: "dss", title: "Séquence système", pts: 11, concept: "dss", ask: "Établis le diagramme de séquence système du cas « Effectuer un virement ».",
      crit: [K("p", "Client et système", 2, "dss", "acteur", P(/client/, "Client", "actor"), P(/^(?!.*client)/, "Banque en ligne", "system")), K("r", "Authentification au début", 1.5, "ref", "oubli", F.RF(/authentif|connex|identif/, "l'authentification, en ref")), K("m", "Saisie, vérification du solde, enregistrement", 3, "message", "oubli", M(/benef|montant|sais/, "Saisir le bénéficiaire et le montant", /client/), M(/solde/, "Vérifier le solde"), M(/enregistr|effectu|execut/, "Enregistrer le virement"), SO(/solde/, /enregistr|effectu|execut/, "vérification avant enregistrement")), K("a", "Deux cas selon le solde", 2.5, "alt", "relation", FR("alt", "solde suffisant / insuffisant", { re: /solde|suffi/ })), K("o", "Reçu facultatif", 1, "opt", "relation", FR("opt", "reçu demandé", { re: /recu/ })), nota(1, "message")],
      hints: ["Reprends ton classement de la question 1 : chaque ligne devient un élément.", "ref en haut, puis les messages communs, puis alt. Le opt n'a de sens que dans la branche réussie.", "ref Authentification, puis Client → Banque : saisir le bénéficiaire et le montant."],
      ref: C.seq(`C=Client* ; S=Banque en ligne
ref Authentification
C > S : Saisir le bénéficiaire et le montant
S : Vérifier le solde
alt Solde suffisant
S --> C : Demander la confirmation
C > S : Confirmer
S : Enregistrer le virement
S --> C : Afficher le succès
opt Reçu souhaité
C > S : Demander le reçu
S --> C : Fournir le reçu
end
else Solde insuffisant
S --> C : Refuser le virement
end`), steps: "C,S,m1 : L'authentification est un renvoi : on ne redessine pas ses messages.\nm2,m3 : Commun à tous les cas.\nm4,m5,m6,m7,m8 : Premier cas : la confirmation, puis l'enregistrement.\nm9,m10,m11 : Le reçu n'existe que si le virement a réussi.\nm12 : Second cas : le refus.",
      variants: ["Le opt après le alt : non acceptable, on pourrait demander le reçu d'un virement refusé.", "Pas de demande de confirmation : incomplet, l'énoncé la décrit."], avoid: "Place un fragment facultatif dans le cas où il est possible." },
    { id: "q3", type: "text", title: "Justifier", pts: 4, concept: "alt", ask: "Pourquoi alt pour le solde, et opt pour le reçu ? Cite les mots de l'énoncé.", crit: [T("a", "alt : deux cas exclusifs, avec la preuve dans l'énoncé", 2, "alt", "justification"), T("o", "opt : un seul cas facultatif, avec la preuve", 2, "opt", "justification")],
      hints: ["Cherche les mots « si » et « s'il le souhaite ».", "Combien de conditions entre crochets dans chaque fragment ?", "« L'énoncé décrit deux suites… »"],
      refText: "L'énoncé décrit deux suites différentes : « si le solde est suffisant » et « si le solde est insuffisant ». Une seule se produit. C'est donc alt, avec deux conditions.\n\nPour le reçu, l'énoncé dit « s'il le souhaite ». Il n'y a rien à faire dans l'autre cas. C'est donc opt, avec une seule condition.",
      variants: ["Dire que alt correspond à un si/sinon et opt à un si : acceptable."], avoid: "Demande : que se passe-t-il sinon ? Si la réponse est « rien », c'est opt." }]
});

add({
  id: "livraison", ch: 2, title: "Livraison de repas", level: 2, min: 40, blurb: "Trois responsables et deux travaux en même temps. L'énoncé n'est plus découpé.",
  text: [["", "Le service MiamVite livre des repas. Le client passe une commande sur l'application. Le restaurant vérifie alors si les plats sont disponibles. Si un plat manque, le restaurant propose une modification, et le client corrige sa commande, qui est vérifiée de nouveau."], ["", "Quand tout est disponible, le restaurant prépare les plats. Pendant ce temps, un livreur se rend au restaurant. Le livreur ne peut prendre la commande que lorsque les plats sont prêts et qu'il est sur place. Il livre ensuite le client."], ["", "Le restaurant envoie chaque semaine un fichier de ses ventes à son comptable."]],
  qs: [
    { id: "q1", type: "act", title: "Diagramme d'activités avec couloirs", pts: 15, concept: "activite", ask: "Modélise le processus, de la commande à la livraison, avec un couloir par responsable.",
      crit: [K("a", "Actions du processus, sans le comptable", 3, "action", "oubli", AC(/passer|command/, "Passer la commande"), AC(/verif|dispon/, "Vérifier la disponibilité"), AC(/prepar/, "Préparer les plats"), AC(/rend|deplac|aller|rejoin|restaurant/, "Se rendre au restaurant"), AC(/livrer|livraison/, "Livrer le client")), K("l", "Les trois couloirs", 3, "couloir", "relation", F.LN(/prepar/, /restaurant/, "restaurant"), F.LN(/livrer|livraison/, /livreur/, "livreur"), F.LN(/passer|corrig|modif/, /client/, "client")), K("d", "Décision sur la disponibilité", 2.5, "decision", "relation", DE(/dispon|manqu/, "plats disponibles ?")), K("i", "Retour à la vérification après correction", 2, "iteration", "relation", F.LO(/verif|dispon/, "la commande corrigée est vérifiée de nouveau")), K("p", "Préparation et déplacement en parallèle", 3, "bifurcation", "relation", PA(/prepar/, /rend|deplac|aller|rejoin/, "préparation et trajet du livreur")), nota(1.5, "initfin")],
      hints: ["« Pendant ce temps » et « est vérifiée de nouveau » : deux indices de structure.", "Le premier donne une bifurcation, le second une itération. « Lorsque… et que… » donne l'union.", "Trois couloirs : Client, Restaurant, Livreur. Commence par Passer la commande."],
      ref: C.act(`i init @0,0
a act Passer la commande @0,1
b act Vérifier la disponibilité @1,2
d dec Plats disponibles ? @1,3.1
c act Corriger la commande @0,3.1
f fork @1.5,4.2 w400
p act Préparer les plats @1,5
r act Se rendre au restaurant @2,5
j join @1.5,5.9 w400
t act Prendre la commande @2,6.7
l act Livrer le client @2,7.7
e end @2,8.7
i > a > b > d
d > c [Non]
c > b
d > f [Oui]
f > p > j
f > r > j
j > t > l > e`, ["Client", "Restaurant", "Livreur"], { cw: 250 }), steps: "i,a : Le client déclenche le processus.\nb,d : Le restaurant vérifie.\nc : S'il manque un plat, le client corrige, et la vérification recommence : itération.\nf,p,r : « Pendant ce temps » : deux branches parallèles.\nj,t,l,e : « Lorsque les plats sont prêts et qu'il est sur place » : l'union attend les deux.",
      variants: ["Ajouter une action Proposer une modification dans le couloir du restaurant : acceptable, l'énoncé la mentionne.", "Une fusion avant Vérifier la disponibilité : acceptable et plus rigoureux.", "Le comptable en quatrième couloir : non acceptable, l'envoi hebdomadaire est un autre processus."], avoid: "Demande pour chaque phrase : fait-elle partie de ce processus, ou d'un autre ?" },
    { id: "q2", type: "text", title: "Union ou fusion ?", pts: 5, concept: "union", ask: "Avant « Prendre la commande », faut-il une barre d'union ou un losange de fusion ? Explique ce qui se passerait avec l'autre symbole.", crit: [T("u", "Union : les deux branches doivent être terminées, avec la phrase de l'énoncé", 2.5, "union", "justification"), T("f", "Conséquence de la fusion : passage dès la première branche arrivée", 2.5, "fusion", "justification")],
      hints: ["Relis la phrase qui commence par « Le livreur ne peut prendre… ».", "L'union attend tout le monde. La fusion laisse passer chacun.", "« Avec une fusion, le livreur pourrait… »"],
      refText: "Il faut une barre d'union. L'énoncé dit que le livreur prend la commande « lorsque les plats sont prêts et qu'il est sur place ». Les deux branches doivent être terminées.\n\nAvec un losange de fusion, la suite commencerait dès qu'une branche arrive. Le livreur pourrait partir sans les plats, et l'action pourrait même être exécutée deux fois.",
      variants: ["Répondre avec un exemple concret au lieu de la définition : acceptable si les deux comportements sont clairs."], avoid: "Barre ouverte, barre fermée. Losange ouvert, losange fermé." }]
});

add({
  id: "remboursement", ch: 2, title: "Remboursement e-commerce", level: 3, min: 50, blurb: "Un même processus, deux diagrammes. À toi de choisir ce que chacun doit montrer.",
  text: [["", "Une boutique en ligne traite les demandes de remboursement. Le client, déjà authentifié, sélectionne une commande et indique le motif. Le système contrôle le délai : au-delà de 14 jours, la demande est refusée et le client en est informé. Un article en promotion suit la même règle."], ["", "Si le délai est respecté, le système fournit un bon de retour et le client renvoie l'article. À la réception, un agent contrôle l'article. S'il est abîmé, l'agent refuse le remboursement. Sinon, le système demande le remboursement à la banque et, en même temps, remet l'article en stock. Lorsque les deux sont faits, le système envoie un e-mail de clôture."], ["", "Si la banque ne répond pas, le système renouvelle la demande, trois fois au maximum."]],
  qs: [
    { id: "q1", type: "act", title: "Diagramme d'activités", pts: 11, concept: "activite", ask: "Modélise tout le processus de remboursement. Le détail des nouvelles tentatives auprès de la banque n'est pas demandé ici.",
      crit: [K("a", "Actions principales", 3, "action", "oubli", AC(/delai/, "Contrôler le délai"), AC(/bon/, "Fournir le bon de retour"), AC(/control.*article|verif.*article|inspect/, "Contrôler l'article"), AC(/rembours|banque/, "Demander le remboursement"), AC(/stock/, "Remettre en stock"), AC(/mail|clotur/, "Envoyer l'e-mail de clôture")), K("d", "Deux décisions", 3, "decision", "relation", DE(/delai|jours|respect/, "délai respecté ?"), DE(/abim|etat|conforme/, "article abîmé ?")), K("p", "Remboursement et stock en parallèle, puis e-mail", 3, "bifurcation", "relation", PA(/rembours|banque/, /stock/, "remboursement et stock"), AO(/stock/, /mail|clotur/, "stock avant e-mail")), K("n", "Refus bien terminés", 1, "initfin", "oubli", AC(/refus|inform/, "Refuser et informer")), nota(1, "initfin")],
      hints: ["Repère les deux « si » et le « en même temps ».", "Deux losanges, puis une barre. Chaque refus mène à une fin.", "Commence par la demande, puis Contrôler le délai et son losange."],
      ref: C.act(`i init @1,0
a act Demander un remboursement @1,1
b act Contrôler le délai @1,2
d dec Délai respecté ? @1,3.1
n act Refuser et informer le client @2.2,4.2
o act Fournir le bon de retour @1,4.2
r act Renvoyer l'article @1,5.2
c act Contrôler l'article @1,6.2
q dec Article abîmé ? @1,7.3
x act Refuser le remboursement @2.2,8.3
f fork @0.7,8.4 w420
v act Demander le remboursement à la banque @0.2,9.3
s act Remettre l'article en stock @1.2,9.3
j join @0.7,10.2 w420
m act Envoyer l'e-mail de clôture @0.7,11
e end @0.7,12
z end @2.2,5.2
y end @2.2,9.3
i > a > b > d
d > n [Non]
n > z
d > o [Oui]
o > r > c > q
q > x [Oui]
x > y
q > f [Non]
f > v > j
f > s > j
j > m > e`), steps: "i,a,b : La demande, puis le contrôle.\nd,n,z : Au-delà de 14 jours : refus et fin.\no,r,c,q,x,y : Le retour, puis le second contrôle.\nf,v,s : « En même temps » : bifurcation.\nj,m,e : « Lorsque les deux sont faits » : union, puis e-mail.",
      variants: ["Couloirs Client, Système, Agent : acceptable, et très lisible.", "Une décision spéciale pour les promotions : non acceptable, elles suivent la même règle."], avoid: "Méfie-toi des phrases qui ajoutent un détail sans changer la règle." },
    { id: "q2", type: "dss", title: "Séquence système", pts: 9, concept: "loop", ask: "L'agent a accepté l'article. Établis la séquence système du remboursement, de la validation par l'agent jusqu'à l'e-mail, avec les nouvelles tentatives auprès de la banque. Participants : Agent, Système, Banque et Client.",
      crit: [K("p", "Agent, système et banque externe", 2, "dss", "acteur", P(/agent/, "Agent", "actor"), P(/systeme|boutique/, "Système", "system"), P(/banque|banc/, "Banque", "ext")), K("m", "Validation, puis demande à la banque", 2, "message", "oubli", M(/valid|accept|conform/, "Valider l'article", /agent/), M(/rembours/, "Demander le remboursement", null, /banque|banc/)), K("l", "Nouvelles tentatives, trois fois au maximum", 3, "loop", "relation", FR("loop", "tant que la banque ne répond pas, 3 fois au maximum", { re: /3|trois|repon|tentat/ })), K("f", "E-mail au client", 1, "retour", "oubli", M(/mail|clotur/, "Envoyer l'e-mail de clôture", null, /client/)), nota(1, "message")],
      hints: ["Quel fragment répète une demande ?", "loop [au plus 3 fois, tant que la banque ne répond pas].", "Agent → Système : Valider l'article."],
      ref: C.seq(`A=Agent* ; S=Système ; B=«Banque» ; C=«Client»
A > S : Valider l'article reçu
loop 3 fois au maximum, tant que la banque ne répond pas
S > B : Demander le remboursement
B --> S : Réponse de la banque
end
S : Remettre l'article en stock
S --> C : Envoyer l'e-mail de clôture`), steps: "A,S,B,C,m1 : L'agent déclenche. Le client reçoit seulement : il est secondaire ici.\nm2,m3,m4 : La demande est répétée si besoin.\nm5,m6 : Puis le stock et l'e-mail.",
      variants: ["Stock et remboursement dans un fragment par : acceptable. par est un complément, il n'est pas dans les diapositives.", "Le client dessiné en stick man : acceptable, c'est un humain. Dans la solution, il est à droite car il est secondaire."], avoid: "Écris toujours la limite d'une répétition : combien de fois, ou jusqu'à quand." }]
});

/* ===== Chapitre 3 ===== */
const et = /etudiant/, mt = /matiere|module|cours/, en = /enseignant|professeur/, nt = /note|evaluation|inscription|resultat/, fi = /filiere/, gr = /groupe/;
add({
  id: "notes", ch: 3, title: "Notes et inscriptions", level: 1, min: 40, blurb: "Ta faculté en classes. Tu commences par trier les noms.",
  text: [["Contexte", "Une faculté gère les notes de ses étudiants."], ["Données", "Un étudiant a un matricule, un nom et une date de naissance. Son âge est calculé. Une matière a un code, un intitulé et un coefficient. Un enseignant a un matricule, un nom et un grade."], ["Règles", "Un étudiant est inscrit dans une seule filière. Une filière a un intitulé et regroupe plusieurs étudiants. Une filière comporte une ou plusieurs matières. Chaque matière appartient à une seule filière. Un enseignant enseigne une ou plusieurs matières, et une matière est enseignée par un seul enseignant."], ["Évaluation", "Un étudiant est évalué dans plusieurs matières. Pour chaque matière, il obtient une note, à une date donnée."]],
  qs: [
    { id: "q1", type: "tri", title: "Classe, attribut ou lien ?", pts: 5, concept: "classe", ask: "Range chaque élément.", cats: ["Classe", "Attribut", "Association", "Donnée du lien"],
      items: [["Étudiant", 0, "Plusieurs données, plusieurs exemplaires.", "enonce", "classe"], ["Coefficient", 1, "Une seule valeur, pour une matière.", "enonce", "attribut"], ["Âge", 1, "Un attribut, mais calculé : /age.", "enonce", "derive"], ["Filière", 0, "Elle a un intitulé et des liens avec des étudiants et des matières.", "enonce", "classe"], ["Enseigne", 2, "Un lien durable entre un enseignant et une matière.", "relation", "assocls"], ["Note obtenue", 3, "Elle dépend du couple (étudiant, matière).", "relation", "clsassoc"]],
      hints: ["Demande pour chaque nom : a-t-il ses propres données ?", "Un verbe entre deux classes donne une association.", "La note de Sami en statistiques : appartient-elle à Sami, à la matière, ou aux deux ?"], variants: ["Classer « Note » comme classe : acceptable, elle deviendra une classe d'association."], avoid: "Fais ce tri avant tout diagramme de classes." },
    { id: "q2", type: "cls", title: "Diagramme de classes", pts: 11, concept: "multiplicite", ask: "Établis le diagramme de classes.",
      crit: [K("c", "Classes et attributs", 3, "classe", "oubli", CL(et, "Etudiant"), CL(mt, "Matiere"), CL(en, "Enseignant"), CL(fi, "Filiere"), AT(mt, /coef/, "coefficient"), AT(et, /age/, "âge calculé", { der: 1 })), K("m", "Trois associations et leurs multiplicités", 4, "multiplicite", "multiplicite", AS(et, fi, ["1..*", "0..*"], "1", "Étudiant suit Filière"), AS(fi, mt, "1", "1..*", "Filière comporte Matière", { t: ["assoc", "aggr", "comp"], w: "a" }), AS(en, mt, "1", "1..*", "Enseignant enseigne Matière")), K("n", "La note sur le lien Étudiant et Matière", 3, "clsassoc", "relation", CA(nt, et, mt, "Note, entre Étudiant et Matière"), AT(nt, /note|valeur/, "valeur de la note", { lien: 1 })), nota(1, "visibilite")],
      hints: ["Relis la règle sur la filière dans les deux sens.", "« Une seule filière » : le 1 est du côté de Filiere. La note a besoin d'une classe d'association.", "Etudiant 1..* — 1 Filiere."],
      ref: C.cls(`
Etudiant@0,1 | -matricule : String ; -nom : String ; -dateNaissance : Date ; -/age : int
Filiere@1,0 | -intitule : String
Matiere@2,1 | -code : String ; -intitule : String ; -coefficient : double
Note@1,2 | -valeur : double ; -date : Date
Enseignant@2,2 | -matricule : String ; -nom : String ; -grade : String
Etudiant 1..* -- 1 Filiere : suit
Etudiant 0..* -- 1..* Matiere : est évalué <Note>
Filiere 1 -- 1..* Matiere : comporte
Enseignant 1 -- 1..* Matiere : enseigne`, { gx: 90, gy: 80 }), steps: "Etudiant,Filiere : Une filière par étudiant, plusieurs étudiants par filière.\nMatiere : Une matière appartient à une seule filière.\nEnseignant : Un seul enseignant par matière.\nNote : La note dépend du couple : classe d'association.",
      variants: ["Personne en classe mère d'Étudiant et d'Enseignant (matricule, nom) : acceptable et élégant, sans être demandé.", "Note en classe normale, liée à 1 Étudiant et 1 Matière : acceptable, et nécessaire s'il y a plusieurs notes par matière.", "Étudiant 0..* : acceptable, une filière peut ouvrir sans inscrit."], avoid: "Lis chaque association à voix haute dans les deux sens." },
    { id: "q3", type: "text", title: "Où ranger la note ?", pts: 4, concept: "clsassoc", ask: "Un camarade écrit « note : double » dans la classe Etudiant. Donne un exemple précis qui montre l'erreur, puis corrige.", crit: [T("e", "Contre-exemple concret", 2, "clsassoc", "justification"), T("c", "Correction : donnée du couple, classe d'association", 2, "clsassoc", "relation")],
      hints: ["Imagine Lina, avec deux matières.", "Un attribut simple n'a qu'une valeur par objet.", "« Lina a 14 en statistiques et 9 en… »"],
      refText: "Lina a 14 en statistiques et 9 en marketing. Avec un seul attribut note dans Etudiant, on ne peut garder qu'une valeur, et on ne sait pas de quelle matière il s'agit.\n\nLa note dépend du couple (étudiant, matière). Elle se place dans une classe d'association Note, reliée au lien entre Etudiant et Matiere.",
      variants: ["Expliquer avec un petit diagramme d'objets décrit en mots : acceptable."], avoid: "Teste chaque attribut avec deux exemples réels." }]
});

const con = /contact|interlocuteur/, opp = /opportunite|affaire/, com = /commercial/, act = /activite|interaction/;
add({
  id: "crm", ch: 3, title: "Gestion de la relation client", level: 2, min: 45, blurb: "Un énoncé de business intelligence. Des sortes d'activités, une hiérarchie et un cycle de statuts.",
  text: [["", "Une entreprise suit ses ventes. Une entreprise cliente a une raison sociale et un secteur. Elle possède un ou plusieurs contacts, définis par un nom et un e-mail. Un contact n'existe que pour son entreprise : si elle est supprimée, ses contacts le sont aussi."], ["", "Un commercial, connu par son nom, suit plusieurs entreprises clientes. Chaque entreprise est suivie par un seul commercial. Un commercial peut encadrer d'autres commerciaux. Il a au plus un responsable."], ["", "Une opportunité concerne une seule entreprise. Elle a un intitulé, un montant estimé et un statut : ouverte, gagnée ou perdue. Au cours d'une opportunité, le commercial réalise des activités, qui ont toutes une date. On distingue les appels, qui ont une durée, et les réunions, qui ont un lieu."], ["", "Le directeur consulte chaque mois un tableau de bord sur grand écran."]],
  qs: [
    { id: "q1", type: "cls", w: 1100, title: "Diagramme de classes", pts: 16, concept: "classe", ask: "Établis le diagramme de classes.",
      crit: [K("c", "Classes utiles, sans le tableau de bord", 3, "classe", "oubli", CL(/entreprise|client|compte|societe/, "Entreprise"), CL(con, "Contact"), CL(com, "Commercial"), CL(opp, "Opportunite"), CL(act, "Activite"), F.NK(/tableau|directeur/, "TableauDeBord", "Aucune donnée à garder n'est décrite sur cet élément.")), K("co", "Contact composé dans Entreprise", 3, "composition", "relation", AS(/entreprise|client|compte|societe/, con, "1", "1..*", "Entreprise composée de Contacts", { t: ["comp"], w: "a" })), K("r", "Encadrement réflexif, avec rôles", 3, "reflexive", "relation", AS(com, com, ["0..1", "0..*"], ["0..*", "0..1"], "Commercial encadre Commercial"), F.RO(com, com, /respons|encadr|superv|chef|equipe/, "un rôle sur l'association réflexive")), K("h", "Deux sortes d'activités", 3, "heritcls", "relation", GE(/appel/, act, "Appel hérite d'Activité"), GE(/reunion/, act, "Réunion hérite d'Activité"), AT(/appel/, /duree/, "durée")), K("m", "Autres multiplicités", 2, "multiplicite", "multiplicite", AS(com, /entreprise|client|compte|societe/, "1", ["0..*", "1..*"], "Commercial suit Entreprise"), AS(/entreprise|client|compte|societe/, opp, "1", "0..*", "Opportunité concerne Entreprise"), AS(opp, act, "1", ["0..*", "1..*"], "Opportunité et Activités", { t: ["assoc", "aggr", "comp"], w: "a" })), K("s", "Statut limité à trois valeurs", 1, "enumst", "notation", AT(opp, /statut|etat/, "statut")), nota(1, "visibilite")],
      hints: ["Cherche les quatre indices : « n'existe que pour », « d'autres commerciaux », « on distingue », « ouverte, gagnée ou perdue ».", "Composition, réflexive, héritage, énumération.", "Entreprise ◆ 1 — 1..* Contact."],
      ref: C.cls(`
Commercial@0,0 | -nom : String
Entreprise@1,0 | -raisonSociale : String ; -secteur : String
Contact@2,0 | -nom : String ; -email : String
Opportunite@1,1 | -intitule : String ; -montantEstime : double ; -statut : Statut
«enumeration» Statut@2,1 | OUVERTE ; GAGNEE ; PERDUE
Activite@0,1 | #date : Date
Appel@0,2 | -duree : int
Reunion@1,2 | -lieu : String
Commercial 0..1 -- 0..* Commercial : encadre [responsable|équipe]
Commercial 1 -- 0..* Entreprise : suit
Entreprise 1 *-- 1..* Contact
Entreprise 1 -- 0..* Opportunite : concerne
Opportunite 1 -- 0..* Activite
Appel --|> Activite
Reunion --|> Activite`, { gx: 170, gy: 90 }), steps: "Entreprise,Contact : « N'existe que pour » : composition.\nCommercial : Un responsable au plus, plusieurs personnes encadrées : réflexive avec rôles.\nOpportunite,Statut : Trois valeurs connues : énumération.\nActivite,Appel,Reunion : « On distingue », avec une donnée propre à chacune : héritage.",
      variants: ["Trois classes filles pour les statuts : non acceptable, une opportunité change de statut sans changer de nature.", "Activité liée aussi à Commercial : acceptable, l'énoncé dit que le commercial les réalise.", "Statut en simple String : accepté, mais moins précis que l'énumération."], avoid: "Demande : cette différence change-t-elle les données, ou seulement une valeur ?" },
    { id: "q2", type: "text", title: "Énumération ou héritage ?", pts: 4, concept: "enumst", ask: "Pourquoi un héritage pour les activités, et une énumération pour le statut ?", crit: [T("h", "Héritage : des données propres à chaque sorte", 2, "heritcls", "justification"), T("e", "Énumération : une simple valeur, qui change", 2, "enumst", "justification")],
      hints: ["Compare ce que possède un appel et ce que possède une opportunité gagnée.", "Une fille doit apporter quelque chose de plus.", "« Un appel a une durée, une réunion a… »"],
      refText: "Un appel a une durée et une réunion a un lieu. Chaque sorte d'activité possède une donnée propre, et un appel ne devient jamais une réunion. L'héritage est justifié.\n\nUne opportunité ouverte, gagnée ou perdue a toujours les mêmes données. Seule une valeur change avec le temps. Une énumération suffit.",
      variants: ["Ajouter un type d'activité en énumération : possible, mais durée et lieu seraient alors parfois vides."], avoid: "Pas de donnée ni de comportement en plus : pas de classe fille." }]
});

const hot = /hotel/, cha = /^(?!.*(type|categorie)).*chambre/, res = /reserv/, cl = /client/, ser = /service|prestation/, fac = /factur/;
add({
  id: "hotels", ch: 3, title: "Chaîne d'hôtels", level: 3, min: 60, blurb: "Un modèle complet, puis une photo pour le vérifier. Aucune aide dans l'énoncé.",
  text: [["", "La chaîne Jasmin possède plusieurs hôtels. Un hôtel a un nom, une ville et un nombre d'étoiles. Il est composé de chambres, qui ont un numéro et un étage. Si un hôtel est démoli, ses chambres disparaissent. Chaque chambre est d'une seule catégorie (nom, prix par nuit). La même catégorie est utilisée dans plusieurs hôtels."], ["", "Un client (nom, téléphone) peut effectuer plusieurs réservations. Une réservation a une date d'arrivée et un nombre de nuits. Elle concerne une ou plusieurs chambres. Au cours du temps, une chambre est concernée par plusieurs réservations. Une réservation peut être confirmée ou annulée."], ["", "Pendant son séjour, le client peut consommer des services (libellé, prix unitaire), comme le petit-déjeuner. Pour chaque réservation et chaque service, l'hôtel garde la quantité consommée. Le même service peut être consommé dans plusieurs réservations. Chaque réservation donne lieu à une seule facture au maximum, dont le montant est calculé."]],
  qs: [
    { id: "q1", type: "cls", w: 1180, title: "Diagramme de classes", pts: 14, concept: "classe", ask: "Établis le diagramme de classes.",
      crit: [K("c", "Sept classes utiles", 3, "classe", "oubli", CL(hot, "Hotel"), CL(cha, "Chambre"), CL(/categorie|type/, "Categorie"), CL(cl, "Client"), CL(res, "Reservation"), CL(ser, "Service"), CL(fac, "Facture")), K("co", "Chambres composées dans l'hôtel", 2, "composition", "relation", AS(hot, cha, "1", "1..*", "Hôtel composé de Chambres", { t: ["comp"], w: "a" })), K("m", "Réservations", 3.5, "multiplicite", "multiplicite", AS(cl, res, "1", "0..*", "Client effectue Réservation"), AS(res, cha, "0..*", "1..*", "Réservation concerne Chambre"), AS(cha, /categorie|type/, ["0..*", "1..*"], "1", "Chambre et Catégorie")), K("s", "Quantité consommée sur le lien", 2.5, "clsassoc", "relation", CA(/conso|ligne/, res, ser, "Consommation, entre Réservation et Service"), AT(/conso|ligne/, /quant|qte/, "quantité", { lien: 1 })), K("f", "Facture facultative, montant calculé", 2, "derive", "notation", AS(res, fac, "1", "0..1", "Réservation et Facture"), AT(fac, /montant|total/, "montant", { der: 1 }), ME(res, /annul/, "annuler()")), nota(1, "visibilite")],
      hints: ["Il y a une composition, une donnée de lien et un 0..1.", "La quantité dépend du couple (réservation, service). « Au maximum » donne 0..1.", "Place Reservation au centre."],
      ref: C.cls(`
Hotel@0,0 | -nom : String ; -ville : String ; -nbEtoiles : int
Chambre@1,0 | -numero : int ; -etage : int
Categorie@3,0 | -nom : String ; -prixNuit : double
Client@0,1 | -nom : String ; -telephone : String
Reservation@1,1 | -dateArrivee : Date ; -nbNuits : int | +confirmer() ; +annuler()
Service@3,1 | -libelle : String ; -prixUnitaire : double
Consommation@2,1.95 | -quantite : int
Facture@0.95,2.1 | -date : Date ; -/montant : double
Hotel 1 *-- 1..* Chambre
Chambre 0..* -- 1 Categorie : est de
Client 1 -- 0..* Reservation : effectue
Reservation 0..* -- 1..* Chambre : concerne
Reservation 0..* -- 0..* Service : consomme <Consommation>
Reservation 1 -- 0..1 Facture : donne lieu à`, { gx: 90, gy: 90 }), steps: "Hotel,Chambre : « Démoli, ses chambres disparaissent » : composition.\nCategorie : Partagée entre plusieurs hôtels : une association, pas une composition.\nClient,Reservation : Une réservation concerne une ou plusieurs chambres.\nService,Consommation : La quantité dépend du couple : classe d'association.\nFacture : « Une seule au maximum » : 0..1. Le montant est calculé.",
      variants: ["Ajouter une classe Chaine, agrégeant les hôtels : acceptable, mais inutile s'il n'y a qu'une chaîne.", "Consommation en classe normale liée à 1 Réservation et 1 Service : acceptable.", "Hôtel 1 — 0..* Chambre : à éviter, « composé de chambres » implique au moins une."], avoid: "Après chaque multiplicité, essaie de construire un contre-exemple." },
    { id: "q2", type: "obj", title: "Diagramme d'objets", pts: 6, concept: "objet", ask: "Lina a réservé les chambres 204 et 205 de l'hôtel Jasmin Tunis, pour 2 nuits. Établis le diagramme d'objets avec le client, la réservation, les deux chambres et l'hôtel.",
      crit: [K("o", "Objets et valeurs", 3, "objet", "oubli", CL(cl, "Client"), CL(res, "Reservation"), CL(hot, "Hotel"), AT(cha, /num/, "le numéro de chambre", { val: /204|205/ }), AT(res, /nuit/, "le nombre de nuits", { val: /2/ })), K("l", "Liens", 2, "objet", "relation", F.LK(cl, res, 1, "un entre Lina et sa réservation"), F.LK(res, cha, 2, "deux entre la réservation et les chambres"), F.LK(hot, cha, 2, "deux entre l'hôtel et ses chambres")), nota(1, "objet")],
      hints: ["Compte : cinq objets.", "Chaque chambre est liée à la réservation et à l'hôtel.", "lina : Client, nom = \"Lina\"."],
      ref: C.obj(`
l=lina : Client@0,1 | nom = "Lina"
r=r1 : Reservation@1,1 | nbNuits = 2
a=c204 : Chambre@2,0.4 | numero = 204
b=c205 : Chambre@2,1.6 | numero = 205
h=jasmin : Hotel@3,1 | nom = "Jasmin Tunis" ; ville = "Tunis"
l -- r
r -- a
r -- b
h -- a
h -- b`, { gx: 80, gy: 50 }), steps: "l,r : Lina a une réservation.\na,b : La réservation concerne deux chambres : 1..* est respecté.\nh : Chaque chambre appartient à un seul hôtel.",
      variants: ["Ajouter les objets catégorie : acceptable, chaque chambre doit en avoir une dans le modèle complet."], avoid: "Pas de multiplicité ni de types dans une photo." }]
});

/* ===== Chapitre 4 ===== */
const pan = /panier/, lg = /ligne/, pr = /produit|article/;
add({
  id: "panier", ch: 4, title: "Ajouter au panier", level: 1, min: 40, blurb: "Une petite opération, trois objets. Tu relies enfin les classes et les messages.",
  text: [["Contexte", "Sur une boutique en ligne, le client ajoute un produit à son panier. L'opération système est ajouterProduit(produit, quantite)."], ["Déroulement", "Le panier demande au produit si le stock est suffisant. Si oui, le panier crée une ligne avec le produit et la quantité, puis recalcule son total. Sinon, le client est informé que le stock est insuffisant."], ["Classes disponibles", "Panier est composé de LignePanier. Chaque LignePanier concerne un Produit. Produit possède un prix et une quantité en stock."]],
  qs: [
    { id: "q1", type: "tri", title: "À qui est la méthode ?", pts: 5, concept: "operation", ask: "Dans quelle classe s'écrit chaque méthode ?", cats: ["Panier", "LignePanier", "Produit"],
      items: [["ajouterProduit(produit, quantite)", 0, "Le panier reçoit la demande.", "relation", "operation"], ["stockSuffisant(quantite)", 2, "Le produit connaît son stock.", "relation", "operation"], ["calculerSousTotal()", 1, "La ligne connaît la quantité et son produit.", "relation", "operation"], ["calculerTotal()", 0, "Le panier connaît toutes ses lignes.", "relation", "operation"], ["getPrix()", 2, "Le prix est une donnée du produit.", "relation", "operation"]],
      hints: ["Demande : quel objet possède la donnée nécessaire ?", "La méthode est dans la classe de l'objet qui reçoit le message.", "Qui connaît le stock ?"], variants: ["Aucune : chaque méthode suit la donnée."], avoid: "Ne regarde pas qui appelle. Regarde qui sait répondre." },
    { id: "q2", type: "dso", title: "Séquence objet", pts: 11, concept: "dso", ask: "Établis la séquence objet de ajouterProduit(produit, quantite).",
      crit: [K("p", "Client et objets internes", 2.5, "objetvie", "oubli", P(/client/, "Client", "actor"), P(pan, "p:Panier", "object"), P(pr, "pr:Produit", "object"), P(lg, "l:LignePanier", "object"), F.NP(/^:?systeme$/, "Système", "La boîte noire est ouverte en conception.")), K("m", "Demande et contrôle du stock", 3, "operation", "oubli", M(/ajout/, "ajouterProduit(…)", /client|ihm|control/, null), M(/stock|dispon/, "stockSuffisant(quantite)", pan, pr)), K("c", "La ligne est créée par le panier", 2, "creation", "relation", F.CR(lg, "l:LignePanier")), K("a", "Deux cas selon le stock", 1.5, "fragobj", "relation", FR("alt", "stock suffisant / insuffisant", { re: /stock|suffi/ })), K("t", "Le total est recalculé", 1, "contrat", "oubli", M(/total/, "calculerTotal()", pan, pan)), nota(1, "synchrone")],
      hints: ["Suis le texte : qui demande quoi à qui ?", "Panier interroge Produit. Selon la réponse : alt. La ligne naît avec «create».", "Client → p:Panier : ajouterProduit(produit, quantite)."],
      ref: C.seq(`C=Client* ; p=p:Panier ; r=pr:Produit ; l=l:LignePanier
C > p : ajouterProduit(pr, quantite)
p > r : stockSuffisant(quantite)
r --> p : ok : boolean
alt stock suffisant
p create l : (pr, quantite)
p : calculerTotal()
p --> C : total : double
else stock insuffisant
p --> C : message « stock insuffisant »
end`, "dso"), steps: "C,p,m1 : L'opération système arrive au panier.\nr,m2,m3 : Le produit connaît son stock.\nm4,l,m5 : La ligne n'existait pas : «create». Le panier est son composite.\nm6,m7 : Le panier recalcule et répond.\nm8 : L'autre cas : aucune ligne n'est créée.",
      variants: ["Une interface ou un contrôleur entre le client et le panier : acceptable.", "loop sur les lignes avec calculerSousTotal() : acceptable, plus détaillé.", "Si le produit est déjà dans le panier, augmenter la quantité : bonne idée, mais l'énoncé ne le demande pas."], avoid: "Vérifie que chaque message est une méthode de la classe touchée par la pointe." },
    { id: "q3", type: "text", title: "Vers le code", pts: 4, concept: "operation", ask: "Écris en Java, ou en français structuré, le corps de ajouterProduit dans la classe Panier.", crit: [T("o", "Même ordre et mêmes appels que ton diagramme", 2, "operation", "incoherence"), T("s", "Condition et création bien traduites", 2, "creation", "notation")],
      hints: ["Chaque flèche qui part du panier devient une ligne de code.", "alt devient if / else. «create» devient new.", "if (pr.stockSuffisant(quantite)) { …"],
      refText: "public double ajouterProduit(Produit pr, int quantite) {\n    if (pr.stockSuffisant(quantite)) {\n        LignePanier l = new LignePanier(pr, quantite);\n        lignes.add(l);\n        return this.calculerTotal();\n    } else {\n        // informer le client : stock insuffisant\n        return this.total;\n    }\n}",
      variants: ["Lever une exception dans le else : acceptable.", "Une syntaxe Java imparfaite : acceptable, la logique compte."], avoid: "Le message reçu donne le nom de la méthode. Les messages envoyés donnent son contenu." }]
});

const ch = /chambre/, rs = /^(?!.*(gestion|control|ihm)).*reservation/, ctl = /control|gestion/;
add({
  id: "chambre", ch: 4, title: "Réserver une chambre", level: 2, min: 45, blurb: "La même demande en analyse, puis en conception. Tu dois garder les deux cohérentes.",
  text: [["", "Un client de l'hôtel Jasmin réserve une chambre en ligne. Il indique les dates et la catégorie. Le système cherche une chambre libre parmi celles de l'hôtel, l'une après l'autre. S'il en trouve une, il crée la réservation, calcule son montant et l'affiche au client. Il envoie aussi un SMS, sans attendre qu'il soit parti. S'il n'en trouve aucune, il informe le client."], ["", "Classes : Hotel est composé de Chambre. Reservation est liée à un Client et à une Chambre. Chaque chambre sait si elle est libre pour des dates données. Un contrôleur GestionReservation reçoit les demandes. Un ServiceSMS envoie les messages."]],
  qs: [
    { id: "q1", type: "dss", title: "D'abord l'analyse", pts: 6, concept: "dss", ask: "Établis la séquence système de « Réserver une chambre ».",
      crit: [K("p", "Client et boîte noire", 1.5, "dss", "acteur", P(/client/, "Client", "actor"), P(/^(?!.*(client|sms)).*/, "Système", "system")), K("m", "Demande et réponse", 2, "message", "oubli", M(/reserv|date|sais/, "Réserver, avec dates et catégorie", /client/), M(/montant|confirm|affich/, "Afficher la réservation et son montant", null, /client/)), K("a", "Deux cas", 1.5, "alt", "relation", FR("alt", "chambre libre / aucune", { re: /libre|dispon|aucun|trouv/ })), nota(1, "message")],
      hints: ["Combien de lignes de vie en analyse ?", "Le client, et une seule boîte. Les chambres sont à l'intérieur.", "Client → Système : reserver(dates, categorie)."],
      ref: C.seq(`C=Client* ; S=Système
C > S : reserver(dates, categorie)
S : Chercher une chambre libre
alt Chambre trouvée
S : Enregistrer la réservation
S --> C : Afficher la réservation et son montant
else Aucune chambre libre
S --> C : Informer le client
end`), steps: "C,S,m1 : Une seule demande.\nm2 : La recherche est interne.\nm3,m4,m5 : Une chambre est trouvée.\nm6 : Aucune chambre.",
      variants: ["Le service SMS en acteur externe : acceptable, s'il est vu comme un système extérieur."], avoid: "En analyse, aucun objet interne." },
    { id: "q2", type: "dso", title: "Puis la conception", pts: 11, concept: "dso", ask: "Établis la séquence objet de la même opération, avec GestionReservation, Chambre, Reservation et ServiceSMS.",
      crit: [K("p", "Objets internes", 2, "objetvie", "oubli", P(ctl, ":GestionReservation", "object"), P(ch, "c:Chambre", "object"), P(rs, "r:Reservation", "object"), P(/sms/, ":ServiceSMS", "object")), K("e", "Même opération qu'en analyse, reçue par le contrôleur", 1.5, "contrat", "incoherence", M(/reserv/, "reserver(dates, categorie)", /client/, ctl)), K("l", "Recherche répétée, puis deux cas", 2, "fragobj", "relation", FR("loop", "pour chaque chambre", { re: /libre|chambre|dispon/ }), M(/libre|dispon/, "estLibre(dates)", null, ch), FR("alt", "chambre trouvée / aucune chambre", { re: /trouv|libre|aucun|dispon|null/ })), K("c", "Réservation créée, montant calculé", 2.5, "creation", "relation", F.CR(rs, "r:Reservation"), M(/montant|calcul/, "calculerMontant()", null, rs)), K("s", "SMS envoyé sans attendre", 2, "asynchrone", "notation", M(/sms|envoy|notif/, "envoyer(r)", null, /sms/, { t: ["async"], c: "asynchrone" })), nota(1, "synchrone")],
      hints: ["Trois indices : « l'une après l'autre », « crée », « sans attendre ».", "loop, «create», message asynchrone.", "Le premier message ne change pas : reserver(dates, categorie)."],
      ref: C.seq(`C=Client* ; g=:GestionReservation ; h=c:Chambre ; r=r:Reservation ; s=:ServiceSMS
C > g : reserver(dates, categorie)
loop pour chaque chambre, jusqu'à en trouver une libre
g > h : estLibre(dates)
h --> g : libre : boolean
end
alt chambre trouvée
g create r : (client, c, dates)
g > r : calculerMontant()
r --> g : montant : double
g ->> s : envoyer(r)
g --> C : Afficher le montant
else aucune chambre libre
g --> C : Informer le client
end`, "dso"), steps: "C,g,m1 : La boîte noire devient un contrôleur qui reçoit la même demande.\nh,m2,m3,m4 : Chaque chambre répond pour elle-même.\nm5,r,m6,m7,m8 : La réservation naît, puis calcule son montant.\ns,m9 : « Sans attendre » : pointe ouverte.\nm10,m11 : La réponse, selon le cas.",
      variants: ["Passer par un objet Hotel qui connaît ses chambres : acceptable, et cohérent avec la composition.", "SMS après l'affichage : acceptable, l'ordre n'a pas d'effet pour un message asynchrone."], avoid: "Garde les mêmes conditions dans les deux séquences." },
    { id: "q3", type: "text", title: "Ce qui a changé", pts: 3, concept: "cycle", ask: "Cite ce qui est identique et ce qui change entre tes deux séquences, et explique pourquoi.", crit: [T("i", "Identique : acteur, première opération, cas possibles", 1.5, "coherence", "justification"), T("c", "Change : la boîte noire devient des objets qui collaborent", 1.5, "cycle", "justification")],
      hints: ["Compare les premiers messages, puis les lignes de vie.", "Analyse : quoi. Conception : comment.", "« Dans les deux, le client… »"],
      refText: "Identique : le client, l'opération reserver(dates, categorie) et les deux cas possibles. L'utilisateur voit la même chose.\n\nCe qui change : le Système est remplacé par un contrôleur, des chambres, une réservation et un service SMS. En analyse, on dit ce que le système fait. En conception, on dit quels objets le font.",
      variants: ["Répondre par un tableau : acceptable."], avoid: "Commence toujours la conception en recopiant le premier message de l'analyse." }]
});

const cp = /compte/, vr = /^(?!.*(control|gestion|ihm)).*virement/, bq = /banque|interbanc|passerelle/;
add({
  id: "validation", ch: 4, title: "Valider un virement", level: 3, min: 55, blurb: "Les postconditions guident tout. Puis tu complètes le diagramme de classes avec tes propres messages.",
  text: [["", "Dans Banque en ligne, un conseiller valide les virements supérieurs au plafond. L'opération système est validerVirement(idVirement)."], ["", "Préconditions : le conseiller est authentifié. Le virement existe et son état est « en attente »."], ["", "Postconditions si le solde du compte source est suffisant : le compte source a été débité du montant. Le compte destinataire a été crédité du montant. L'état du virement est « validé ». Une trace d'opération a été créée, avec la date du jour. Le client a été notifié, sans attendre l'envoi de la notification."], ["", "Si le solde est insuffisant, l'état du virement devient « rejeté » et le conseiller en est informé."], ["", "Classes : Virement (montant, état) est lié à deux Comptes, avec les rôles source et destinataire. Compte a un solde. Trace a une date et un libellé. Un contrôleur ControleurVirement reçoit les demandes. ServiceNotif envoie les notifications."]],
  qs: [
    { id: "q1", type: "dso", title: "Séquence objet", pts: 14, concept: "dso", ask: "Établis la séquence objet de validerVirement(idVirement).",
      crit: [K("p", "Objets, avec deux comptes distincts", 3, "objetvie", "oubli", P(/conseiller/, "Conseiller", "actor"), P(/control/, ":ControleurVirement", "object"), P(vr, "v:Virement", "object"), P(/source|src|emet|debit/, "source:Compte", "object"), P(/dest|benef|credit/, "destinataire:Compte", "object")), K("s", "Contrôle du solde et deux cas", 3, "fragobj", "relation", M(/solde|suffi/, "soldeSuffisant(montant)", null, cp), FR("alt", "solde suffisant / insuffisant", { re: /solde|suffi/ })), K("d", "Débit et crédit", 3, "contrat", "oubli", M(/debit/, "debiter(montant)", null, cp), M(/credit/, "crediter(montant)", null, cp)), K("e", "État et trace", 3, "contrat", "oubli", M(/etat|valid(?!erv)|marquer/, "setEtat(validé)"), F.CR(/trace/, "t:Trace")), K("n", "Notification asynchrone", 1, "asynchrone", "notation", M(/notif|envoy/, "notifier(…)", null, /notif|service/, { t: ["async"], c: "asynchrone" })), nota(1, "synchrone")],
      hints: ["Fais une liste des postconditions, et trouve un message pour chacune.", "Deux objets de la même classe Compte ont besoin de deux noms. « Créée » : «create». « Sans attendre » : asynchrone.", "Conseiller → :ControleurVirement → v:Virement → source:Compte."],
      ref: C.seq(`C=Conseiller* ; k=:ControleurVirement ; v=v:Virement ; a=source:Compte ; b=destinataire:Compte ; t=t:Trace ; n=:ServiceNotif
C > k : validerVirement(idVirement)
k > v : valider()
v > a : soldeSuffisant(montant)
a --> v : ok : boolean
alt solde suffisant
v > a : debiter(montant)
v > b : crediter(montant)
v : setEtat(VALIDE)
v create t : (dateDuJour, libelle)
v --> k : validé
k ->> n : notifierClient(v)
k --> C : Afficher « Virement validé »
else solde insuffisant
v : setEtat(REJETE)
v --> k : rejeté
k --> C : Informer le conseiller
end`, "dso"), steps: "C,k,v,m1,m2 : Le contrôleur reçoit la demande et la confie au virement concerné.\na,m3,m4 : Le virement connaît ses deux comptes. Il interroge la source.\nm5,m6,b,m7 : Débit, puis crédit : deux objets de la même classe.\nm8,m9,t : L'état change et la trace est créée.\nm10,n,m11,m12 : La notification part sans bloquer.\nm13,m14,m15 : L'autre cas : aucun compte n'est modifié.",
      variants: ["Le contrôleur appelle directement les comptes : acceptable, s'il les obtient d'abord auprès du virement.", "debiter() qui renvoie faux si le solde est insuffisant, sans message séparé : acceptable.", "Trace créée par le contrôleur : acceptable.", "Débiter avant de vérifier le solde : non acceptable."], avoid: "Coche chaque postcondition avec le numéro du message qui la réalise." },
    { id: "q2", type: "cls", title: "Compléter les classes", pts: 6, concept: "operation", ask: "Établis le diagramme de classes de Virement, Compte et Trace, avec les méthodes que ta séquence rend nécessaires.",
      crit: [K("r", "Deux associations avec rôles", 2, "role", "relation", F.RO(vr, cp, /source|src|emet|debit/, "source"), F.RO(vr, cp, /dest|benef|credit/, "destinataire"), CL(/trace/, "Trace")), K("m", "Méthodes dans la classe qui reçoit", 3, "operation", "incoherence", ME(cp, /debit/, "debiter(montant)"), ME(cp, /credit/, "crediter(montant)"), ME(vr, /valid|etat/, "valider()")), nota(1, "visibilite")],
      hints: ["Relis chaque flèche : quel objet touche-t-elle ?", "Une flèche reçue par un compte donne une méthode de Compte. Deux liens vers Compte ont besoin de rôles.", "Compte : +debiter(montant : double)."],
      ref: C.cls(`
Virement@0,0^120 | -montant : double ; -etat : String | +valider() : boolean ; -setEtat(e : String)
Compte@1,0^120 | -numero : String ; -solde : double | +soldeSuffisant(m : double) : boolean ; +debiter(m : double) ; +crediter(m : double)
Trace@0,1 | -date : Date ; -libelle : String
Virement 0..* -- 1 Compte : [|source]
Virement 0..* -- 1 Compte : [|destinataire]
Virement 1 -- 0..1 Trace : produit`, { gx: 210, gy: 80 }), steps: "Virement,Compte : Deux associations, deux rôles. Les trois méthodes de Compte viennent des trois messages qu'il reçoit.\nTrace : 0..1, car un virement rejeté ne produit pas de trace.",
      variants: ["Une énumération EtatVirement : acceptable et plus précise.", "setEtat en public : acceptable. En privé, seul le virement peut changer son état : c'est plus sûr."], avoid: "Un message sans méthode, ou une méthode sans message : cherche l'erreur." }]
});
