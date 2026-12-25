/* Exercices et cas officiels des supports. Énoncés de la prof, corrections alignées sur ses corrigés quand ils existent. */
import { C } from "../coo.js";

const { A, S, U, R, NO, ANY, NOTE, DESC } = C.kit, F = C.F, Y = (re, n) => ({ k: "system", re, n });
const nota = (pts, concept) => ({ id: "nota", label: "Notation du cours respectée", pts, concept, cat: "notation", need: [NOTE] });
const K = (id, label, pts, concept, cat, ...need) => ({ id, label, pts, concept, cat, need });
const T = (id, label, pts, concept, cat) => ({ id, label, pts, concept, cat });
const st = (m, t) => C.dg.steps(m, t);
const off = o => { o.qs.forEach(q => { if (typeof q.steps === "string") q.steps = st(q.ref, q.steps); }); o.off = true; C.cases.push(o); return o; };

/* ===== TD1 ===== */
const aut = U(/authentif|connect|identif/, "S'authentifier");
off({
  id: "td1-1", ch: 1, title: "La clinique", level: 2, lname: "Officiel", min: 35, src: "TD1, étude de cas 1. Solution d'après le corrigé de la prof. Le barème est proposé par la plateforme.",
  blurb: "Le premier exercice du TD1. Beaucoup d'obligations et d'options à distinguer.",
  text: [["", "Une clinique souhaite informatiser la gestion de ses consultations, de ses actes médicaux et du suivi de ses patients à travers un nouveau système d'information."], ["", "Les patients doivent pouvoir consulter en ligne le planning des médecins disponibles afin de réserver ou d'annuler un rendez-vous. Pour valider toute réservation, le système exige obligatoirement l'authentification préalable du patient, qui a également la possibilité, s'il le souhaite, de demander à recevoir une notification de confirmation par SMS. Lors de la venue du patient à la clinique, le secrétaire enregistre son arrivée puis édite la facture correspondant à la consultation, cette édition nécessitant elle aussi une authentification obligatoire sur le système."], ["", "De son côté, le médecin consulte son planning quotidien et saisit le compte-rendu médical de chaque séance. Au cours de cette saisie, il a la possibilité d'émettre une ordonnance électronique."], ["", "Enfin, le système distingue deux types de praticiens : les médecins généralistes et les médecins spécialistes. Ces derniers disposent de toutes les fonctionnalités des médecins généralistes, mais bénéficient d'une prérogative supplémentaire leur permettant de prescrire des examens complémentaires (tels que des radiologies ou des analyses biologiques)."]],
  qs: [
    { id: "q1", type: "text", title: "Acteurs et cas d'utilisation", pts: 5, concept: "acteur", ask: "Identifier les acteurs et les cas d'utilisation. Écris une ligne par acteur, avec ses services.",
      crit: [T("a", "Quatre acteurs principaux : Patient, Secrétaire, Médecin généraliste, Médecin spécialiste", 2, "acteur", "acteur"), T("c", "Services rattachés au bon acteur", 3, "cas", "oubli")],
      hints: ["Souligne chaque personne qui agit sur le système.", "Un acteur est externe et direct. Le même texte cite deux types de médecins.", "Début : Patient : consulter le planning, réserver, annuler…"],
      refText: "Patient : consulter le planning des médecins disponibles, réserver un rendez-vous, annuler un rendez-vous, s'authentifier, demander une notification par SMS.\nSecrétaire : enregistrer l'arrivée du patient, éditer la facture.\nMédecin généraliste : consulter son planning quotidien, saisir le compte-rendu, émettre une ordonnance.\nMédecin spécialiste : tout ce que fait le généraliste, et prescrire des examens complémentaires.",
      variants: ["Ajouter le service SMS comme acteur secondaire : acceptable, le diagramme de la prof le fait."], avoid: "Fais toujours ce tableau avant de dessiner." },
    { id: "q2", type: "dcu", w: 1180, title: "Diagramme de cas d'utilisation", pts: 15, concept: "cas", ask: "Élaborer le diagramme de cas d'utilisation.",
      crit: [
        K("act", "Les quatre acteurs", 2, "acteur", "acteur", A(/patient/, "Patient"), A(/secretaire/, "Secrétaire"), A(/generaliste/, "Médecin généraliste"), A(/specialiste/, "Médecin spécialiste")),
        K("cas", "Services du patient", 3, "cas", "oubli", U(/consult.*planning(?!.*quotid)/, "Consulter le planning"), U(/^(?!.*(valid|annul)).*(reserv|rendez|rdv)/, "Réserver un rendez-vous"), U(/annul/, "Annuler un rendez-vous"), U(/sms|notif/, "Demander une notification SMS")),
        K("inc", "Authentification obligatoire", 3, "include", "relation", ANY("La réservation, ou sa validation, inclut S'authentifier", R("include", U(/reserv|rendez/, "Réserver"), aut)), R("include", U(/factur/, "Éditer la facture"), aut)),
        K("ext", "Options : SMS et ordonnance", 3, "extend", "relation", R("extend", U(/sms|notif/, "Demander une notification SMS"), U(/reserv|rendez/, "la réservation")), R("extend", U(/ordonnance/, "Émettre une ordonnance"), U(/compte.?rendu/, "Saisir le compte-rendu"))),
        K("her", "Le spécialiste hérite du généraliste", 2, "heritage", "relation", R("gen", A(/specialiste/, "Médecin spécialiste"), A(/generaliste/, "Médecin généraliste")), R("assoc", A(/specialiste/, "Médecin spécialiste"), U(/examen/, "Prescrire des examens"))),
        K("sec", "Services du secrétaire et du médecin", 1, "cas", "oubli", U(/enregistr|arrivee/, "Enregistrer le patient"), U(/factur/, "Éditer la facture"), U(/quotidien|son planning/, "Consulter son planning quotidien")), nota(1, "frontiere")],
      hints: ["Encadre « exige obligatoirement », « s'il le souhaite », « a la possibilité », « toutes les fonctionnalités de ».", "Deux de ces expressions donnent un include, deux un extend, une un héritage.", "Commence par le médecin : généraliste à gauche, spécialiste qui pointe vers lui."],
      ref: C.dcu("Système de la clinique", `
p=Patient*@L,1
s=Secrétaire*@L,4
g=Médecin généraliste*@L,5.8
x=Médecin spécialiste*@L,7.4
q=«Service SMS»@R,2.6
c=Consulter le planning@1,1
r=Réserver un rendez-vous@2,0
a=Annuler un rendez-vous@2,1
v=Valider la réservation@3,1
o=Demander une notification SMS@3,2.6
u=S'authentifier@2,3
e=Enregistrer le patient@1,3.6
f=Éditer la facture@2,4.2
j=Consulter son planning quotidien@1,5.2
m=Saisir le compte-rendu@1,6.3
d=Émettre une ordonnance@2,6.3
z=Prescrire des examens@1,7.4
p -- c
r e> c
a e> c
v i> r
v i> u
o e> v
o -s- q
s -- e
e i> f
f i> u
g -- j
g -- m
d e> m
x |> g
x -- z`, true),
      steps: "frame,p,c : Le patient commence par consulter le planning.\nr,a : La prof fait de Réserver et d'Annuler des extensions de la consultation : on peut consulter sans réserver.\nv,u : « Pour valider toute réservation, le système exige » : deux includes.\no,q : « S'il le souhaite » : extend. Le SMS passe par un service externe, donc «secondary».\ns,e,f : Le secrétaire enregistre l'arrivée, puis édite la facture. L'authentification est obligatoire.\ng,j,m,d : L'ordonnance est une possibilité pendant la saisie : extend.\nx,z : « Toutes les fonctionnalités de » : héritage, et un service en plus.",
      variants: ["Patient relié directement à Réserver et Annuler, avec Réserver qui inclut S'authentifier : acceptable et plus simple. Le corrigé de la prof passe par Consulter le planning.", "Enregistrer et Éditer reliés séparément au secrétaire : acceptable. La prof utilise un include entre les deux.", "Sans acteur Service SMS : acceptable, l'énoncé ne le nomme pas.", "Un acteur Médecin général, avec deux spécialisations : acceptable seulement si le spécialiste a aussi tous les droits du généraliste."], avoid: "Vérifie le sens de l'héritage : celui qui a le plus de droits porte la flèche." }]
});

