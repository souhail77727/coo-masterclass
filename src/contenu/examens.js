/* Examens complets : questions liées, sur les quatre chapitres. */
import { C } from "../coo.js";

const { A, U, R, NO, ANY, NOTE, DESC } = C.kit, F = C.F, { P, M, FR, SO, AC, DE, PA, AO, AS, GE, CA, AT, ME } = F, CL = F.K, { K, T, any } = C.kit2, nota = p => C.kit2.nota(p, "coherence"), Y = (re, n) => ({ k: "system", re, n });
const add = o => { o.exam = true; o.qs.forEach(q => { if (typeof q.steps === "string") q.steps = C.dg.steps(q.ref, q.steps); }); C.exams.push(o); };
const aut = U(/authentif|connect|identif/, "S'authentifier"), cr = q => C.digi.qs.find(x => x.id === q);

/* ===== DIGILOC, sujet officiel complet ===== */
const d1 = JSON.parse(JSON.stringify({ ref: cr("q1").ref, steps: cr("q1").steps, variants: cr("q1").variants })), sc = x => Math.round(x * 5 / 11 * 4) / 4;
const loc = /location|contrat/, voi = /voiture|vehicule/, age = /agence/, par = /^(?!.*agent).*parc(?!.*agent)/, cli = /client/, rsv = /reserv/;
add({
  id: "digiloc5", chs: [1, 2, 3], title: "DIGILOC", min: 120, src: "Énoncé et cinq questions de ta prof (Etude de cas.pdf). Il n'y a pas de corrigé officiel dans tes supports : la solution, le barème et la durée sont des propositions de la plateforme.", text: C.digi.text,
  qs: [
    { id: "q1", type: "dcu", w: 1180, title: "Diagramme de cas d'utilisation", pts: 5, concept: "cas", ask: "Établir le diagramme de cas d'utilisation.", ref: d1.ref, steps: d1.steps, variants: d1.variants, avoid: cr("q1").avoid,
      crit: (() => { const w = { acteurs: 1, front: .5, pub: 1, acc: .75, ope: .75, rel: .5, nota: .5 }; return cr("q1").crit.map(c => Object.assign({}, c, { pts: w[c.id] })); })() },
    { id: "q2", type: "desc", title: "Description textuelle", pts: 3, concept: "description", ask: "Donner une description textuelle du cas d'utilisation « Réserver une voiture ».", crit: DESC([.75, 1, .75, .5]), refText: cr("q2").refText, variants: cr("q2").variants, avoid: cr("q2").avoid },
    { id: "q3", type: "dss", title: "Diagramme de séquence", pts: 4, concept: "dss", ask: "Établir le diagramme de séquence de « Réserver une voiture ». Au niveau de l'analyse, le système est vu comme une boîte noire.",
      crit: [K("p", "Client et système", .75, "dss", "acteur", P(cli, "Client", "actor"), P(/digiloc|systeme|appli/, "DIGILOC", "system")), K("m", "Saisie, disponibilité, enregistrement", 1, "message", "oubli", M(/coordonn|date|modele|sais|reserv/, "Saisir les coordonnées, dates et modèle", cli), M(/dispon|verif|cherch/, "Vérifier la disponibilité"), M(/enregistr/, "Enregistrer la réservation")), K("n", "Nouveau client", .5, "opt", "relation", any("nouveau client dans un opt ou un alt", FR(["opt", "alt"], "nouveau client", { re: /nouveau|coordonn/ }))), K("a", "Demande satisfaite ou non", 1, "alt", "relation", FR("alt", "voiture disponible / indisponible", { re: /dispon|satisf|possib/ })), K("c", "Contrat transmis en PDF", .5, "retour", "oubli", M(/contrat/, "Transmettre le contrat PDF", null, cli)), nota(.25)],
      ref: C.seq(`C=Client* ; S=DIGILOC
C > S : Demander une réservation
S --> C : Afficher le formulaire
C > S : Saisir coordonnées, dates, marque et modèle
opt Nouveau client
S : Enregistrer les coordonnées du client
end
S : Vérifier la disponibilité
alt Demande satisfaite
S : Enregistrer la réservation
S : Établir le contrat
S --> C : Transmettre le contrat (PDF)
else Demande non satisfaite
S --> C : Informer le client
end`), steps: "C,S,m1,m2,m3 : Le même début que dans la description textuelle.\nm4,m5 : « S'il s'agit d'un nouveau client » : opt.\nm6 : Le contrôle est interne.\nm7,m8,m9,m10 : « Si la demande peut être satisfaite » : enregistrement, contrat, envoi.\nm11 : Sinon, le client est informé.",
      variants: ["Le système de gestion des voitures en acteur externe pour la disponibilité : acceptable s'il est aussi dans ton DCU.", "Authentification au début : acceptable comme hypothèse, l'énoncé ne l'exige pas."], avoid: "Reprends les étapes de ta description, une par une." },
    { id: "q4", type: "act", title: "Diagramme d'activités", pts: 4, concept: "activite", ask: "Établir le diagramme d'activités de « Réserver une voiture ».",
      crit: [K("a", "Actions", 1.25, "action", "oubli", AC(/sais|rempl|precis|demand/, "Saisir la demande"), AC(/dispon|verif/, "Vérifier la disponibilité"), AC(/enregistr.*reserv|reserv/, "Enregistrer la réservation"), AC(/contrat/, "Établir le contrat"), AC(/inform/, "Informer le client")), K("n", "Décision : nouveau client", .75, "decision", "relation", DE(/nouveau|connu|existe|inscrit/, "nouveau client ?")), K("d", "Décision : demande satisfaite", 1, "decision", "relation", DE(/dispon|satisf|possib/, "voiture disponible ?")), K("o", "Ordre correct", .5, "action", "relation", AO(/dispon|verif/, /contrat/, "disponibilité avant contrat")), nota(.5)],
      ref: C.act(`i init @1,0
a act Saisir la demande de réservation @1,1
n dec Nouveau client ? @1,2.1
c act Enregistrer les coordonnées du client @0,3.2
f merge @1,3.2
v act Vérifier la disponibilité @1,4.1
d dec Demande satisfaite ? @1,5.2
r act Enregistrer la réservation @1,6.4
k act Établir le contrat @1,7.4
t act Transmettre le contrat en PDF @1,8.4
e end @1,9.4
x act Informer le client @2.1,6.4
z end @2.1,7.4
i > a > n
n > c [Oui]
c > f
n > f [Non]
f > v > d
d > r [Oui]
r > k > t > e
d > x [Non]
x > z`), steps: "i,a : La demande contient toutes les informations.\nn,c,f : Un nouveau client est enregistré, puis les chemins fusionnent.\nv,d : Le contrôle de disponibilité.\nr,k,t,e : Demande satisfaite.\nx,z : Demande refusée.",
      variants: ["Couloirs Client et Système : acceptable.", "Enregistrer le client seulement si une voiture est disponible : acceptable, l'énoncé ne fixe pas l'ordre."], avoid: "Le nombre de alt et de opt de ta séquence doit se retrouver ici en décisions." },
    { id: "q5", type: "cls", w: 1180, title: "Diagramme de classes", pts: 4, concept: "classe", ask: "Établir le diagramme de classes.",
      crit: [K("c", "Classes principales", 1, "classe", "oubli", CL(cli, "Client"), CL(rsv, "Reservation"), CL(voi, "Voiture"), CL(age, "Agence"), CL(par, "Parc"), CL(/contrat/, "Contrat"), CL(/fiche|pointage/, "FichePointage"), CL(/factur/, "Facture")), K("a", "Attributs importants", .75, "attribut", "oubli", AT(voi, /marque|modele/, "marque et modèle"), AT(rsv, /debut|duree|date/, "date de début et durée"), AT(/factur/, /montant|prix|total/, "montant calculé", { der: 1 })), K("m", "Règles de nombre", 1.5, "multiplicite", "multiplicite", AS(cli, rsv, "1", ["0..*", "1..*"], "Client effectue Réservation"), AS(rsv, voi, "0..*", ["1", "0..1"], "Réservation concerne Voiture"), AS(age, par, "1", ["1..*", "0..*"], "Agence possède Parcs", { t: ["assoc", "aggr", "comp"], w: "a" }), AS(par, /agent/, ["1", "1..*"], "1..*", "Parc géré par Agents")), K("s", "Contrat et fiche de pointage reliés", .5, "assocls", "relation", any("contrat lié à la réservation", AS(rsv, /contrat/, "1", ["0..1", "1"], "Réservation et Contrat")), any("fiche liée à la voiture", AS(/fiche|pointage/, voi, ["0..*", "1..*"], "1", "Fiche concerne Voiture"))), nota(.25)],
      ref: C.cls(`
Client@0,0 | -nom : String ; -prenom : String ; -adresse : String ; -telephone : String
Reservation@1,0 | -dateDebut : Date ; -duree : int
Voiture@2,0 | -marque : String ; -modele : String ; -anneeMiseEnService : int ; -kilometrage : int
Contrat@0,1 | -reference : String ; -date : Date
Location@1,1 | -kmDepart : int ; -kmRetour : int ; -dateReelleDebut : Date ; -dateReelleRetour : Date
Parc@3,0 | -nom : String
Agence@3,1 | -nom : String ; -adresse : String
FichePointage@2,1 | -date : Date ; -kilometrage : int ; -etatPneus : String ; -etatInterieur : String
Facture@1,2 | -date : Date ; -/montant : double
AgentParking@4,0 | -nom : String
FactureReparation@2,2 | -date : Date ; -montant : double
Client 1 -- 0..* Reservation : effectue
Reservation 0..* -- 1 Voiture : concerne
Reservation 1 -- 0..1 Contrat
Contrat 1 -- 0..1 Location
Location 1 -- 0..1 Facture
FichePointage 0..* -- 1 Voiture : décrit
FichePointage 1 -- 0..1 FactureReparation
Parc 1 -- 0..* Voiture : abrite
Agence 1 -- 1..* Parc : possède
Parc 1 -- 1..* AgentParking : géré par`, { gx: 80, gy: 80 }), steps: "Client,Reservation,Voiture : Le cœur du système.\nContrat,Location,Facture : Le contrat n'existe que si la demande est satisfaite : 0..1. Le montant de la facture est calculé.\nParc,Agence : « Une agence peut posséder plusieurs parcs. »\nFichePointage,FactureReparation : La fiche décrit une voiture à son retour.\nAgentParking : « Chaque parc est géré par un ou plusieurs agents. »",
      variants: ["Pas de classe Location, avec les kilomètres dans Contrat : acceptable.", "Une classe mère Facture, avec Facture de location et Facture de réparation : acceptable.", "Un agent qui s'occupe de plusieurs parcs : acceptable, l'énoncé fixe seulement le nombre d'agents par parc.", "Employé comme classe mère des agents et du responsable : acceptable.", "Une classe DIGILOC : inutile, c'est le système."], avoid: "Relis l'énoncé en ne cherchant que les nombres : un, plusieurs, chaque." }]
});