const mem = A(/membre/, "Membre"), adm = A(/admin/, "Administrateur"), net = A(/internaute/, "Internaute"), pubc = U(/^(?!.*(valid|refus|select|choisir)).*publi/, "Publier du contenu"), ami = U(/gerer.*ami/, "Gérer ses amis");
off({
  id: "td1-2", ch: 1, title: "Le réseau social", level: 3, lname: "Officiel", min: 50, src: "TD1, étude de cas 2. Solution d'après le corrigé de la prof. Le barème est proposé par la plateforme.",
  blurb: "Un cas avec « Gérer », des étapes nommées, et une description textuelle complète.",
  text: [["", "Une société désire développer une application Web qui permet aux membres inscrits de créer un réseau d'amis et d'échanger des contenus."], ["", "Un internaute a la possibilité de consulter la rubrique « Aide » de l'application. Il peut également s'inscrire. Une notification automatique est alors envoyée à l'administrateur qui valide l'inscription de l'internaute. Ainsi l'internaute devient membre. Un membre doit s'authentifier pour réaliser différentes opérations. Tout comme l'internaute, un membre a la possibilité de consulter la rubrique « Aide » de l'application. Il effectue la gestion de ses amis en traitant les demandes d'ajout à sa liste d'amis, en invitant un membre à être son ami ou encore en retirant un ami de sa liste d'amis. Un membre peut également chercher un autre membre."], ["", "Finalement, un membre a la possibilité de publier du contenu. Pour cela, un membre doit d'abord choisir le contenu à publier. Il sélectionne ensuite la publication. Le système envoie alors une demande de validation à l'administrateur. Une fois la publication acceptée, le membre peut s'il le souhaite identifier un ami. Dans le cas où le membre publie du contenu non conforme au règlement l'administrateur refuse la publication."]],
  qs: [
    { id: "q1", type: "dcu", w: 1180, title: "Diagramme de cas d'utilisation", pts: 12, concept: "cas", ask: "Élaborer le diagramme de cas d'utilisation.",
      crit: [
        K("act", "Trois acteurs", 2, "acteur", "acteur", net, mem, adm),
        K("int", "Aide et inscription", 2, "cas", "oubli", U(/aide/, "Consulter l'aide"), U(/^(?!.*valid).*inscri/, "S'inscrire"), U(/valid.*inscri/, "Valider l'inscription"), R("assoc", adm, U(/valid.*inscri/, "Valider l'inscription"))),
        K("ami", "Gestion des amis par généralisation", 2.5, "gencas", "relation", ami, R("gen", U(/demande.*(ami|ajout)|traiter/, "Traiter les demandes"), ami), R("gen", U(/invit/, "Inviter un membre"), ami), R("gen", U(/retir|supprim/, "Retirer un ami"), ami)),
        K("pub", "Publication et décision de l'administrateur", 2.5, "cas", "oubli", pubc, R("assoc", mem, pubc), U(/(valid|refus|accept).*publi/, "Valider ou refuser la publication"), U(/(cherch|recherch).*membre/, "Rechercher un membre")),
        K("rel", "Authentification obligatoire, identification facultative", 2, "include", "relation", R("include", pubc, aut), R("extend", U(/identifier un ami|identif.*ami|tag/, "Identifier un ami"), pubc)), nota(1, "frontiere")],
      hints: ["Le mot « gestion » a une convention dans le cours.", "Gérer est un cas général. Chaque opération est une façon de gérer.", "Traiter, Inviter, Retirer : trois triangles vers Gérer ses amis."],
      ref: C.dcu("Application réseau social", `
i=Internaute*@L,0.4
m=Membre*@L,4
a=Administrateur*@R,3.4
h=Consulter l'aide@1,0
s=S'inscrire@1,1
vi=Valider l'inscription@3,1
g=Gérer ses amis@1,2.2
g1=Traiter les demandes d'ajout@2,1
g2=Inviter un membre@2,1.9
g3=Retirer un ami@2,2.8
r=Rechercher un membre@1,3.4
p=Publier du contenu@1,5
u=S'authentifier@2,3.8
c1=Choisir le contenu@2,4.7
c2=Sélectionner la publication@2,5.6
c3=Envoyer une demande de validation@2,6.5
d=Valider ou refuser la publication@3,5
k=Identifier un ami@1,6.4
i -- h
i -- s
m -- h
a -- vi
m -- g
g1 |> g
g2 |> g
g3 |> g
m -- r
m -- p
p i> u
p i> c1
p i> c2
p i> c3
p i> d
a -- d
k e> p`, true),
      steps: "frame,i,h,s : L'internaute a deux services.\na,vi : L'inscription est validée par l'administrateur, directement dans l'application.\nm,g,g1,g2,g3 : « La gestion de ses amis en… » : convention de la prof, généralisation vers Gérer.\nr : Un service indépendant. La prof le relie aussi à la gestion des amis.\np,u,c1,c2,c3,d : Le corrigé montre les étapes obligatoires de la publication sous forme de cas inclus.\nk : « S'il le souhaite » : extend.",
      variants: ["Choisir le contenu, Sélectionner et Envoyer la demande laissés dans la description textuelle : acceptable, et plus proche de la définition d'un cas complet. Le corrigé de la prof les montre comme cas inclus.", "Membre qui hérite d'Internaute : à discuter. Le membre consulte l'aide, mais il ne s'inscrit plus. Deux associations vers l'aide évitent le problème.", "Gérer ses amis inclut S'authentifier : acceptable, « doit s'authentifier pour réaliser différentes opérations »."], avoid: "Quand un cas détaillé rend le dessin illisible, garde le service et déplace les étapes dans la description." },
    { id: "q2", type: "desc", title: "Publier du contenu", pts: 8, concept: "description", ask: "Décrire textuellement le cas d'utilisation « Publier du contenu ».", crit: DESC([2, 3, 2, 1]),
      hints: ["Deux fins sont possibles après l'examen par l'administrateur.", "Le nominal raconte l'acceptation. Le refus est une alternative rattachée à cette étape.", "Étape 1 : Le membre choisit l'option « Publier du contenu »."],
      refText: "Cas d'utilisation : Publier du contenu\nActeurs : Membre, Administrateur\nPrécondition : le membre est authentifié\nPostcondition : le contenu est publié si la publication est acceptée par l'administrateur\nObjectif : permettre à un membre de publier un contenu sur l'application\n\nScénario nominal\n1. Le membre choisit l'option « Publier du contenu ».\n2. Le système permet au membre de choisir le contenu à publier.\n3. Le membre sélectionne la publication qu'il souhaite publier.\n4. Le système envoie une demande de validation à l'administrateur.\n5. L'administrateur examine la publication et l'accepte.\n6. Le système valide la publication et la rend disponible.\n7. Le membre peut, s'il le souhaite, identifier un ami dans la publication.\n8. Le système confirme la publication.\n\nScénarios alternatifs\n5.a Le contenu n'est pas conforme au règlement : l'administrateur refuse la publication.\n5.a.1 Le système informe le membre du refus. Le contenu n'est pas publié.\n7.a Le membre ne souhaite identifier aucun ami : la publication se termine sans identification.",
      variants: ["Placer l'identification d'un ami dans les alternatives : acceptable, c'est facultatif."], avoid: "Écris l'acteur en premier dans chaque étape : « Le membre… », « Le système… »." }]
});