/* ===== Centre de formation ===== */
const cand = A(/participant|candidat|stagiaire|client/, "Participant"), form = A(/formateur/, "Formateur"), resp = A(/responsable/, "Responsable pédagogique"), insU = U(/inscri/, "S'inscrire à une session"), ses = /session/, fo = /^(?!.*formateur).*formation/, pt = /participant|candidat|stagiaire/;
add({
  id: "formation", chs: [1, 2, 3], title: "Centre de formation", min: 120, src: "Sujet original de la plateforme. Barème et durée proposés par la plateforme.",
  text: [["", "Le centre SkillUp organise des formations professionnelles. Il veut une application pour gérer ses sessions et ses inscriptions."], ["", "Toute personne peut consulter le catalogue des formations. Un participant s'inscrit à une session. Toute inscription exige qu'il soit authentifié. Le système vérifie s'il reste des places. S'il en reste, le participant paie en ligne, et la banque confirme le paiement. Si le paiement est accepté, l'inscription est enregistrée et une convocation est envoyée. Si la banque refuse, l'inscription est annulée. Si la session est complète, le participant en est informé et peut, s'il le souhaite, rejoindre la liste d'attente."], ["", "Une formation a un titre, une durée et un prix. Elle est organisée en une ou plusieurs sessions. Une session a une date de début et un nombre de places. Elle concerne une seule formation et est animée par un seul formateur. Un formateur anime plusieurs sessions. Un participant peut s'inscrire à plusieurs sessions. Pour chaque inscription, on garde la date et, à la fin, une note."], ["", "Le formateur saisit les notes de ses participants. Le responsable pédagogique a les mêmes droits que le formateur. Il gère aussi les sessions (ajout, modification, suppression)."], ["", "Après la dernière séance, le formateur saisit les notes pendant que le responsable prépare les attestations. Lorsque les deux sont terminés, le système publie les résultats. L'agent d'entretien prépare la salle la veille."]],
  qs: [
    { id: "q1", type: "dcu", w: 1180, title: "Diagramme de cas d'utilisation", pts: 5, concept: "cas", ask: "Établir le diagramme de cas d'utilisation.",
      crit: [K("a", "Acteurs, sans l'agent d'entretien", 1, "acteur", "acteur", cand, form, resp, NO(/entretien/, "Agent d'entretien", "Il n'utilise pas l'application.")), K("c", "Services principaux", 1.25, "cas", "oubli", U(/catalogue/, "Consulter le catalogue"), insU, U(/note/, "Saisir les notes"), U(/gerer/, "Gérer les sessions")), K("i", "Authentification obligatoire", .75, "include", "relation", R("include", insU, aut)), K("e", "Liste d'attente facultative", .75, "extend", "relation", R("extend", U(/attente/, "Rejoindre la liste d'attente"), insU)), K("h", "Responsable hérite de Formateur, banque secondaire", .75, "heritage", "relation", R("gen", resp, form), ANY("Banque en «secondary»", R("secondary", insU, Y(/banque/, "Banque")), R("secondary", U(/pay/, "Payer"), Y(/banque/, "Banque")))), { id: "nota", label: "Notation et frontière nommée", pts: .5, concept: "frontiere", cat: "notation", need: [NOTE] }],
      ref: C.dcu("Application SkillUp", `
v=Visiteur*@L,0
p=Participant*@L,2
f=Formateur*@L,4.2
r=Responsable pédagogique*@L,6
b=«Banque»@R,2.4
c=Consulter le catalogue@1,0
i=S'inscrire à une session@1,2
a=S'authentifier@2,1
y=Payer en ligne@2,2.4
l=Rejoindre la liste d'attente@2,3.4
n=Saisir les notes@1,4.2
g=Gérer les sessions@1,6
g1=Ajouter une session@2,5
g2=Modifier une session@2,6
g3=Supprimer une session@2,7
v -- c
p |> v
p -- i
i i> a
i i> y
y -s- b
l e> i
f -- n
r |> f
r -- g
g1 |> g
g2 |> g
g3 |> g`, true), steps: "frame,v,c,p : « Toute personne » : un visiteur, dont le participant hérite.\ni,a,y,b : Authentification et paiement sont exigés pour s'inscrire. La banque est sollicitée.\nl : « S'il le souhaite » : extend.\nf,n,r : « Les mêmes droits que » : héritage.\ng,g1,g2,g3 : Convention de la prof pour « Gérer ».",
      variants: ["Payer en étape de la description, avec la banque reliée à S'inscrire : acceptable.", "Préparer les attestations et Publier les résultats en cas : acceptable, le texte les cite plus loin."], avoid: "Garde les noms choisis ici pour toutes les autres questions." },
    { id: "q2", type: "desc", title: "Description textuelle", pts: 3, concept: "description", ask: "Donner la description textuelle du cas « S'inscrire à une session ».", crit: DESC([.75, 1, .75, .5]),
      refText: "Cas d'utilisation : S'inscrire à une session\nActeurs : Participant (principal), Banque (secondaire)\nObjectif : obtenir une place dans une session\nPrécondition : le participant est authentifié\nPostcondition : l'inscription est enregistrée et la convocation envoyée\n\nScénario nominal\n1. Le participant choisit une session.\n2. Le système vérifie qu'il reste des places.\n3. Le système affiche le prix et demande le paiement.\n4. Le participant saisit les données de sa carte.\n5. Le système demande l'accord de la banque.\n6. La banque accepte le paiement.\n7. Le système enregistre l'inscription.\n8. Le système envoie la convocation.\n\nScénarios alternatifs\n2.a La session est complète.\n2.a.1 Le système informe le participant.\n2.a.2 Le participant rejoint la liste d'attente s'il le souhaite. Fin du cas.\n6.a La banque refuse le paiement.\n6.a.1 Le système annule l'inscription et informe le participant. Fin du cas.",
      variants: ["Authentification en étape 1 : acceptable si elle n'est pas aussi en précondition."], avoid: "Deux « si » dans l'énoncé : deux alternatives." },
    { id: "q3", type: "dss", title: "Séquence système", pts: 4, concept: "dss", ask: "Établir le diagramme de séquence système de « S'inscrire à une session ».",
      crit: [K("p", "Trois participants", .75, "dss", "acteur", P(pt, "Participant", "actor"), P(/skillup|systeme|appli/, "SkillUp", "system"), P(/banque/, "Banque", "ext")), K("r", "Authentification", .5, "ref", "oubli", F.RF(/authentif/, "ref Authentification")), K("m", "Places, paiement, inscription", 1, "message", "oubli", M(/place|dispon|session/, "Vérifier les places"), M(/pay|autoris|accord|debit/, "Demander l'accord", null, /banque/), M(/enregistr|inscri/, "Enregistrer l'inscription"), M(/convoc/, "Envoyer la convocation", null, pt)), K("a", "Deux choix imbriqués", 1.5, "alt", "relation", FR("alt", "places disponibles / session complète", { re: /place|complet/ }), FR("alt", "paiement accepté / refusé", { re: /accept|refus/ }), FR("opt", "liste d'attente", { re: /attente/ })), nota(.25)],
      ref: C.seq(`P=Participant* ; S=SkillUp ; B=«Banque»
ref Authentification
P > S : Choisir une session
S : Vérifier les places
alt Places disponibles
S --> P : Afficher le prix
P > S : Saisir les données de la carte
S > B : Demander l'accord
B --> S : Réponse
alt Paiement accepté
S : Enregistrer l'inscription
S --> P : Envoyer la convocation
else Paiement refusé
S --> P : Informer de l'annulation
end
else Session complète
S --> P : Informer le participant
opt Liste d'attente souhaitée
P > S : Rejoindre la liste d'attente
end
end`), steps: "P,S,B,m1 : L'include du DCU devient un ref.\nm2,m3 : Le début, commun à tous.\nm4,m5,m6,m7,m8 : Il reste des places : on passe au paiement.\nm9,m10,m11,m12 : La réponse de la banque ouvre un second choix, à l'intérieur du premier.\nm13,m14,m15 : L'autre branche, avec l'option de la liste d'attente.",
      variants: ["Un alt à trois cas (complète, accepté, refusé) : non acceptable tel quel, car le paiement n'a lieu que s'il reste des places."], avoid: "Un choix qui dépend d'un autre se place à l'intérieur." },
    { id: "q4", type: "act", title: "Diagramme d'activités", pts: 4, concept: "bifurcation", ask: "Établir le diagramme d'activités de la fin de session, depuis la dernière séance jusqu'à la publication des résultats, avec des couloirs.",
      crit: [K("a", "Trois actions", 1, "action", "oubli", AC(/note/, "Saisir les notes"), AC(/attest/, "Préparer les attestations"), AC(/publi/, "Publier les résultats")), K("p", "Travail en parallèle, puis union", 1.5, "bifurcation", "relation", PA(/note/, /attest/, "notes et attestations"), AO(/attest/, /publi/, "attestations avant publication")), K("l", "Couloirs", 1, "couloir", "relation", F.LN(/note/, /formateur/, "formateur"), F.LN(/attest/, /respons/, "responsable"), F.LN(/publi/, /systeme|appli|skillup/, "système")), nota(.5)],
      ref: C.act(`i init @0,0
a act Terminer la dernière séance @0,1
f fork @0.5,2 w400
n act Saisir les notes @0,3
t act Préparer les attestations @1,3
j join @0.5,4 w400
p act Publier les résultats @2,5
e end @2,6
i > a > f
f > n > j
f > t > j
j > p > e`, ["Formateur", "Responsable", "Système"], { cw: 250 }), steps: "i,a : Le processus commence après la dernière séance.\nf,n,t : « Pendant que » : deux branches parallèles.\nj,p,e : « Lorsque les deux sont terminés » : union, puis publication.",
      variants: ["Commencer directement par la bifurcation : acceptable.", "L'agent d'entretien dans un couloir : non acceptable, il agit la veille."], avoid: "Cherche « pendant que » et « lorsque les deux »." },
    { id: "q5", type: "cls", title: "Diagramme de classes", pts: 4, concept: "classe", ask: "Établir le diagramme de classes.",
      crit: [K("c", "Classes et attributs", 1, "classe", "oubli", CL(fo, "Formation"), CL(ses, "Session"), CL(/formateur/, "Formateur"), CL(pt, "Participant"), AT(fo, /prix/, "prix"), AT(ses, /place/, "nombre de places")), K("m", "Multiplicités", 1.5, "multiplicite", "multiplicite", AS(fo, ses, "1", "1..*", "Formation organisée en Sessions", { t: ["assoc", "aggr", "comp"], w: "a" }), AS(/formateur/, ses, "1", ["0..*", "1..*"], "Formateur anime Session")), K("i", "Inscription sur le lien", 1.25, "clsassoc", "relation", CA(/inscri/, pt, ses, "Inscription, entre Participant et Session"), AT(/inscri/, /note/, "note", { lien: 1 }), AT(/inscri/, /date/, "date", { lien: 1 })), nota(.25)],
      ref: C.cls(`
Formation@0,0 | -titre : String ; -duree : int ; -prix : double
Session@1,0 | -dateDebut : Date ; -nbPlaces : int
Formateur@2,0 | -nom : String
Participant@1,1.8 | -nom : String ; -email : String
Inscription@0,0.95 | -date : Date ; -note : double
Formation 1 -- 1..* Session : organisée en
Session 0..* -- 1 Formateur : est animée par
Participant 0..* -- 0..* Session : s'inscrit <Inscription>`, { gx: 90, gy: 100 }), steps: "Formation,Session : Au moins une session par formation.\nFormateur : Un seul formateur par session.\nParticipant,Inscription : La date et la note appartiennent au couple.",
      variants: ["Composition entre Formation et Session : acceptable, une session n'a pas de sens sans sa formation.", "Classe mère Personne : acceptable.", "Responsable qui hérite de Formateur : acceptable, cohérent avec le DCU, mais aucune donnée ne le distingue."], avoid: "Tous les acteurs ne deviennent pas des classes : garde ceux dont on enregistre des données." }]
});