const ele = A(/electeur/, "Électeur"), scr = A(/scrutateur/, "Scrutateur"), val = Y(/validation|externe/, "Système de validation externe"), vote = U(/^(?!.*(resultat|recup)).*(enregistr|effectu|voter).*(vote)?/, "Enregistrer le vote"), gp = U(/gerer/, "Gérer les partis politiques");
const voteText = [["", "L'Instance Supérieure Indépendante pour les Élections (ISIE) désire informatiser la gestion des votes et des partis politiques. Avant le jour des élections, un administrateur effectue la gestion des partis politiques qui prendront part aux élections. Il a la possibilité de consulter la liste des partis, ajouter un nouveau parti politique autorisé, supprimer un parti existant ou modifier des informations sur un parti (nom du parti, date de création, etc.)."], ["", "Le jour même des élections, l'électeur se rend à un bureau de vote électronique situé dans son arrondissement pour enregistrer son vote. L'appareil de vote automatique, qui fait partie de notre système, offre à l'électeur la possibilité de consulter la liste des partis politiques inscrits dans sa ville. Le processus de vote commence lorsque l'électeur s'authentifie en introduisant sa carte d'électeur qui comporte un numéro d'identification unique. Cette carte est validée par un système de validation externe pour s'assurer que chaque carte n'est utilisée qu'une seule fois. En effet, si la carte est non valide, le système la bloque et l'électeur ne peut plus poursuivre la procédure de vote. Sinon, lorsque la carte est validée, l'appareil de vote se déverrouille pour permettre à l'électeur de choisir son parti politique préféré. Pour cela, l'électeur remplit un bulletin remis par un employé d'élection, puis insère le bulletin dans le lecteur de l'appareil de vote. Ce vote est alors enregistré."], ["", "Après la fermeture des bureaux de vote, les scrutateurs utilisent le système pour comptabiliser les votes. Le scrutateur a la possibilité de récupérer les résultats du vote. La récupération des résultats se fait par ville ou par parti. Le scrutateur peut s'il le souhaite choisir d'imprimer les résultats obtenus."]];
off({
  id: "td1-3", ch: 1, title: "Les élections de l'ISIE", level: 3, lname: "Officiel", min: 50, src: "TD1, étude de cas 3. Solution d'après le corrigé de la prof. Le barème est proposé par la plateforme.",
  blurb: "Un acteur externe à solliciter, un faux acteur humain, et deux généralisations.", text: voteText,
  qs: [
    { id: "q1", type: "dcu", w: 1180, title: "Diagramme de cas d'utilisation", pts: 12, concept: "cas", ask: "Élaborer le diagramme de cas d'utilisation.",
      crit: [
        K("act", "Acteurs directs, sans l'employé ni l'appareil de vote", 3, "acteur", "acteur", adm, ele, scr, NO(/employe/, "Employé d'élection", "Il remet un bulletin en papier, sans toucher au système."), NO(/appareil/, "Appareil de vote", "L'énoncé précise qu'il fait partie du système.")),
        K("ger", "Gérer les partis par généralisation", 2, "gencas", "relation", gp, R("gen", U(/ajout/, "Ajouter un parti"), gp), R("gen", U(/supprim/, "Supprimer un parti"), gp), R("gen", U(/modif/, "Modifier un parti"), gp)),
        K("vot", "Vote, authentification et carte", 3, "include", "relation", R("assoc", ele, vote), R("include", vote, aut), ANY("La validation de la carte est obligatoire", R("include", vote, U(/valid|verif/, "Valider la carte")), R("include", aut, U(/valid|verif/, "Valider la carte")), R("secondary", vote, val), R("secondary", aut, val))),
        K("sec", "Système de validation en «secondary»", 1, "principal", "acteur", val, ANY("Système de validation sollicité par un cas", R("secondary", U(/valid|verif/, "Valider la carte"), val), R("secondary", vote, val), R("secondary", aut, val))),
        K("res", "Résultats par ville ou par parti, impression facultative", 2, "extend", "relation", R("gen", U(/par ville/, "Récupérer par ville"), U(/recup.*resultat(?!.*par)|resultat(?!.*(par|imprim))/, "Récupérer les résultats")), R("gen", U(/par parti/, "Récupérer par parti"), U(/recup.*resultat(?!.*par)|resultat(?!.*(par|imprim))/, "Récupérer les résultats")), R("extend", U(/imprim/, "Imprimer les résultats"), U(/recup.*resultat|resultat(?!.*imprim)/, "Récupérer les résultats"))), nota(1, "frontiere")],
      hints: ["« L'appareil de vote, qui fait partie de notre système » : cette phrase élimine un faux acteur.", "« Par ville ou par parti » annonce des façons de faire. « S'il le souhaite » annonce une option.", "Enregistrer le vote → S'authentifier → Valider la carte, puis le système externe."],
      ref: C.dcu("Système de vote", `
a=Administrateur*@L,1
e=Électeur*@L,4
s=Scrutateur*@L,6.4
x=«Système de validation externe»@R,5
g=Gérer les partis politiques@1,1
c=Consulter les partis@2,0
g1=Ajouter un parti@2,0.9
g2=Supprimer un parti@2,1.8
g3=Modifier un parti@2,2.7
l=Consulter la liste des partis de sa ville@1,3.4
v=Enregistrer le vote@1,4.6
u=S'authentifier@2,4
k=Valider la carte d'électeur@3,5
r=Récupérer les résultats@1,6.4
r1=Récupérer par parti@2,5.6
r2=Récupérer par ville@2,6.5
i=Imprimer les résultats@2,7.4
a -- g
c |> g
g1 |> g
g2 |> g
g3 |> g
e -- l
e -- v
v i> u
u i> k
k -s- x
s -- r
r1 |> r
r2 |> r
i e> r`, true),
      steps: "frame,a,g,c,g1,g2,g3 : « Effectue la gestion » : quatre façons de gérer.\ne,l : L'électeur consulte la liste des partis de sa ville.\nv,u : Le vote commence par l'authentification : include.\nk,x : La carte est validée par un système externe : «secondary».\ns,r,r1,r2 : Par ville ou par parti : généralisation.\ni : « S'il le souhaite » : extend.",
      variants: ["Un seul cas Consulter la liste des partis, partagé par l'administrateur et l'électeur : c'est la lecture du corrigé, acceptable aussi si la liste est la même.", "Enregistrer le vote relié directement au système externe en «secondary» : acceptable."], avoid: "Avant de placer une machine, vérifie si elle fait partie du système étudié." },
    { id: "q2", type: "desc", title: "Enregistrer vote", pts: 8, concept: "description", ask: "Décrire textuellement le cas d'utilisation « Enregistrer vote ».", crit: DESC([2, 3, 2, 1]),
      hints: ["Le système externe parle aussi dans le scénario.", "La carte invalide interrompt le vote : c'est une alternative de l'étape de vérification.", "Étape 3 : L'électeur introduit sa carte."],
      refText: "Cas d'utilisation : Enregistrer vote\nActeurs : Électeur, Système de validation externe\nPrécondition : le bureau de vote est ouvert et l'électeur possède une carte d'électeur\nPostcondition : le vote est enregistré si la carte est valide\nObjectif : permettre à un électeur d'enregistrer son vote de manière sécurisée\n\nScénario nominal\n1. L'électeur sélectionne l'option « Enregistrer vote ».\n2. Le système demande à l'électeur de s'authentifier avec sa carte.\n3. L'électeur introduit sa carte.\n4. Le système transmet les informations de la carte au système de validation externe.\n5. Le système externe vérifie la validité de la carte et s'assure qu'elle n'a pas déjà été utilisée.\n6. Le système externe confirme que la carte est valide.\n7. Le système déverrouille l'appareil de vote.\n8. L'électeur choisit son parti en remplissant le bulletin.\n9. L'électeur insère le bulletin dans le lecteur.\n10. Le système enregistre le vote.\n11. Le système confirme l'enregistrement.\n\nScénarios alternatifs\n5.a La carte est invalide ou a déjà été utilisée : le système externe signale le rejet.\n5.a.1 Le système bloque la carte et informe l'électeur.\n5.a.2 La procédure est interrompue. Aucun vote n'est enregistré.",
      variants: ["Regrouper les étapes 4 à 6 : acceptable si le rôle du système externe reste visible."], avoid: "Chaque acteur du DCU relié au cas doit parler au moins une fois." }]
});

/* ===== TD2 et applications du chapitre 2 ===== */
const P = F.P, M = F.M, FR = F.FR, SO = F.SO, AC = F.AC, DE = F.DE, PA = F.PA, AO = F.AO;
const sys = /systeme|site|appli|logiciel|hotel|plateforme|gab|caisse/;
off({
  id: "td2-1", ch: 2, title: "Réserver une place de parking", level: 1, lname: "Officiel", min: 25, src: "TD2, étude de cas 1. Solution d'après le corrigé de la prof.",
  blurb: "La première séquence système du TD2 : un acteur, un système, un choix.",
  text: [["", "Une société désire informatiser son système d'information pour la gestion des réservations de places de parking."], ["", "Le système peut être utilisé par les employés auxquels s'adressent les clients pour toute réservation de places de parking. Lors de la réservation d'une place de parking, l'employé indique au système le numéro du client. Il demande ensuite au système de lui fournir le numéro d'une place disponible. Si le système trouve une place disponible, il la bloque pour ce client et renvoie son numéro à l'employé. S'il n'y a pas de places disponibles, le système affiche un message à l'employé en indiquant que le parking est complet. L'employé peut s'il le souhaite imprimer la réservation du client."]],
  qs: [{ id: "q1", type: "dss", title: "Séquence système", pts: 20, concept: "dss", ask: "Élaborer le diagramme de séquence système « Réserver place de parking ».",
    crit: [K("part", "Employé et Système, sans le client", 4, "dss", "acteur", P(/employe/, "Employé", "actor"), P(sys, "Système", "system"), F.NP(/client/, "Client", "Le client parle à l'employé. Il ne touche pas au système.")),
      K("deb", "Numéro du client, puis demande de place", 4, "message", "oubli", M(/numero.*client|client/, "Saisir le numéro du client", /employe/, sys), M(/(demand|fourn|cherch|place)/, "Demander une place disponible", /employe/, sys), SO(/numero.*client|client/, /demand.*place|place.*dispo|fourn/, "numéro du client avant la demande de place")),
      K("alt", "alt : place disponible ou parking complet", 5, "alt", "relation", FR("alt", "place disponible / aucune place", { re: /complet|aucune|pas de place|indispon/ })),
      K("rep", "Bloquer la place, renvoyer son numéro, message d'échec", 4, "retour", "oubli", M(/bloq|reserv/, "Bloquer la place", sys, sys), M(/numero.*place|renvo|place attrib|numero/, "Renvoyer le numéro de la place", sys, /employe/), M(/complet|aucune/, "Afficher « parking complet »", sys, /employe/)),
      K("opt", "opt : impression facultative", 2, "opt", "relation", FR("opt", "impression demandée", { re: /imprim|impression/ })), nota(1, "message")],
    hints: ["Qui utilise réellement le système ? Relis la deuxième phrase.", "« Si… s'il n'y a pas » donne deux cas. « S'il le souhaite » donne un seul cas facultatif.", "Commence : Employé → Système : saisir le numéro du client."],
    ref: C.seq(`E=Employé* ; S=Système
E > S : Saisir le numéro du client
E > S : Demander une place disponible
S : Rechercher une place
alt Place disponible
S : Bloquer la place pour le client
S --> E : Renvoyer le numéro de la place
opt Impression demandée
E > S : Demander l'impression
S --> E : Imprimer la réservation
end
else Aucune place disponible
S --> E : Afficher « Parking complet »
end`),
    steps: "E,S : Le client n'apparaît pas : il s'adresse à l'employé.\nm1,m2,m3 : Trois messages communs aux deux cas. La recherche est interne.\nm4,m5,m6 : Une place est trouvée : le système la bloque, puis répond.\nm7,m8,m9 : L'impression n'a de sens que s'il y a une réservation : opt, à l'intérieur du premier cas.\nm10 : L'autre cas : un simple message.",
    variants: ["Placer le opt après le alt : à éviter, car on pourrait imprimer une réservation qui n'existe pas.", "Fusionner « Rechercher » avec la demande : acceptable, l'action interne est facultative si le résultat est clair."], avoid: "Pour chaque opt, demande : dans quel cas est-il possible ?" }]
});

off({
  id: "td2-2", ch: 2, title: "Enregistrer un vote", level: 2, lname: "Officiel", min: 35, src: "TD2, étude de cas 2. Solution d'après le corrigé de la prof. Le corrigé ajoute un reçu facultatif, absent de l'énoncé : il n'est pas demandé ici.",
  blurb: "La suite du TD1. Trois participants, et un système externe qui décide.", text: [voteText[1]],
  qs: [{ id: "q1", type: "dss", title: "Séquence système", pts: 20, concept: "dss", ask: "Élaborer le diagramme de séquence système du cas d'utilisation « Enregistrer vote ».",
    crit: [K("part", "Électeur, système, système de validation externe", 4, "dss", "acteur", P(/electeur/, "Électeur", "actor"), P(/^(?!.*(valid|extern)).*(systeme|appareil|vote|urne)/, "Système", "system"), P(/valid|extern/, "Système de validation externe", "ext"), F.NP(/employe/, "Employé d'élection", "Il remet un papier, sans utiliser le système.")),
      K("carte", "La carte est insérée puis vérifiée par le système externe", 5, "message", "oubli", M(/carte/, "Insérer la carte", /electeur/), M(/valid|verif/, "Demander la validation", null, /valid|extern/), M(/valid|result|confirm|reponse|accept|rejet|refus/, "Résultat de la validation", /valid|extern/)),
      K("alt", "alt : carte valide ou non", 4, "alt", "relation", FR("alt", "carte valide / carte invalide ou déjà utilisée", { re: /valid|utilis/ })),
      K("vote", "Choix du parti, bulletin, enregistrement", 4, "message", "oubli", M(/bulletin|parti|choi/, "Choisir le parti et insérer le bulletin", /electeur/), M(/enregistr/, "Enregistrer le vote"), SO(/carte/, /bulletin|parti|choi/, "carte avant bulletin")),
      K("ko", "Carte bloquée et électeur informé", 2, "retour", "enonce", M(/bloq/, "Bloquer la carte"), M(/erreur|inform|refus|impossible|invalide|messag/, "Informer l'électeur", null, /electeur/)), nota(1, "message")],
    hints: ["Trois participants : un humain, une boîte noire, un système externe.", "La vérification est demandée par notre système, pas par l'électeur.", "Électeur → Système : insérer la carte. Système → Système externe : …"],
    ref: C.seq(`E=Électeur* ; S=Système de vote ; X=«Système de validation externe»
E > S : Insérer la carte d'électeur
S > X : Demander la validation de la carte
X --> S : Résultat de la validation
alt Carte valide et non utilisée
S : Déverrouiller l'appareil
S --> E : Afficher les partis
E > S : Choisir un parti et insérer le bulletin
S : Enregistrer le vote
S --> E : Confirmer le vote
else Carte invalide ou déjà utilisée
S : Bloquer la carte
S --> E : Afficher un message d'erreur
end`),
    steps: "E,S,X : L'appareil de vote fait partie du système : une seule ligne de vie.\nm1,m2,m3 : L'authentification passe par le système externe.\nm4,m5,m6,m7,m8,m9 : Si la carte est valide, le vote continue jusqu'à la confirmation.\nm10,m11 : Sinon, la carte est bloquée et l'électeur est informé.",
    variants: ["ref Authentification à la place des trois premiers messages : acceptable, mais l'échange avec le système externe disparaît. Ici, l'énoncé le décrit : garde-le.", "Ajouter opt [reçu demandé] comme dans le corrigé : acceptable, mais l'énoncé n'en parle pas."], avoid: "Relie toujours l'acteur au système. L'électeur ne parle jamais au système externe." }]
});

off({
  id: "td2-3", ch: 2, title: "Cofinancement de projets", level: 2, lname: "Officiel", min: 30, src: "TD2, étude de cas 3. Solution d'après le corrigé de la prof.",
  blurb: "Le premier diagramme d'activités du TD2, avec un vrai travail en parallèle.",
  text: [["", "Une société désire informatiser la gestion du cofinancement de ses projets. Le service d'études de projet se charge de préparer le dossier du projet en cours."], ["", "Une fois établi, le dossier du projet est donc soumis à la banque et au siège de la société. Dans le cas où la réponse de la banque ou du siège est défavorable le projet est abandonné."], ["", "Quand les réponses de la banque et du siège sont positives, un dossier de financement définitif est établi par le service d'études puis le projet est lancé."]],
  qs: [{ id: "q1", type: "act", title: "Diagramme d'activités", pts: 20, concept: "activite", ask: "Élaborer le diagramme d'activités décrivant ce processus. Les couloirs sont possibles, mais pas obligatoires.",
    crit: [K("act", "Actions du processus", 5, "action", "oubli", AC(/prepar|etabl.*dossier(?!.*defin)/, "Préparer le dossier"), AC(/banque/, "Analyse par la banque"), AC(/siege/, "Analyse par le siège"), AC(/defin/, "Établir le dossier définitif"), AC(/lanc/, "Lancer le projet"), AC(/abandon/, "Abandonner le projet")),
      K("par", "La banque et le siège travaillent en parallèle", 6, "bifurcation", "relation", PA(/banque/, /siege/, "banque et siège en parallèle")),
      K("dec", "Décision après les deux réponses", 5, "decision", "relation", DE(/repons|positi|favor|accept|accord/, "les deux réponses sont positives ?"), AO(/banque/, /lanc/, "analyse, puis lancement")),
      K("ord", "Dossier définitif avant le lancement", 2, "action", "relation", AO(/defin/, /lanc/, "dossier définitif, puis lancement"), AO(/prepar|etabl/, /banque/, "préparation, puis banque")), nota(2, "initfin")],
    hints: ["Le dossier est soumis à deux organismes. L'un attend-il l'autre ?", "Deux travaux simultanés : barre de bifurcation, puis barre d'union avant de décider.", "Préparer → Soumettre → barre → banque et siège → barre → losange."],
    ref: C.act(`i init @1,0
a act Préparer le dossier du projet @1,1
s act Soumettre le dossier @1,2
f fork @1,2.9 w420
b act Analyser et répondre (banque) @0.4,3.8
g act Analyser et répondre (siège) @1.6,3.8
j join @1,4.7 w420
d dec Réponses positives ? @1,5.7
x act Abandonner le projet @2.2,6.9
p act Établir le dossier définitif @1,6.9
l act Lancer le projet @1,7.9
e end @1,8.9
z end @2.2,7.9
i > a > s > f
f > b
f > g
b > j
g > j
j > d
d > p [Oui]
d > x [Non]
p > l > e
x > z`),
    steps: "i,a,s : Le service d'études prépare et soumet le dossier.\nf,b,g : Le dossier part aux deux organismes en même temps : bifurcation.\nj : On attend les deux réponses : union.\nd,x,z : Une seule réponse défavorable suffit à abandonner.\np,l,e : Les deux sont positives : dossier définitif, puis lancement.",
    variants: ["Arrêter dès la première réponse défavorable, sans attendre l'autre : lecture défendable du texte, mais plus difficile à dessiner. Le corrigé attend les deux réponses.", "Un seul nœud final commun : acceptable, avec une fusion avant."], avoid: "Ne mets pas de losange pour séparer la banque et le siège : on n'en choisit pas un." }]
});