/* ===== Assurance automobile ===== */
const ass = A(/assure|client/, "Assuré"), ges = A(/gestionnaire/, "Gestionnaire"), exp = A(/expert/, "Expert"), decl = U(/declar/, "Déclarer un sinistre"), sin = /sinistre|declaration/, ctr = /contrat/, vh = /vehicule|voiture/;
add({
  id: "assurance", chs: [1, 2, 3], title: "Assurance automobile", min: 120, src: "Sujet original de la plateforme. Barème et durée proposés par la plateforme.",
  text: [["", "La compagnie AssurTun veut une application pour traiter les sinistres automobiles. Un sinistre est un dommage déclaré par un assuré."], ["", "Un assuré déclare un sinistre en ligne : il indique le contrat, la date et les circonstances. Toute déclaration exige une authentification. Il peut, s'il le souhaite, joindre des photos, une par une. Le système vérifie que le contrat est valide à la date du sinistre. S'il ne l'est pas, la déclaration est refusée. Sinon, le dossier est ouvert et le système consulte le fichier national des assurances, un système externe, pour vérifier les antécédents. L'assuré reçoit ensuite le numéro du dossier."], ["", "Un gestionnaire étudie le dossier. Si le montant estimé dépasse 2 000 dinars, un expert examine le véhicule et saisit son rapport dans l'application. Sinon, aucune expertise n'est faite. Dans tous les cas, le gestionnaire calcule l'indemnité. Puis le service financier effectue le virement et, en même temps, le système envoie un courrier à l'assuré. Le dossier est clôturé lorsque les deux sont faits. Le garagiste répare la voiture et remet sa facture papier à l'assuré."], ["", "Un assuré (numéro, nom) possède un ou plusieurs contrats. Un contrat (numéro, date de début, date de fin) appartient à un seul assuré et couvre un seul véhicule (immatriculation, marque). Il existe deux types de contrats : au tiers, avec un plafond, et tous risques, avec une franchise. Un sinistre concerne un seul contrat. Les photos d'un sinistre sont supprimées avec lui. Un sinistre donne lieu à un rapport d'expertise au maximum, rédigé par un seul expert."]],
  qs: [
    { id: "q1", type: "dcu", w: 1180, title: "Diagramme de cas d'utilisation", pts: 5, concept: "cas", ask: "Établir le diagramme de cas d'utilisation.",
      crit: [K("a", "Acteurs directs, sans le garagiste", 1.25, "acteur", "acteur", ass, ges, exp, NO(/garag/, "Garagiste", "Il remet une facture papier à l'assuré. Il n'utilise pas l'application.")), K("c", "Services", 1, "cas", "oubli", decl, U(/etudi|trait|indemn|dossier/, "Étudier le dossier"), U(/rapport|expert/, "Saisir le rapport d'expertise")), K("i", "Authentification obligatoire", .75, "include", "relation", R("include", decl, aut)), K("e", "Photos facultatives", .75, "extend", "relation", R("extend", U(/photo/, "Joindre des photos"), decl)), K("s", "Fichier national secondaire", .75, "principal", "acteur", Y(/fichier|national/, "Fichier national des assurances"), ANY("Fichier national sollicité en «secondary»", R("secondary", decl, Y(/fichier|national/, "Fichier national")), R("secondary", U(/antecedent|verif/, "Vérifier les antécédents"), Y(/fichier|national/, "Fichier national")))), { id: "nota", label: "Notation et frontière nommée", pts: .5, concept: "frontiere", cat: "notation", need: [NOTE] }],
      ref: C.dcu("Application AssurTun", `
a=Assuré*@L,1
g=Gestionnaire*@L,3.6
f=Service financier*@L,5.2
x=Expert*@R,3.6
n=«Fichier national des assurances»@R,1.4
d=Déclarer un sinistre@1,1
u=S'authentifier@2,0
p=Joindre des photos@2,1
v=Vérifier les antécédents@2,2
e=Étudier le dossier@1,3.2
c=Calculer l'indemnité@1,4.2
r=Saisir le rapport d'expertise@3,3.6
w=Effectuer le virement@1,5.2
a -- d
d i> u
p e> d
d i> v
v -s- n
g -- e
g -- c
x -- r
f -- w`, true), steps: "frame,a,d,u,p : Une déclaration, une obligation, une option.\nv,n : Le fichier national est un système externe, sollicité pendant la déclaration.\ng,e,c : Les deux services du gestionnaire.\nx,r : L'expert saisit lui-même son rapport : acteur direct.\nf,w : Le service financier agit aussi.",
      variants: ["Calculer l'indemnité comme étape d'Étudier le dossier : acceptable.", "Saisir le rapport qui étend Étudier le dossier : acceptable, il n'existe que pour les gros montants.", "Service financier absent : acceptable si tu considères que le virement se fait hors de l'application."], avoid: "Papier ou parole entre deux personnes : pas de relation avec le système." },
    { id: "q2", type: "desc", title: "Description textuelle", pts: 3, concept: "description", ask: "Donner la description textuelle du cas « Déclarer un sinistre ».", crit: DESC([.75, 1, .75, .5]),
      refText: "Cas d'utilisation : Déclarer un sinistre\nActeurs : Assuré (principal), Fichier national des assurances (secondaire)\nObjectif : ouvrir un dossier de sinistre\nPrécondition : l'assuré est authentifié\nPostcondition : le dossier est ouvert et son numéro est communiqué\n\nScénario nominal\n1. L'assuré demande à déclarer un sinistre.\n2. Le système affiche le formulaire.\n3. L'assuré indique le contrat, la date et les circonstances.\n4. Le système vérifie que le contrat est valide à cette date.\n5. Le système ouvre le dossier.\n6. Le système consulte le fichier national.\n7. Le fichier national renvoie les antécédents.\n8. Le système communique le numéro du dossier.\n\nScénarios alternatifs\n3.a L'assuré souhaite joindre des photos.\n3.a.1 L'assuré ajoute une photo. Il répète cette étape autant de fois qu'il le souhaite. Retour à l'étape 4.\n4.a Le contrat n'est pas valide à la date du sinistre.\n4.a.1 Le système refuse la déclaration et informe l'assuré. Fin du cas.",
      variants: ["Photos ajoutées après l'ouverture du dossier : acceptable, l'énoncé ne fixe pas le moment."], avoid: "Une option va dans les alternatives, avec un retour au nominal." },
    { id: "q3", type: "dss", title: "Séquence système", pts: 4, concept: "dss", ask: "Établir le diagramme de séquence système de « Déclarer un sinistre ».",
      crit: [K("p", "Assuré, système, fichier national", .75, "dss", "acteur", P(/assure/, "Assuré", "actor"), P(/assurtun|systeme|appli/, "AssurTun", "system"), P(/fichier|national/, "Fichier national", "ext")), K("r", "Authentification", .25, "ref", "oubli", F.RF(/authentif/, "ref Authentification")), K("m", "Déclaration, contrôle, consultation", 1.25, "message", "oubli", M(/contrat|date|circonst|declar/, "Indiquer contrat, date et circonstances", /assure/), M(/valid|verif/, "Vérifier la validité du contrat"), M(/antecedent|consult/, "Demander les antécédents", null, /fichier|national/), M(/numero|dossier/, "Communiquer le numéro", null, /assure/)), K("l", "Photos, une par une", .75, "loop", "relation", FR("loop", "pour chaque photo", { re: /photo/ })), K("a", "Contrat valide ou non", .75, "alt", "relation", FR("alt", "contrat valide / non valide", { re: /valid/ })), nota(.25)],
      ref: C.seq(`A=Assuré* ; S=AssurTun ; F=«Fichier national»
ref Authentification
A > S : Indiquer contrat, date et circonstances
loop pour chaque photo souhaitée
A > S : Joindre une photo
end
S : Vérifier la validité du contrat
alt Contrat valide
S : Ouvrir le dossier
S > F : Demander les antécédents
F --> S : Antécédents
S --> A : Communiquer le numéro du dossier
else Contrat non valide
S --> A : Refuser la déclaration
end`), steps: "A,S,F,m1,m2 : Le début est le même que dans la description.\nm3,m4 : Zéro, une ou plusieurs photos : loop suffit.\nm5,m6,m7,m8,m9,m10 : Contrat valide : ouverture, consultation, réponse.\nm11 : Refus.",
      variants: ["opt contenant un loop pour les photos : acceptable, un peu plus précis.", "Vérifier le contrat avant les photos : acceptable."], avoid: "« Une par une » annonce une répétition." },
    { id: "q4", type: "act", title: "Diagramme d'activités", pts: 4, concept: "activite", ask: "Établir le diagramme d'activités du traitement d'un dossier, de l'étude à la clôture. Les couloirs sont facultatifs.",
      crit: [K("a", "Actions", 1, "action", "oubli", AC(/etudi/, "Étudier le dossier"), AC(/expert|examin|rapport/, "Examiner le véhicule"), AC(/indemn|calcul/, "Calculer l'indemnité"), AC(/virement/, "Effectuer le virement"), AC(/courrier/, "Envoyer le courrier"), AC(/clotur/, "Clôturer le dossier")), K("d", "Décision sur le montant", 1, "decision", "relation", DE(/2 ?000|montant|depass/, "montant supérieur à 2 000 dinars ?")), K("f", "L'indemnité est calculée dans tous les cas", .5, "fusion", "relation", AO(/expert|examin|rapport/, /indemn|calcul/, "expertise, puis indemnité")), K("p", "Virement et courrier en parallèle", 1, "bifurcation", "relation", PA(/virement/, /courrier/, "virement et courrier")), nota(.5)],
      ref: C.act(`i init @1,0
a act Étudier le dossier @1,1
d dec Montant > 2 000 dinars ? @1,2.1
x act Examiner le véhicule @2.1,2.1
r act Saisir le rapport @2.1,3.2
m merge @1,3.2
c act Calculer l'indemnité @1,4.1
f fork @1,5 w420
v act Effectuer le virement @0.4,5.9
l act Envoyer le courrier @1.6,5.9
j join @1,6.8 w420
k act Clôturer le dossier @1,7.6
e end @1,8.6
i > a > d
d > x [Oui]
x > r > m
d > m [Non]
m > c > f
f > v > j
f > l > j
j > k > e`), steps: "i,a,d : Le montant décide de l'expertise.\nx,r : L'expert intervient seulement au-dessus de 2 000 dinars.\nm,c : « Dans tous les cas » : fusion, puis calcul.\nf,v,l : « En même temps » : bifurcation.\nj,k,e : « Lorsque les deux sont faits » : union, puis clôture.",
      variants: ["Quatre couloirs (Gestionnaire, Expert, Service financier, Système) : acceptable et plus complet."], avoid: "« Dans tous les cas » après un choix annonce une fusion." },
    { id: "q5", type: "cls", w: 1180, title: "Diagramme de classes", pts: 4, concept: "classe", ask: "Établir le diagramme de classes.",
      crit: [K("c", "Classes", .75, "classe", "oubli", CL(/assure/, "Assure"), CL(/^contrat$|^contrat(?!.*(tiers|risque))/, "Contrat"), CL(vh, "Vehicule"), CL(sin, "Sinistre"), CL(/photo/, "Photo"), CL(/rapport|expertise/, "RapportExpertise")), K("h", "Deux types de contrats", 1, "heritcls", "relation", GE(/tiers/, /^contrat(?!.*(tiers|risque))/, "ContratTiers hérite de Contrat"), GE(/risque/, /^contrat(?!.*(tiers|risque))/, "ContratTousRisques hérite de Contrat"), AT(/risque/, /franchise/, "franchise")), K("k", "Photos composées", .75, "composition", "relation", AS(sin, /photo/, "1", "0..*", "Sinistre composé de Photos", { t: ["comp"], w: "a" })), K("m", "Multiplicités", 1.25, "multiplicite", "multiplicite", AS(/assure/, /^contrat(?!.*(tiers|risque))/, "1", "1..*", "Assuré possède Contrats"), AS(sin, /^contrat(?!.*(tiers|risque))/, "0..*", "1", "Sinistre concerne Contrat"), AS(sin, /rapport|expertise/, "1", "0..1", "Sinistre et Rapport")), nota(.25)],
      ref: C.cls(`
Assure@0,0 | -numero : String ; -nom : String
Contrat@1,0 | #numero : String ; #dateDebut : Date ; #dateFin : Date
Vehicule@2,0 | -immatriculation : String ; -marque : String
ContratTiers@0,1 | -plafond : double
ContratTousRisques@1,1 | -franchise : double
Sinistre@2,1 | -numeroDossier : String ; -date : Date ; -circonstances : String ; -montantEstime : double
Photo@3,1 | -fichier : String
RapportExpertise@2,2 | -date : Date ; -conclusion : String
Expert@3,2 | -nom : String
Assure 1 -- 1..* Contrat : possède
Contrat 0..* -- 1 Vehicule : couvre
ContratTiers --|> Contrat
ContratTousRisques --|> Contrat
Sinistre 0..* -- 1 Contrat : concerne
Sinistre 1 *-- 0..* Photo
Sinistre 1 -- 0..1 RapportExpertise : donne lieu à
RapportExpertise 0..* -- 1 Expert : rédigé par`, { gx: 90, gy: 90 }), steps: "Assure,Contrat,Vehicule : Un seul assuré et un seul véhicule par contrat.\nContratTiers,ContratTousRisques : Deux types, chacun avec une donnée propre : héritage.\nSinistre : Un sinistre concerne un seul contrat.\nPhoto : « Supprimées avec lui » : composition.\nRapportExpertise,Expert : « Au maximum » : 0..1.",
      variants: ["Véhicule couvert par un seul contrat (1) : acceptable, l'énoncé ne le précise pas.", "Une énumération pour le type de contrat : moins bon, plafond et franchise seraient parfois vides."], avoid: "Après le dessin, vérifie chaque nombre du texte : un seul, plusieurs, au maximum." }]
});