off({
  id: "td2-4", ch: 2, title: "Vente de médicaments", level: 3, lname: "Officiel", min: 35, src: "TD2, étude de cas 4. Solution d'après le corrigé de la prof. Le corrigé réunit des chemins exclusifs sur une barre : ici, on utilise une fusion, conforme à la définition du cours.",
  blurb: "Deux décisions, et un contact avec le médecin.",
  text: [["", "On se propose de modéliser le système de gestion des ventes de médicaments dans une pharmacie."], ["", "Quand un patient s'adresse à une pharmacie avec une ordonnance médicale, alors le pharmacien vérifie d'abord si les médicaments prescrits sont disponibles. Dans le cas où les médicaments sont disponibles, le pharmacien vérifie l'ordonnance avant de la saisir. Lorsqu'il détecte une interaction dangereuse pour la santé entre médicaments prescrits, il contacte le médecin traitant en vue de modifier son ordonnance. Si l'ordonnance ne comporte aucune interaction, alors le pharmacien effectue la saisie, explique au client l'usage des médicaments et calcule le montant à payer."]],
  qs: [{ id: "q1", type: "act", title: "Diagramme d'activités", pts: 20, concept: "activite", ask: "Élaborer le diagramme d'activités décrivant ce processus.",
    crit: [K("act", "Actions du pharmacien", 6, "action", "oubli", AC(/dispon/, "Vérifier la disponibilité"), AC(/verif.*ordonn|controler.*ordonn/, "Vérifier l'ordonnance"), AC(/medecin/, "Contacter le médecin"), AC(/sais/, "Saisir l'ordonnance"), AC(/expliq/, "Expliquer l'usage"), AC(/calcul|montant/, "Calculer le montant")),
      K("d1", "Décision : médicaments disponibles", 4, "decision", "relation", DE(/dispon/, "médicaments disponibles ?")), K("d2", "Décision : interaction dangereuse", 4, "decision", "relation", DE(/interac|danger/, "interaction dangereuse ?")),
      K("ord", "Ordre respecté, retour dans le processus après le médecin", 4, "fusion", "relation", AO(/verif.*ordonn|controler.*ordonn/, /sais/, "vérification avant saisie"), AO(/medecin/, /sais/, "après le médecin, l'ordonnance modifiée est saisie"), AO(/sais/, /calcul|montant/, "saisie avant calcul")), nota(2, "initfin")],
    hints: ["Combien de questions le pharmacien se pose-t-il ?", "Deux décisions. Après le contact avec le médecin, le processus ne s'arrête pas forcément.", "Vérifier la disponibilité → losange → Vérifier l'ordonnance → losange."],
    ref: C.act(`i init @1,0
a act Vérifier la disponibilité des médicaments @1,1
d dec Médicaments disponibles ? @1,2.1
n act Informer le patient @2.2,3.2
z end @2.2,4.2
o act Vérifier l'ordonnance @1,3.2
t dec Interaction dangereuse ? @1,4.3
m act Contacter le médecin traitant @2.2,5.3
u act Mettre à jour l'ordonnance @2.2,6.3
f merge @1,6.3
s act Saisir l'ordonnance @1,7.2
x act Expliquer l'usage des médicaments @1,8.2
c act Calculer le montant à payer @1,9.2
e end @1,10.2
i > a > d
d > n [Non]
n > z
d > o [Oui]
o > t
t > m [Oui]
m > u > f
t > f [Non]
f > s > x > c > e`),
    steps: "i,a,d : « Vérifie d'abord » : première action, première question.\nn,z : L'énoncé ne dit rien de ce cas. Informer le patient est la solution du corrigé.\no,t : Deuxième contrôle : les interactions.\nm,u : Le médecin modifie son ordonnance.\nf,s,x,c,e : Les deux chemins se rejoignent : losange de fusion, puis la vente se termine.",
    variants: ["Après la mise à jour, revenir à Vérifier l'ordonnance : acceptable et très prudent, une nouvelle interaction est possible.", "Finir directement si les médicaments sont indisponibles : acceptable, l'énoncé ne précise rien.", "Barre d'union à la place de la fusion, comme dans le corrigé : signalé, car une union attend deux branches et une seule est parcourue."], avoid: "Pour réunir un oui et un non, utilise un losange, jamais une barre." }]
});

off({
  id: "td2-5", ch: 2, title: "Emprunt à la médiathèque", level: 2, lname: "Officiel", min: 30, src: "TD2, étude de cas 5. Solution d'après le corrigé de la prof.",
  blurb: "Deux contrôles à la suite avant de créer une fiche.",
  text: [["", "Un établissement universitaire désire mettre en place une application web qui permet d'informatiser sa médiathèque, afin de faciliter l'exploitation de ses différentes ressources (livres, dvd, cd…) et aider ses étudiants dans leurs travaux d'études. Le but principal de l'application est de gérer les emprunts et les restitutions des différents exemplaires d'une ressource."], ["", "Le processus d'emprunt est le suivant : Lors d'un emprunt, l'adhérent fournit à la bibliothécaire son identifiant et le titre de la ressource à emprunter. La bibliothécaire vérifie la disponibilité de l'exemplaire ainsi que la situation de l'adhérent (tout adhérent qui n'a pas restitué une ressource avant sa date limite ne pourra plus faire de nouvel emprunt). Quand l'emprunt est possible, la bibliothécaire crée alors une fiche d'emprunt."]],
  qs: [{ id: "q1", type: "act", title: "Diagramme d'activités", pts: 20, concept: "activite", ask: "Élaborer le diagramme d'activités relatif au cas d'utilisation « Emprunter un exemplaire d'une ressource ».",
    crit: [K("act", "Actions du processus", 6, "action", "oubli", AC(/identif|titre|fourn/, "Fournir l'identifiant et le titre"), AC(/dispon/, "Vérifier la disponibilité"), AC(/situation|retard|adherent/, "Vérifier la situation de l'adhérent"), AC(/fiche/, "Créer la fiche d'emprunt")),
      K("d1", "Décision : exemplaire disponible", 4, "decision", "relation", DE(/dispon/, "exemplaire disponible ?")), K("d2", "Décision : adhérent en règle", 4, "decision", "relation", DE(/situation|regle|retard|autoris/, "adhérent en règle ?")),
      K("ord", "La fiche vient après les deux contrôles", 4, "action", "relation", AO(/dispon/, /fiche/, "disponibilité avant fiche"), AO(/situation|retard|adherent/, /fiche/, "situation avant fiche")), nota(2, "initfin")],
    hints: ["Deux conditions doivent être vraies pour emprunter.", "Une décision après chaque vérification. Chaque « Non » mène à une fin.", "Fournir l'identifiant et le titre → Vérifier la disponibilité → losange."],
    ref: C.act(`i init @0,0
a act Fournir l'identifiant et le titre @0,1
b act Vérifier la disponibilité @1,1
d dec Exemplaire disponible ? @1,2.2
n act Informer l'adhérent de l'indisponibilité @2.05,3.3
c act Vérifier la situation de l'adhérent @1,3.3
t dec Adhérent en règle ? @1,4.4
r act Informer l'adhérent du refus @2.05,5.5
f act Créer la fiche d'emprunt @1,5.5
g act Remettre l'exemplaire @1,6.5
e end @1,7.5
x end @2.05,4.3
y end @2.05,6.5
i > a > b > d
d > n [Non]
n > x
d > c [Oui]
c > t
t > r [Non]
r > y
t > f [Oui]
f > g > e`, null, { cw: 250 }),
    steps: "i,a : L'adhérent fournit deux informations.\nb,d,n,x : Premier contrôle : sans exemplaire, rien à emprunter.\nc,t,r,y : Second contrôle : un retard bloque tout nouvel emprunt.\nf,g,e : « Quand l'emprunt est possible » : les deux réponses sont oui.",
    variants: ["Les deux vérifications en parallèle, puis une seule décision : acceptable, l'énoncé dit « ainsi que ».", "Vérifier l'adhérent en premier : acceptable, aucun ordre n'est imposé.", "Couloirs Adhérent et Bibliothécaire : acceptable, et plus complet."], avoid: "Chaque « Non » doit mener quelque part : une action, puis une fin." }]
});