/* ===== Festival multi-sites, avec conception ===== */
const fes = A(/festivalier|client|spectateur/, "Festivalier"), org = A(/organisateur/, "Organisateur"), ach = U(/achet|acheter|pass/, "Acheter un pass"), sit = /site/, cc = /concert/, ps = /pass$|^pass|:pass/, art = /artiste/;
add({
  id: "festival", chs: [1, 2, 3, 4], title: "Festival multi-sites", min: 120, src: "Sujet original de la plateforme. Il va jusqu'au chapitre 4. Barème et durée proposés par la plateforme.",
  text: [["", "Le festival Carthage en Musique se déroule sur plusieurs sites. Il veut une application de vente et de contrôle des pass."], ["", "Un festivalier consulte le programme. Il achète un pass pour un ou plusieurs concerts. Tout achat exige une authentification et un paiement confirmé par la banque. Le festivalier peut payer par carte ou par portefeuille électronique. Après l'achat, il peut, s'il le souhaite, partager son programme avec un ami."], ["", "À l'entrée de chaque site, un portique lit le code du pass et interroge l'application. Si le pass est valide pour ce concert et n'a pas encore été utilisé, l'entrée est enregistrée et le portique s'ouvre. Sinon, le portique affiche un refus. Un organisateur gère les concerts (ajout, modification, annulation). Les agents de sécurité surveillent la foule."], ["", "Un site a un nom et une capacité. Un concert a un titre, une date et une heure. Il a lieu sur un seul site, qui accueille plusieurs concerts. Un ou plusieurs artistes jouent dans un concert, et un artiste peut jouer dans plusieurs concerts. Pour chaque participation, on garde le cachet de l'artiste. Un pass a un code, une date d'achat et un prix total calculé. Il appartient à un seul festivalier et donne accès à un ou plusieurs concerts. Pour chaque concert d'un pass, on garde l'information « utilisé » ou non."], ["Opération étudiée en conception", "validerEntree(code, concert). Un contrôleur ControleurEntree reçoit la demande du portique. Il retrouve le pass dans le registre des pass. Le pass sait s'il donne accès au concert et s'il a déjà été utilisé. Postconditions en cas de succès : le concert est marqué comme utilisé pour ce pass, et une entrée est créée avec l'heure du passage. Le service de statistiques est prévenu, sans attendre sa réponse."]],
  qs: [
    { id: "q1", type: "dcu", w: 1180, title: "Diagramme de cas d'utilisation", pts: 5, concept: "cas", ask: "Établir le diagramme de cas d'utilisation.",
      crit: [K("a", "Acteurs, dont le portique, sans les agents de sécurité", 1.25, "acteur", "acteur", fes, org, Y(/portique/, "Portique"), NO(/securite/, "Agents de sécurité", "Ils surveillent la foule, sans utiliser l'application.")), K("c", "Services", 1, "cas", "oubli", U(/programme(?!.*partag)|consult/, "Consulter le programme"), ach, U(/entree|valider.*pass|control/, "Valider une entrée"), U(/gerer/, "Gérer les concerts"), R("assoc", Y(/portique/, "Portique"), U(/entree|valider.*pass|control/, "Valider une entrée"))), K("i", "Authentification et paiement obligatoires", 1, "include", "relation", R("include", ach, aut), R("include", ach, U(/^(?!.*par ).*(pay|regl)/, "Payer"))), K("g", "Façons de payer, partage facultatif", 1.25, "gencas", "relation", ANY("Carte et portefeuille en généralisation", [R("gen", U(/carte/, "Payer par carte"), U(/^(?!.*par ).*(pay|regl)|achet/, "Payer")), R("gen", U(/portefeuille/, "Payer par portefeuille"), U(/^(?!.*par ).*(pay|regl)|achet/, "Payer"))]), R("extend", U(/partag/, "Partager son programme"), ach)), { id: "nota", label: "Notation et frontière nommée", pts: .5, concept: "frontiere", cat: "notation", need: [NOTE] }],
      ref: C.dcu("Application Carthage en Musique", `
f=Festivalier*@L,1.4
o=Organisateur*@L,5
b=«Banque»@R,1.4
q=«Portique»@R,3.8
c=Consulter le programme@1,0
a=Acheter un pass@1,1.6
u=S'authentifier@2,0.4
p=Payer@2,1.4
p1=Payer par carte@3,0.4
p2=Payer par portefeuille@3,2.4
s=Partager son programme@1,2.9
e=Valider une entrée@3,3.8
g=Gérer les concerts@1,5
g1=Ajouter un concert@2,4
g2=Modifier un concert@2,5
g3=Annuler un concert@2,6
f -- c
f -- a
a i> u
a i> p
p1 |> p
p2 |> p
p -s- b
s e> a
q -- e
o -- g
g1 |> g
g2 |> g
g3 |> g`, true), steps: "frame,f,c,a,u,p : « Tout achat exige » deux choses : deux includes.\np1,p2,b : Deux façons de payer. La banque confirme : «secondary».\ns : « S'il le souhaite » : extend.\nq,e : Le portique interroge lui-même l'application : acteur principal, matériel.\no,g,g1,g2,g3 : Convention de la prof pour « Gérer ».",
      variants: ["Festivalier acteur principal de Valider une entrée : non acceptable, c'est le portique qui communique avec l'application."], avoid: "Cherche les machines autant que les personnes." },
    { id: "q2", type: "dss", title: "Séquence système", pts: 3, concept: "dss", ask: "Établir le diagramme de séquence système de « Valider une entrée ».",
      crit: [K("p", "Portique et application", .75, "dss", "acteur", P(/portique/, "Portique"), P(/^(?!.*portique).*(appli|systeme|carthage)/, "Application", "system")), K("m", "Demande, contrôle, enregistrement", 1, "message", "oubli", M(/valider|code|pass|entree/, "validerEntree(code, concert)", /portique/), M(/enregistr|creer|marquer/, "Enregistrer l'entrée"), M(/autoris|ouvr|accept|valide/, "Autoriser l'entrée", null, /portique/)), K("a", "Deux cas", 1, "alt", "relation", FR("alt", "pass valide / non valide", { re: /valide|utilis/ })), nota(.25)],
      ref: C.seq(`P=«Portique» ; S=Application
P > S : validerEntree(code, concert)
S : Contrôler le pass
alt Pass valide et non utilisé
S : Enregistrer l'entrée
S --> P : Autoriser l'ouverture
else Pass non valide ou déjà utilisé
S --> P : Refuser l'entrée
end`), steps: "P,S,m1 : Le portique est l'acteur principal : il commence, à gauche.\nm2 : Le contrôle est interne.\nm3,m4,m5 : L'entrée est enregistrée avant l'ouverture.\nm6 : Le refus.",
      variants: ["Portique dessiné en acteur humain : non conforme, c'est un matériel."], avoid: "Un acteur principal n'est pas toujours humain." },
    { id: "q3", type: "cls", w: 1180, title: "Diagramme de classes", pts: 5, concept: "classe", ask: "Établir le diagramme de classes.",
      crit: [K("c", "Classes et attribut calculé", 1.25, "classe", "oubli", CL(sit, "Site"), CL(cc, "Concert"), CL(art, "Artiste"), CL(ps, "Pass"), CL(/festivalier|client/, "Festivalier"), AT(ps, /prix|total/, "prix total", { der: 1 })), K("m", "Multiplicités", 1.25, "multiplicite", "multiplicite", AS(sit, cc, "1", ["0..*", "1..*"], "Site accueille Concerts", { t: ["assoc", "aggr"], w: "a" }), AS(/festivalier|client/, ps, "1", ["0..*", "1..*"], "Festivalier possède Pass")), K("a", "Cachet sur la participation", 1.25, "clsassoc", "relation", CA(/particip|prestation|cachet/, art, cc, "Participation, entre Artiste et Concert"), AT(/particip|prestation|cachet/, /cachet|montant/, "cachet", { lien: 1 })), K("u", "« Utilisé » sur le lien entre pass et concert", 1, "clsassoc", "relation", CA(/acces|entree|ligne|valid/, ps, cc, "Acces, entre Pass et Concert"), AT(/acces|entree|ligne|valid/, /utilis/, "utilisé", { lien: 1 })), nota(.25)],
      ref: C.cls(`
Festivalier@0,0 | -nom : String ; -email : String
Pass@1,0 | -code : String ; -dateAchat : Date ; -/prixTotal : double | +donneAcces(c : Concert) : boolean
Concert@3,0 | -titre : String ; -date : Date ; -heure : Time ; -prix : double
Acces@2,0.95 | -utilise : boolean | +marquerUtilise()
Site@4,0 | -nom : String ; -capacite : int
Artiste@3,2 | -nom : String
Participation@4,1 | -cachet : double
Festivalier 1 -- 0..* Pass : possède
Pass 0..* -- 1..* Concert : donne accès à <Acces>
Concert 0..* -- 1 Site : a lieu sur
Artiste 1..* -- 0..* Concert : joue dans <Participation>`, { gx: 80, gy: 90 }), steps: "Festivalier,Pass : Un pass appartient à une seule personne. Son prix est calculé.\nConcert,Acces : « Pour chaque concert d'un pass » : une donnée du couple.\nSite : Un seul site par concert.\nArtiste,Participation : « Pour chaque participation, le cachet » : encore une donnée du couple.",
      variants: ["Accès et Participation en classes normales : acceptable, avec 1 du côté des deux classes reliées.", "Un seul booléen « utilisé » dans Pass : non acceptable, le pass vaut pour plusieurs concerts."], avoid: "Souligne chaque « pour chaque » : il y en a deux." },
    { id: "q4", type: "dso", title: "Séquence objet", pts: 5, concept: "dso", ask: "Établir le diagramme de séquence objet de validerEntree(code, concert).",
      crit: [K("p", "Portique et objets internes", 1, "objetvie", "oubli", P(/portique/, "Portique"), P(/control/, ":ControleurEntree", "object"), P(/registre/, ":RegistrePass", "object"), P(/^(?!.*registre).*pass/, "p:Pass", "object")), K("e", "Même opération qu'en analyse", .5, "contrat", "incoherence", M(/validerentree|entree/, "validerEntree(code, concert)", /portique/, /control/)), K("r", "Retrouver le pass, puis l'interroger", 1, "operation", "oubli", M(/cherch|trouv|get/, "chercherPass(code)", null, /registre/), M(/valide|acces|utilis/, "estValide(concert)", null, /^(?!.*registre).*pass/)), K("a", "Deux cas", .5, "fragobj", "relation", FR("alt", "valide / non valide", { re: /valide|ok|utilis/ })), K("c", "Marquer et créer l'entrée", 1, "creation", "relation", M(/marquer|utilis/, "marquerUtilise(concert)"), F.CR(/entree/, "e:Entree")), K("n", "Statistiques prévenues sans attendre", .75, "asynchrone", "notation", M(/notif|preven|stat|enregistr/, "notifier(e)", null, /stat/, { t: ["async"], c: "asynchrone" })), nota(.25)],
      ref: C.seq(`P=«Portique» ; k=:ControleurEntree ; r=:RegistrePass ; p=p:Pass ; e=e:Entree ; s=:ServiceStatistiques
P > k : validerEntree(code, concert)
k > r : chercherPass(code)
r --> k : p : Pass
k > p : estValide(concert)
p --> k : ok : boolean
alt valide et non utilisé
k > p : marquerUtilise(concert)
k create e : (p, concert, heure)
k ->> s : notifier(e)
k --> P : Autoriser l'ouverture
else non valide ou déjà utilisé
k --> P : Refuser l'entrée
end`, "dso"), steps: "P,k,m1 : La même opération qu'à la question 2.\nr,m2,m3 : Le registre retrouve le pass.\np,m4,m5 : Le pass répond : il possède l'information.\nm6,m7,m8,e : Deux postconditions, deux messages.\ns,m9 : « Sans attendre » : asynchrone.\nm10,m11 : La réponse au portique.",
      variants: ["Pass introuvable traité dans un alt supplémentaire : acceptable, et très prudent.", "Entrée créée par le pass : acceptable."], avoid: "Relis les postconditions : chacune doit avoir son message." },
    { id: "q5", type: "text", title: "Cohérence", pts: 2, concept: "coherence", ask: "Cite deux éléments qui doivent être identiques entre ta séquence objet et tes autres diagrammes. Pour chacun, dis dans quel diagramme on le retrouve et ce qui se passerait s'il était différent.", crit: [T("a", "Premier élément, avec sa conséquence", 1, "coherence", "justification"), T("b", "Second élément, avec sa conséquence", 1, "coherence", "justification")],
      refText: "L'opération validerEntree(code, concert) est la même que dans la séquence système. Avec un autre nom, on ne saurait plus que la conception réalise la demande du portique.\n\nLa classe Pass est la même que dans le diagramme de classes, et elle doit posséder les méthodes estValide et marquerUtilise. Sinon, l'objet p recevrait des messages que sa classe ne sait pas exécuter.",
      variants: ["Autres réponses acceptables : le portique, déjà acteur du DCU ; les deux cas du alt ; l'entrée créée, qui doit exister comme classe."], avoid: "Garde cinq minutes à la fin de l'examen pour ce contrôle." }]
});

C.examOrder = ["forma", "formation", "assurance", "digiloc5", "festival"];
C.exams.sort((a, b) => C.examOrder.indexOf(a.id) - C.examOrder.indexOf(b.id));
C.caseById = id => C.cases.concat(C.exams, C.oldExams).find(c => c.id === id);