off({
  id: "livres", ch: 2, title: "Vente en ligne : passer commande", level: 2, lname: "Officiel", min: 40, src: "Chapitre 2, application p. 17 et 18. Solution d'après celle du cours.",
  blurb: "L'application du chapitre 2, à refaire sans regarder la correction du cours.",
  text: [["", "Une société souhaite mettre en place un site de vente de livres. L'internaute recherche un ouvrage par titre, ISBN ou auteur. Il peut passer une commande, mais il doit d'abord s'inscrire pour devenir client."], ["", "Le client dispose d'un panier virtuel. Il y ajoute ou en enlève des ouvrages. La commande est enregistrée lorsque le client valide son panier. Pour cela, il remplit un formulaire de commande avec ses coordonnées et les données de paiement et de livraison. Le paiement se fait en ligne par carte bancaire."], ["", "Cet énoncé reformule celui de l'application du cours."]],
  qs: [{ id: "q1", type: "dss", title: "Séquence système", pts: 20, concept: "dss", ask: "Modéliser le diagramme de séquence pour le cas d'utilisation « Passer commande ».",
    crit: [K("part", "Client, site et système bancaire", 3, "dss", "acteur", P(/client|internaute/, "Client", "actor"), P(/site|systeme(?!.*banc)|livre/, "Site Livres", "system"), P(/banc|banque|paiement/, "Système bancaire", "ext")),
      K("opt", "Inscription si le client n'est pas inscrit", 3, "opt", "relation", { k: "any", n: "inscription dans un opt ou un alt", alts: [FR(["opt", "alt"], "client non inscrit", { re: /inscri/ })] }),
      K("loop", "Répétition sur le panier", 4, "loop", "relation", FR("loop", "ajouter ou enlever des ouvrages", { re: /panier|ouvrage|livre|article|ajout/ })),
      K("cmd", "Coordonnées, validation, enregistrement", 4, "message", "oubli", M(/coordonn|formulaire|paiement/, "Saisir les coordonnées et le paiement", /client|internaute/), M(/valid|confirm/, "Valider le panier", /client|internaute/), M(/enregistr.*command|enregistr/, "Enregistrer la commande")),
      K("pay", "Paiement par le système bancaire, accepté ou refusé", 5, "alt", "relation", M(/autoris|paiement|debit|verif/, "Demander l'autorisation", null, /banc|banque|paiement/), FR("alt", "paiement accepté / refusé", { re: /accept|refus|echec/ })), nota(1, "message")],
    hints: ["Trois mots annoncent des fragments : « doit s'inscrire pour devenir », « ajoute ou enlève », et la réponse de la banque.", "opt, loop, puis alt, dans cet ordre.", "opt [Client non inscrit] entoure S'inscrire et sa confirmation."],
    ref: JSON.parse(JSON.stringify(C.ch2m.livres)), steps: C.chapters[2].vis[0].st,
    variants: ["alt [client inscrit] / [nouveau client] à la place de opt : acceptable.", "Enregistrer la commande après l'accord bancaire : acceptable, et plus prudent.", "ref Authentification au début : acceptable, si l'inscription reste visible."], avoid: "Un message peut être ajouté seulement s'il vient de l'énoncé ou d'une réponse logique du système." }]
});

off({
  id: "monauto", ch: 2, title: "MonAuto : une réparation", level: 3, lname: "Officiel", min: 40, src: "Chapitre 2, application p. 31 et 32. Solution d'après celle du cours.",
  blurb: "L'application d'activités du cours : couloirs, parallélisme et retour en arrière.",
  text: [["", "MonAuto veut un logiciel de gestion des réparations. Il est destiné au chef d'atelier. Il doit permettre au chef d'atelier de saisir les fiches de réparation et le travail effectué par les divers employés de l'atelier."], ["", "Pour effectuer les réparations, les mécaniciens vont chercher des pièces de rechange au magasin. Les magasiniers ne fournissent des pièces que si une fiche de réparation est ouverte. Ils saisissent les pièces fournies."], ["", "Lorsqu'une réparation est terminée, le chef d'atelier va essayer la voiture. Si tout est en ordre, il met la voiture sur le parc clientèle et boucle la fiche de réparation. Les fiches bouclées sont importées par le comptable dans son logiciel de comptabilité."], ["", "Cet énoncé reformule celui de l'application du cours."]],
  qs: [{ id: "q1", type: "act", title: "Diagramme d'activités", pts: 20, concept: "activite", ask: "Créer un diagramme d'activités pour tout le traitement d'une réparation.",
    crit: [K("act", "Actions des trois responsables", 6, "action", "oubli", AC(/(cre|ouvr|sais).*fiche/, "Créer la fiche de réparation"), AC(/travail/, "Saisir le travail des employés"), AC(/piece/, "Saisir les pièces"), AC(/clotur|boucl|ferm/, "Clôturer la fiche"), AC(/compta|import|export/, "Transférer en comptabilité")),
      K("lan", "Un couloir par responsable", 4, "couloir", "relation", F.LN(/travail/, /chef|atelier/, "chef d'atelier"), F.LN(/piece/, /magasin/, "magasinier"), F.LN(/compta|import|export/, /compta/, "comptable")),
      K("par", "Travail et pièces en parallèle", 4, "bifurcation", "relation", PA(/travail/, /piece/, "travail des employés et pièces")),
      K("dec", "Décision après la réparation, avec retour", 4, "iteration", "relation", DE(/termin|ordre|ok|essai/, "réparation terminée ?"), F.LO(/travail/, "si ce n'est pas terminé, on reprend le travail")), nota(2, "initfin")],
    hints: ["Fais d'abord la liste des responsables : ce sont tes couloirs.", "Les pièces et le travail avancent ensemble. Si la voiture n'est pas en ordre, on recommence.", "Créer la fiche, barre, puis deux branches."],
    ref: JSON.parse(JSON.stringify(C.ch2m.monauto)), steps: C.chapters[2].vis[1].st,
    variants: ["Ajouter l'action Essayer la voiture avant la décision : acceptable, et proche de l'énoncé.", "Placer la décision après la barre d'union : acceptable, si le retour repasse avant la barre de bifurcation."], avoid: "Place chaque action dans le couloir de celui qui la fait, pas de celui qui la demande." }]
});

/* ===== Applications du chapitre 3 ===== */
const CL = F.K, AT = F.AT, AS = F.AS, GE = F.GE, CA = F.CA;
const per = /personne|individu/, adh = /adherent|membre/, coa = /coach|entraineur/, sea = /cours|seance/, eq = /equip|materiel/, insc = /inscri|particip/;
off({
  id: "sport", ch: 3, title: "La structure sportive", level: 2, lname: "Officiel", min: 35, src: "Chapitre 3, application p. 23 et 24. Solution d'après celle du cours. Énoncé légèrement reformulé.",
  blurb: "Héritage, classe d'association et agrégation dans un seul petit texte.",
  text: [["", "Une structure sportive gère un ensemble d'individus, identifiés par un numéro d'identité et un nom. Parmi ces personnes, on distingue les membres inscrits, qui ont un numéro de membre, et les entraîneurs, qui ont une spécialité."], ["", "Elle propose diverses séances, identifiées par un code et un intitulé. Chaque séance nécessite la mise à disposition d'un ou plusieurs matériels, décrits par un identifiant et un libellé."], ["", "Un membre participe à une ou plusieurs séances et une séance accueille plusieurs membres. À chaque participation, on enregistre la date de la démarche et le calcul automatique du tarif."]],
  qs: [{ id: "q1", type: "cls", title: "Diagramme de classes", pts: 20, concept: "classe", ask: "Établir le diagramme de classes.",
    crit: [K("cls", "Les classes utiles", 4, "classe", "oubli", CL(per, "Personne"), CL(adh, "Adhérent"), CL(coa, "Coach"), CL(sea, "Cours"), CL(eq, "Équipement")),
      K("att", "Attributs dans la bonne classe", 3, "attribut", "oubli", AT(per, /cin|identi|num/, "numéro d'identité"), AT(coa, /special/, "spécialité"), AT(sea, /code/, "code"), AT(eq, /libel/, "libellé")),
      K("her", "Deux héritages vers Personne", 4, "heritcls", "relation", GE(adh, per, "Adhérent hérite de Personne"), GE(coa, per, "Coach hérite de Personne")),
      K("ca", "Les données de la participation sur le lien", 4, "clsassoc", "relation", CA(insc, adh, sea, "Inscription, entre Adhérent et Cours"), AT(insc, /date/, "date", { lien: 1 }), AT(insc, /montant|tarif|prix/, "tarif calculé", { der: 1, lien: 1 })),
      K("mul", "Multiplicités", 4, "multiplicite", "multiplicite", { k: "any", n: "Adhérent et Cours, 1..* des deux côtés", alts: [AS(adh, sea, ["1..*", "0..*"], ["1..*", "0..*"], "Adhérent s'inscrit à Cours"), [AS(insc, adh, ["1..*", "0..*"], "1", "Inscription, Adhérent"), AS(insc, sea, ["1..*", "0..*"], "1", "Inscription, Cours")]] }, AS(sea, eq, ["1", "0..*", "1..*", "0..1"], "1..*", "Cours utilise Équipement", { t: ["aggr", "assoc"], w: "a" })), nota(1, "visibilite")],
    hints: ["« Parmi ces personnes, on distingue » : quel mot du chapitre 3 ?", "La date de la démarche appartient-elle au membre, à la séance, ou au couple ?", "Commence par Personne, avec ses deux filles."],
    ref: JSON.parse(JSON.stringify(C.ch3m.sport)), steps: `Personne,Adherent,Coach : Deux sortes de personnes, chacune avec une donnée propre.
Cours : Une séance a un code et un intitulé.
Inscription : La date et le tarif dépendent du couple. Le tarif est calculé : barre oblique.
Equipement : Le matériel existe sans la séance : agrégation.`,
    variants: ["Inscription en classe normale, liée à 1 Adhérent et 1 Cours : acceptable. C'est même nécessaire si un membre peut s'inscrire deux fois à la même séance.", "Association simple entre Cours et Équipement : acceptable, le texte dit « nécessite », pas « composé de ».", "Un équipement partagé entre plusieurs cours (0..*) : acceptable. Le cours écrit 1.", "Lien entre Coach et Cours : non demandé, l'énoncé ne dit pas qui anime la séance."], avoid: "Cherche la phrase « à chaque… » : elle annonce presque toujours une classe d'association." }]
});

const cli = /client/, cmd = /^(?!.*ligne).*commande/, lig = /ligne/, pro = /produit/;
off({
  id: "ecommerce", ch: 3, title: "E-commerce : classes et objets", level: 2, lname: "Officiel", min: 45, src: "Chapitre 3, application p. 32 et 33. Solution d'après celle du cours. Énoncé légèrement reformulé.",
  blurb: "Le modèle, puis sa photo. Le meilleur exercice pour comprendre les multiplicités.",
  text: [["", "Un client, défini par un numéro et un nom, effectue une ou plusieurs commandes. Une commande possède un identifiant unique, un statut et un montant total calculé."], ["", "Une commande est composée obligatoirement d'une ou plusieurs lignes de commande. Chaque ligne a une quantité et un prix sous-total calculé. Chaque ligne fait référence à un unique produit, décrit par un identifiant, un nom et un prix unitaire."], ["Situation réelle", "Alice Dupont, cliente numéro 101, a passé la commande 7701, dont le statut est VALIDEE, pour un total de 64,90. Elle contient deux lignes : un exemplaire du produit 405 « Livre UML 2.5 » à 29,90, et un exemplaire du produit 406 « Clean Code » à 35,00."]],
  qs: [
    { id: "q1", type: "cls", title: "Diagramme de classes", pts: 11, concept: "classe", ask: "Élaborer le diagramme de classes.",
      crit: [K("cls", "Quatre classes", 2, "classe", "oubli", CL(cli, "Client"), CL(cmd, "Commande"), CL(lig, "LigneCommande"), CL(pro, "Produit")),
        K("att", "Attributs, dont deux calculés", 3, "derive", "notation", AT(cmd, /montant|total/, "montant total", { der: 1 }), AT(lig, /sous.?total|prix/, "sous-total", { der: 1 }), AT(lig, /quant|qte/, "quantité"), AT(pro, /prix/, "prix unitaire")),
        K("com", "Composition Commande et lignes", 2.5, "composition", "relation", AS(cmd, lig, "1", "1..*", "Commande contient LigneCommande", { t: ["comp"], w: "a" })),
        K("mul", "Autres associations et multiplicités", 2.5, "multiplicite", "multiplicite", AS(cli, cmd, "1", ["0..*", "1..*"], "Client passe Commande"), AS(lig, pro, "0..*", "1", "LigneCommande réfère Produit")), nota(1, "visibilite")],
      hints: ["« Composée obligatoirement » : deux informations en deux mots.", "Composition, et minimum 1. Les montants calculés portent une barre.", "Commande ◆ 1 — 1..* LigneCommande."],
      ref: JSON.parse(JSON.stringify(C.ch3m.shop)), steps: "Client,Commande : Un client et ses commandes. Le montant total est calculé.\nLigneCommande : « Composée obligatoirement » : losange plein et 1..*.\nProduit : Un seul produit par ligne, mais un produit apparaît dans beaucoup de lignes.",
      variants: ["Client 1 — 1..* Commande : acceptable, c'est le texte exact. Le diagramme du cours écrit 0..*, pour un client qui n'a encore rien commandé.", "Classe d'association entre Commande et Produit, avec la quantité : acceptable, si un produit n'apparaît qu'une fois par commande."], avoid: "Souligne « unique », « obligatoirement », « un ou plusieurs » : ce sont tes multiplicités." },
    { id: "q2", type: "obj", title: "Diagramme d'objets", pts: 9, concept: "objet", ask: "Élaborer le diagramme d'objets de la situation réelle.",
      crit: [K("obj", "Six objets", 3, "objet", "oubli", CL(cli, "Client"), CL(cmd, "Commande"), CL(lig, "LigneCommande"), CL(pro, "Produit")), K("val", "Valeurs réelles", 3, "objet", "enonce", AT(cli, /nom|id/, "le nom ou le numéro d'Alice", { val: /alice|101/ }), AT(cmd, /montant|total/, "le montant", { val: /64/ }), AT(pro, /prix/, "le prix", { val: /29|35/ })),
        K("lie", "Liens", 2, "objet", "relation", F.LK(cli, cmd, 1, "un lien entre Alice et sa commande"), F.LK(cmd, lig, 2, "deux liens entre la commande et ses lignes"), F.LK(lig, pro, 2, "un lien entre chaque ligne et son produit")), nota(1, "objet")],
      hints: ["Combien d'objets de chaque classe ? Compte-les dans la situation.", "Un objet : nom : Classe, puis attribut = valeur. Aucun nombre sur les liens.", "alice : Client, idClient = 101."],
      ref: JSON.parse(JSON.stringify(C.ch3m.shopObj)), steps: "c,o : Alice et sa commande.\nl1,l2 : Deux lignes : le minimum de 1 est respecté.\np1,p2 : Chaque ligne a exactement un produit.",
      variants: ["Objets anonymes, comme « : LigneCommande » : acceptable si on peut les distinguer par leurs valeurs."], avoid: "Vérifie le total : 29,90 + 35,00 = 64,90." }]
});

const com = /compagn/, vol = /^(?!.*escale).*vol/, aer = /aeroport/, vil = /ville/, res = /reserv/, pas = /passager/, esc = /escale/;
off({
  id: "aerien", ch: 3, title: "La compagnie aérienne", level: 3, lname: "Officiel", min: 60, src: "Chapitre 3, étude de cas p. 35 à 50. Solution d'après celle du cours. Page 48 et page 49, deux multiplicités entre Réservation et Passager sont différentes : la plateforme garde celles qui respectent l'énoncé.",
  blurb: "La grande étude de cas du cours. Presque tous les pièges du chapitre sont dedans.",
  text: [["", "Des compagnies aériennes proposent différents vols. Un vol est ouvert à la réservation et refermé sur ordre de la compagnie."], ["", "Un client peut réserver un ou plusieurs vols, pour des passagers différents. Une réservation concerne un seul vol et un seul passager. Une réservation peut être annulée ou confirmée."], ["", "Un vol a un aéroport de départ et un aéroport d'arrivée. Un vol a un jour et une heure de départ, et un jour et une heure d'arrivée."], ["", "Un vol peut comporter des escales dans des aéroports. Une escale a une heure d'arrivée et une heure de départ. Chaque aéroport dessert une ou plusieurs villes."], ["", "Énoncé reformulé d'après l'étude de cas du cours."]],
  qs: [
    { id: "q1", type: "cls", w: 1180, title: "Diagramme de classes", pts: 14, concept: "classe", ask: "Établir le diagramme de classes complet.",
      crit: [K("cls", "Classes", 3, "classe", "oubli", CL(com, "CompagnieAerienne"), CL(vol, "Vol"), CL(aer, "Aeroport"), CL(vil, "Ville"), CL(res, "Reservation"), CL(cli, "Client"), CL(pas, "Passager"), F.NK(/aeroport.*(depart|arrivee)|(depart|arrivee).*aeroport/, "AeroportDepart", "Un même aéroport sert de départ et d'arrivée. Ce sont des rôles, pas deux classes.")),
        K("met", "Comportements en méthodes, dates en attributs", 2, "attribut", "relation", F.ME(vol, /ouvrir/, "ouvrirReservation()"), F.ME(res, /annul/, "annuler()"), AT(vol, /depart/, "date et heure de départ")),
        K("res", "Réservation au centre", 3, "multiplicite", "multiplicite", AS(cli, res, "1", ["0..*", "1..*"], "Client effectue Réservation"), AS(res, vol, "0..*", "1", "Réservation concerne Vol"), AS(res, pas, ["0..*", "1..*"], "1", "Réservation concerne Passager")),
        K("rol", "Départ et arrivée : deux associations avec rôles", 2.5, "role", "relation", F.RO(vol, aer, /depart/, "départ"), F.RO(vol, aer, /arrivee/, "arrivée")),
        K("esc", "Escales avec leurs heures", 1.5, "clsassoc", "relation", { k: "any", n: "une classe pour les heures d'escale, liée à Vol et à Aéroport", alts: [CA(esc, vol, aer, "InfosEscale, entre Vol et Aéroport"), [AS(vol, esc, ["1..*", "1", "0..*"], "0..*", "Vol comporte Escale", { t: ["aggr", "assoc", "comp"] }), AS(esc, aer, "0..*", "1", "Escale a lieu dans Aéroport")]] }),
        K("aut", "Compagnies et villes", 1, "multiplicite", "multiplicite", AS(com, vol, ["1", "1..*"], ["0..*", "1..*"], "Compagnie propose Vol"), AS(aer, vil, ["0..*", "1", "1..*"], "1..*", "Aéroport dessert Ville")), nota(1, "visibilite")],
      hints: ["« Est ouvert, est refermé, est annulée » : attribut, ou autre chose ?", "Deux traits entre Vol et Aéroport ont besoin de deux rôles. Une donnée du couple (vol, aéroport) a besoin d'une classe.", "Commence par le centre : Reservation, liée à 1 Client, 1 Vol, 1 Passager."],
      ref: JSON.parse(JSON.stringify(C.ch3m.air)), steps: "CompagnieAerienne,Vol : Ouvrir et fermer sont des actions : deux méthodes.\nReservation,Client,Passager : Une réservation : 1 client, 1 vol, 1 passager.\nAeroport : Deux associations, deux rôles.\nVille : Une ou plusieurs villes desservies.\nInfosEscale : Les heures dépendent du couple (vol, aéroport).",
      variants: ["Escale en classe normale, agrégée à Vol et liée à 1 Aéroport : première solution du cours, acceptable.", "Escale en composition de Vol : le cours la refuse, car deux vols peuvent partager la même escale.", "Compagnie 1 — 0..* Vol : acceptable, le texte n'exige pas de vols partagés. Le cours écrit 1..* pour les vols affrétés par plusieurs compagnies.", "AeroportDepart et AeroportArrivee en classes filles : non acceptable, le même objet serait dans les deux."], avoid: "Quand un verbe cache un nom (réserver), demande s'il a ses propres données." },
    { id: "q2", type: "pkg", title: "Diagramme de package", pts: 6, concept: "package", ask: "Organiser ces classes en deux packages, et montrer leur dépendance.",
      crit: [K("in", "Classes réparties par thème", 3, "package", "relation", F.IN(/reserv/, /client/, "Client"), F.IN(/reserv/, /passager/, "Passager"), F.IN(/vol/, /aeroport/, "Aeroport"), F.IN(/vol/, /compagn/, "CompagnieAerienne")), K("dep", "Une dépendance, dans le bon sens", 2, "package", "relation", F.DP(/reserv/, /vol/, "Réservation utilise Vol")), nota(1, "package")],
      hints: ["Deux thèmes : ce qu'on vole, et ce qu'on réserve.", "La flèche part de celui qui a besoin de l'autre.", "Un vol existe-t-il sans réservation ?"],
      ref: JSON.parse(JSON.stringify(C.ch3m.pkAir)), steps: "Reservation : Ce qui concerne le client et sa réservation.\nVol : Ce qui concerne le transport. La réservation a besoin de connaître le vol.",
      variants: ["Trois packages, avec Géographie (Aéroport, Ville) à part : acceptable, si les dépendances ne forment pas de cycle."], avoid: "Regarde les associations qui traversent deux packages : elles donnent les dépendances." }]
});

/* ===== Chapitre 4 : bibliothèque ===== */
const bib = /^(?!.*thecaire).*bibliotheque/, cat = /catalogue/, pre = /^(?!.*list).*pret/;
off({
  id: "biblio", ch: 4, title: "Emprunter un livre", level: 3, lname: "Officiel", min: 45, src: "Chapitre 4, étude de cas p. 25 à 28. Solution d'après celle du cours.",
  blurb: "Le passage de l'analyse à la conception, guidé par les postconditions.",
  text: [["Contexte", "Le système d'information d'une bibliothèque permet d'emprunter des livres. Pour le cas « Enregistrer les emprunts », le bibliothécaire indique l'identifiant de l'adhérent, puis enregistre le numéro ISBN de chaque livre, puis demande l'édition d'un bulletin de prêt."], ["Opération étudiée", "emprunterLivre(ISBN)"], ["Préconditions", "Le catalogue de livres existe et n'est pas vide. L'adhérent a été reconnu par le système et n'a pas atteint le seuil maximal d'emprunts."], ["Postconditions", "Un prêt p a été créé. L'attribut date de p a été positionné à la date du jour. L'attribut dateRetour de p a été positionné à la date du jour plus deux semaines. p a été lié au livre dont l'ISBN vaut l'ISBN passé en paramètre. p a été lié à l'adhérent concerné et à la bibliothèque."], ["Classes disponibles", "Bibliotheque possède un Catalogue et une liste de prêts. Catalogue contient les livres, retrouvés par leur ISBN. Pret a une date et une date de retour."]],
  qs: [
    { id: "q1", type: "dss", title: "Séquence système", pts: 6, concept: "dss", ask: "Établir le diagramme de séquence système du scénario nominal « Enregistrer les emprunts ».",
      crit: [K("p", "Bibliothécaire et système", 2, "dss", "acteur", P(/bibliothecaire/, "Bibliothécaire", "actor"), P(/systeme|bibliotheque|\bsi\b/, "Système", "system")), K("m", "Trois opérations système, dans l'ordre", 3, "message", "oubli", M(/emprunteur|adherent|identi/, "indiquerEmprunteur(id)", /thecaire/), M(/emprunt.*livre|isbn|livre/, "emprunterLivre(ISBN)", /thecaire/), M(/bulletin/, "editerBulletinDePret()", /thecaire/), SO(/emprunteur|adherent|identi/, /bulletin/, "l'emprunteur avant le bulletin")), nota(1, "message")],
      hints: ["Combien de choses le bibliothécaire fait-il ?", "Trois messages vers une boîte noire.", "indiquerEmprunteur(id), puis…"],
      ref: C.seq(`B=Bibliothécaire* ; S=Système
B > S : indiquerEmprunteur(id)
loop pour chaque livre
B > S : emprunterLivre(ISBN)
end
B > S : editerBulletinDePret()`), steps: "B,S,m1 : L'adhérent d'abord.\nm2,m3 : « De chaque livre » : le message se répète.\nm4 : Le bulletin à la fin.",
      variants: ["Sans loop : acceptable, le diagramme du cours ne le montre pas. « De chaque livre » le justifie.", "Avec des réponses du système : acceptable."], avoid: "Garde le même nom d'opération pour la question suivante." },
    { id: "q2", type: "dso", title: "Séquence objet", pts: 14, concept: "dso", ask: "Établir le diagramme de séquence objet de l'opération emprunterLivre(ISBN).",
      crit: [K("p", "Objets internes, sans boîte noire", 3, "objetvie", "oubli", P(bib, ":Bibliotheque"), P(cat, ":Catalogue"), P(pre, "p:Pret"), F.NP(/^:?systeme$/, "Système", "En conception, la boîte noire est remplacée par des objets.")),
        K("ch", "Trouver le livre par son ISBN", 3, "operation", "oubli", M(/emprunterlivre|emprunt/, "emprunterLivre(ISBN)", /thecaire|ihm|control/, null), M(/cherch|trouv|get|recherch/, "chercherLivre(ISBN)", bib, cat)),
        K("cr", "Le prêt est créé", 3, "creation", "relation", F.CR(pre, "p:Pret")), K("at", "Les deux dates sont positionnées", 3, "contrat", "oubli", M(/date(?!.*retour)/, "setDate(dateDuJour)"), M(/retour/, "setDateRetour(dateDuJour+14)")),
        K("li", "Le prêt est lié à la bibliothèque", 1, "contrat", "oubli", M(/add|ajout|enregistr/, "add(p)")), nota(1, "synchrone")],
      hints: ["Prends les postconditions une par une. Chacune a besoin d'un message.", "« Créé » : «create». « Positionné » : une méthode de Pret. « Lié à la bibliothèque » : ajouter à sa liste.", ":Bibliotheque → :Catalogue : chercherLivre(ISBN)."],
      ref: JSON.parse(JSON.stringify(C.ch4m.biblio)), steps: "B,b,m1 : La même opération qu'en analyse.\nk,m2,m,m3 : Le livre est retrouvé dans le catalogue.\np,m4 : Le prêt est créé et lié au livre et à l'adhérent.\nm5,m6 : Les deux dates.\nl,m7 : Le prêt rejoint la liste de la bibliothèque.",
      variants: ["Sans l'objet livres : Map<String,Livre> : acceptable, le catalogue peut répondre directement.", "Les dates passées à la création, create(livre, adherent, date, dateRetour) : acceptable, les postconditions sont respectées.", "Un contrôleur entre le bibliothécaire et la bibliothèque : acceptable, non demandé."], avoid: "Coche chaque postcondition avant de rendre ta copie." }]
});
