/* Chapitre 3 : analyse statique. "p." renvoie au PDF Chapitre 3 de la prof. */
import { C } from "../coo.js";

const Q = (id, concept, cat, q, o, m) => ({ id, concept, cat, q, o, m }), ok = (t, w) => ({ t, w, ok: true }), no = (t, w) => ({ t, w });
Object.assign(C.CONCEPTS, {
  classe: "Classe", attribut: "Attributs et méthodes", visibilite: "Visibilité", derive: "Attribut dérivé", enumst: "Énumération et structure", assocls: "Association entre classes", multiplicite: "Multiplicité", role: "Rôle",
  reflexive: "Association réflexive", clsassoc: "Classe d'association", agregation: "Agrégation", composition: "Composition", heritcls: "Héritage entre classes", package: "Package et dépendance", objet: "Diagramme d'objets"
});
C.WHY = Object.assign(C.WHY || {}, {
  classe: ["Une classe décrit des objets qui partagent les mêmes attributs et les mêmes méthodes.", "Demande : le système doit-il garder plusieurs exemplaires de cette chose, avec des données propres ?"],
  attribut: ["Un attribut est une donnée simple. Une méthode est un comportement, écrite avec des parenthèses.", "Un nom avec une seule valeur : attribut. Un nom qui possède ses propres données : classe."],
  visibilite: ["+ public, - privé, # protégé.", "Attributs privés, méthodes publiques. Dans une classe mère, attributs protégés."],
  derive: ["Un attribut dérivé se calcule à partir d'autres données. Il est précédé de « / ».", "Cherche « calculé », « total », « automatiquement »."],
  enumst: ["Une énumération est une liste fermée de valeurs. Une structure regroupe des valeurs simples.", "Peux-tu écrire toutes les valeurs possibles ? Alors c'est une énumération."],
  assocls: ["Une association est un lien durable entre des objets de deux classes. Elle remplace un attribut qui répéterait l'autre classe.", "Pour chaque phrase « A verbe B », trace un trait entre A et B."],
  multiplicite: ["Le nombre placé près de la classe X dit combien de X sont liés à un objet de l'autre classe.", "Pose toujours les deux questions : pour un A, combien de B ? Pour un B, combien de A ?"],
  role: ["Un rôle précise la fonction d'une classe dans une association. Il est obligatoire s'il y a une ambiguïté.", "Deux traits entre les mêmes classes, ou un trait vers soi-même : écris les rôles."],
  reflexive: ["Une association réflexive relie des objets de la même classe. Les rôles sont indispensables.", "Remplace les noms par deux prénoms : Sami supervise Lina. Ce sont deux objets de la même classe."],
  clsassoc: ["Une classe d'association porte les données du lien lui-même, souvent entre deux côtés multiples.", "Demande : cette donnée appartient à A, à B, ou au couple (A, B) ?"],
  agregation: ["Agrégation : un tout et ses parties, mais les parties vivent sans le tout. Losange vide du côté du tout.", "Je supprime le tout. Les parties ont-elles encore un sens ?"],
  composition: ["Composition : les composants naissent et meurent avec le composite. Un composant appartient à un seul composite. Losange plein.", "Deux tests : détruit avec le tout ? un seul propriétaire ? Il faut deux oui."],
  heritcls: ["Héritage : une classe fille est une sorte de classe mère. Elle reçoit ses attributs, ses méthodes et ses associations.", "Teste la phrase « un A est un B ». Le triangle va vers B."],
  package: ["Un package regroupe des éléments par thème. La flèche «use» va de celui qui a besoin vers celui dont il a besoin.", "Regroupe ce qui change ensemble, puis évite les dépendances circulaires."],
  objet: ["Un objet est une instance avec des valeurs réelles. Son nom est souligné : nom : Classe.", "Remplace chaque type par une vraie valeur, chaque multiplicité par de vrais liens."]
});

/* ---- Diagrammes du cours ---- */
const sport = C.cls(`
Personne@1,0 | #cin : String ; #nom : String
Adherent@0,1 | -numeroAdherent : String
Coach@2,1 | -specialite : String
Inscription@1,2 | -date : Date ; -/montant : Double
Cours@0,3 | -codeCours : String ; -intitule : String
Equipement@2,3 | -idEquipement : String ; -libelle : String
Adherent --|> Personne
Coach --|> Personne
Adherent 1..* -- 1..* Cours : s'inscrit <Inscription>
Cours 1 o-- 1..* Equipement : utilise`, { gx: 90 });
const shop = C.cls(`
Client@0,0 | -idClient : int ; -nom : String
Commande@1,0 | -idCommande : int ; -statut : String ; -/montantTotal : double
LigneCommande@1,1 | -quantite : int ; -/prixSousTotal : double
Produit@0,1 | -idProduit : int ; -nom : String ; -prixUnitaire : double
Client 1 -- 0..* Commande : passe
Commande 1 *-- 1..* LigneCommande : contient
LigneCommande * -- 1 Produit : réfère`, { gx: 170, gy: 90 });
const shopObj = C.obj(`
c=alice : Client@0,0 | idClient = 101 ; nom = "Alice Dupont"
o=maCommande : Commande@1,0 | idCommande = 7701 ; statut = "VALIDEE" ; montantTotal = 64.90
l1=ligne1 : LigneCommande@0,1 | quantite = 1 ; prixSousTotal = 29.90
l2=ligne2 : LigneCommande@2,1 | quantite = 1 ; prixSousTotal = 35.00
p1=produit1 : Produit@0,2 | idProduit = 405 ; nom = "Livre UML 2.5" ; prixUnitaire = 29.90
p2=produit2 : Produit@2,2 | idProduit = 406 ; nom = "Clean Code" ; prixUnitaire = 35.00
c -- o
o -- l1
o -- l2
l1 -- p1
l2 -- p2`, { gx: 50 });
const air = C.cls(`
Client@0,0 | -nom : String
Reservation@1,0 | -numero : String ; -date : Date | +annuler() ; +confirmer()
Passager@3,0 | -nom : String
CompagnieAerienne@0,1 | -nom : String
Vol@1,1 | -numero : String ; -dateDepart : Date ; -heureDepart : Time ; -dateArrivee : Date ; -heureArrivee : Time | +ouvrirReservation() ; +fermerReservation()
Aeroport@3,1^200 | -nom : String
Ville@3,2 | -nom : String
InfosEscale@2,2 | -heureArrivee : Time ; -heureDepart : Time ; -/duree : int
CompagnieAerienne 1..* -- 1..* Vol : propose
Client 1 -- 0..* Reservation : a effectué
Reservation 0..* -- 1 Passager : concerne
Reservation 0..* -- 1 Vol : concerne
Vol 0..* -- 1 Aeroport : [|départ]
Vol 0..* -- 1 Aeroport : [|arrivée]
Vol 0..* -- 0..* Aeroport : [|escale {ordered}] <InfosEscale>
Aeroport 0..* -- 1..* Ville : dessert`, { gx: 100, gy: 80 });
const pkShop = C.pkg(`
GestionCommandes@0,0 | Panier ; LigneCommande ; Commande
GestionClients@1,0 | Client ; Profil ; Adresse
GestionCommandes ..> GestionClients : «use»`, { gx: 170 });
const pkAir = C.pkg(`
Reservation@0,0 | Client ; Reservation ; Passager
Vol@1,0 | CompagnieAerienne ; Vol ; Aeroport ; Ville ; InfosEscale
Reservation ..> Vol : «use»`, { gx: 170 });
C.ch3m = { sport, shop, shopObj, air, pkShop, pkAir };

const concepts = [
  { id: "classe", p: "p. 5 à 7",
    f: "Le diagramme de classes montre la <b>structure interne</b> du système. Il donne une vue <b>statique</b> : il ne dit rien sur le temps. Le cours le présente comme le plus important de la modélisation objet. Une <b>classe</b> est la description d'un ensemble d'objets qui partagent les mêmes attributs et les mêmes méthodes. Un objet est une <b>instance</b> de cette classe.",
    s: "La classe est le moule. Les objets sont les gâteaux. Tu dessines le moule, pas les gâteaux.",
    e: "Client est une classe. Alice et Karim sont deux objets de cette classe : chacun a son nom et son téléphone.",
    w: "C'est ce diagramme que le développeur transforme presque directement en code, puis en base de données.",
    c: "Faire une classe pour chaque nom de l'énoncé. « Date », « montant », « couleur » sont des attributs. « Le système » n'est jamais une classe.",
    l: "Les données laissées de côté au chapitre 1 reviennent ici. Les actions vues au chapitre 2 deviennent des méthodes.",
    x: "Un acteur devient-il une classe ? Seulement si le système doit <b>garder des informations</b> sur lui. Le Client, oui : on enregistre son nom. Un simple internaute qui consulte un catalogue, non.",
    m: C.cls("Vehicule@0,0 | -marque : String ; -anneeFabrication : int ; -/age : int | +demarrer() ; +arreter()"), mc: "Trois compartiments : nom, attributs, méthodes. D'après l'exemple du cours (p. 11), légèrement réduit.",
    q: [Q("cla1", "classe", "enonce", "« Chaque chambre a un numéro et un prix par nuit. » Combien de classes ?", [
      no("Trois : Chambre, Numéro, Prix", "Le numéro et le prix n'ont pas de données propres. Une seule valeur suffit pour chacun."), ok("Une : Chambre, avec deux attributs", "La chambre existe en plusieurs exemplaires, avec ses propres données."), no("Aucune, une chambre est un acteur", "Une chambre n'utilise pas le système. Elle est décrite par lui.")]),
      Q("cla2", "classe", "diagramme", "Que ne peut-on pas lire dans un diagramme de classes ?", [
      no("Les données d'un client", "Ce sont ses attributs."), no("Combien de commandes un client peut passer", "C'est une multiplicité."), ok("L'ordre des étapes d'une commande", "La vue est statique. L'ordre se lit dans une séquence ou une activité.")])] },
  { id: "attribut", p: "p. 7 et 8",
    f: "Un <b>attribut</b> est une donnée d'une classe : <b>visibilité nom : type</b>, avec en option une multiplicité, une contrainte et une valeur par défaut. Une <b>méthode</b> est un comportement : <b>visibilité nom(paramètres) : type de retour</b>.",
    s: "Attribut : ce que l'objet <b>sait</b>. Méthode : ce que l'objet <b>sait faire</b>.",
    e: "-prixUnitaire : double est un attribut. +calculerTotal() : double est une méthode.",
    w: "Le bon choix entre attribut et classe est la question la plus fréquente en examen.",
    c: "Écrire l'identifiant d'une autre classe comme attribut : « idClient » dans Commande. Le lien est déjà montré par l'<b>association</b>. Les clés étrangères appartiennent à la base de données.",
    l: "Au chapitre 4, chaque message reçu par un objet doit correspondre à une <b>méthode de sa classe</b>.",
    x: "« Un vol est ouvert puis fermé à la réservation. » Le cours (étude de cas de la compagnie aérienne) en fait deux méthodes, ouvrirReservation() et fermerReservation(), car ouvrir et fermer sont des actions. <b>Variante :</b> un attribut statut, modifié par ces méthodes, est aussi défendable.",
    q: [Q("att1", "attribut", "enonce", "« Un aéroport a un nom et dessert plusieurs villes. Un vol part d'un aéroport. » Aéroport est :", [
      no("un attribut de Vol, de type String", "L'aéroport a ses propres données et ses propres liens. Une chaîne de caractères ne suffit pas."), ok("une classe", "Notion complexe, avec un nom et des liens vers des villes."), no("une méthode de Vol", "Ce n'est pas une action.")]),
      Q("att2", "attribut", "notation", "Quelle écriture est correcte pour une méthode ?", [
      no("-annuler : boolean", "Sans parenthèses, c'est un attribut."), ok("+annuler() : boolean", "Visibilité, nom, parenthèses, type de retour."), no("annuler() +", "La visibilité se place au début.")])] },
  { id: "visibilite", p: "p. 9 et 22",
    f: "<b>+</b> public : accessible partout. <b>-</b> privé : accessible seulement dans la classe. <b>#</b> protégé : accessible dans la classe et ses classes filles.",
    s: "+ : la vitrine. - : le tiroir fermé. # : la maison de famille, les enfants ont la clé.",
    e: "Le solde d'un compte est privé. On le modifie par la méthode publique deposer().",
    w: "Protéger les données évite qu'une autre classe les change sans contrôle.",
    c: "Laisser les attributs privés dans une classe mère. La prof précise (p. 22) que les attributs de la classe mère sont <b>protégés (#)</b>, pour que les filles y accèdent.",
    l: "Au chapitre 4, on peut appeler une méthode d'un autre objet seulement si elle est <b>visible</b> depuis la classe qui appelle.",
    x: "En l'absence d'indication, choisis : attributs privés, méthodes publiques, attributs protégés dans les classes mères. Cette règle suffit pour presque tous les exercices.",
    q: [Q("vis1", "visibilite", "notation", "Personne est la mère de Client et d'Employé. Comment noter son attribut nom ?", [
      no("+nom : String", "Tout le monde pourrait le modifier."), no("-nom : String", "Client et Employé n'y auraient pas accès directement."), ok("#nom : String", "Protégé : la classe et ses filles.")])] },
  { id: "derive", p: "p. 8 et 10",
    f: "Un attribut <b>dérivé</b> se calcule à partir d'autres attributs. Il est précédé d'une barre oblique : <b>/age</b>.",
    s: "Tu ne le saisis pas, tu le déduis.",
    e: "L'âge d'un véhicule : année courante moins année de fabrication. Le total d'une commande : somme des lignes.",
    w: "La barre montre que tu as lu « calculé » dans l'énoncé.",
    c: "Mettre « / » devant tous les montants. Un prix unitaire est saisi : pas de barre. Un total est calculé : barre.",
    l: "Le calcul est souvent fait par une <b>méthode</b> au chapitre 4, comme calculerTotal().",
    x: "Attribut dérivé ou méthode ? Les deux sont possibles. /montantTotal montre une information que l'on peut lire. calculerTotal() montre l'action de la produire. Tu peux mettre les deux.",
    q: [Q("der1", "derive", "enonce", "« Le système calcule automatiquement le tarif de chaque inscription. »", [
      no("-tarif : double", "Tu perds l'information « calculé »."), ok("-/tarif : double", "La barre oblique signale une valeur dérivée."), no("Une classe Tarif", "Il n'a aucune donnée propre dans cet énoncé.")])] },
  { id: "enumst", p: "p. 12 et 13",
    f: "«enumeration» définit une <b>liste fermée</b> de valeurs, comme les jours de la semaine. «structure» regroupe des valeurs simples qui forment un tout, comme une date ou une adresse.",
    s: "Énumération : un menu déroulant. Structure : une fiche avec plusieurs cases.",
    e: "Jour : Lundi, Mardi… est une énumération. Adresse : rue, code postal, ville est une structure.",
    w: "Tu évites des types vagues, et tu montres les valeurs autorisées par l'énoncé.",
    c: "Créer une classe fille par valeur : CommandePayee, CommandeLivree. Le statut change dans le temps. Un objet ne change pas de classe.",
    l: "Ces types s'utilisent dans les attributs : -statut : StatutCommande.",
    x: "Structure ou classe ? Une adresse simple peut être une structure. Mais si une même adresse est partagée par plusieurs clients, ou si un client en a plusieurs, une classe avec une association devient plus claire. Le cours le fait dans GestionClients (p. 27).",
    m: C.cls("Commande@0,0 | -date : Date ; -statut : Statut | +annuler()\n«enumeration» Statut@1,0 | EN_COURS ; PAYEE ; LIVREE\n«structure» Adresse@2,0 | rue : String ; codePostal : String ; ville : String", { gx: 60 }), mc: "Une classe et deux types. L'énumération donne la liste complète des valeurs.",
    q: [Q("enu1", "enumst", "enonce", "« Une chambre est simple, double ou suite. Le prix dépend seulement de la saison. » Quel choix est le plus simple ?", [
      ok("Un attribut type, avec une énumération", "Trois valeurs connues, sans donnée ni comportement propre."), no("Trois classes filles de Chambre", "Elles n'auraient aucun attribut ni aucune méthode en plus."), no("Trois associations", "Un type n'est pas un lien entre objets.")])] },
  { id: "assocls", p: "p. 14",
    f: "Une association est une <b>relation</b> entre deux classes (binaire) ou plus (n-aire). Elle décrit les liens possibles entre leurs objets. Elle peut porter un nom, souvent un verbe.",
    s: "Un trait veut dire : « ces objets se connaissent et on veut s'en souvenir ».",
    e: "Un client <b>passe</b> une commande. On veut retrouver les commandes d'un client : association.",
    w: "Sans associations, tu as une liste de fiches isolées. Le système ne peut rien retrouver.",
    c: "Tracer un trait pour une <b>action passagère</b>. « Le client consulte le catalogue » n'est pas un lien à mémoriser. C'est un cas d'utilisation.",
    l: "Au chapitre 1, l'association relie un acteur et un cas : « il utilise ». Ici, elle relie deux classes : « on garde le lien ». Même mot, autre sens.",
    x: "Cherche les liens indirects avant d'ajouter un trait. Si Client est lié à Commande et Commande à Produit, le trait Client–Produit est inutile, sauf si l'énoncé parle d'un autre lien, comme des favoris.",
    m: C.cls("Client@0,0 | -nom : String\nCommande@1,0 | -date : Date\nClient 1 -- 0..* Commande : passe", { gx: 150 }), mc: "Se lit dans les deux sens : un client passe des commandes, une commande est passée par un client.",
    q: [Q("asl1", "assocls", "diagramme", "Quelle phrase donne une association entre classes ?", [
      no("« Le visiteur consulte le programme. »", "C'est un cas d'utilisation. Rien n'est mémorisé."), ok("« Un article appartient à une catégorie. »", "Un lien durable entre deux objets, qu'on veut retrouver."), no("« Le système vérifie le solde. »", "C'est une action, pour la séquence ou l'activité.")])] },
  { id: "multiplicite", p: "p. 15 et 16",
    f: "La multiplicité donne le <b>nombre d'objets</b> d'une classe liés à <b>un</b> objet de l'autre classe. Elle s'écrit à chaque extrémité : <b>1</b>, <b>0..1</b>, <b>1..*</b>, <b>0..*</b> (ou *), ou un nombre exact. Le nombre placé <b>près de la classe X</b> répond à : « combien de X ? ».",
    s: "Mets ton doigt sur une classe et dis « un seul ». Regarde de l'autre côté : le nombre là-bas te dit combien.",
    e: "Société 1 – 1..* Personne : une société emploie au moins une personne. Une personne travaille dans une seule société.",
    w: "C'est la règle de gestion la plus précise du dessin. En examen, une multiplicité inversée coûte plus cher qu'un attribut oublié.",
    c: "Placer le nombre du mauvais côté. « Un client passe plusieurs commandes » : l'étoile est du côté de <b>Commande</b>, pas de Client.",
    l: "Dans un diagramme d'objets, chaque multiplicité se vérifie en <b>comptant les liens</b>.",
    x: "Le minimum est souvent caché. « Un client peut passer des commandes » : 0..*. « Une commande contient des articles » : au moins un, donc 1..*. <b>À signaler dans les supports :</b> page 32, le texte dit « une ou plusieurs commandes » et le diagramme écrit 0..*. Un client inscrit qui n'a encore rien commandé justifie le 0. Si le texte dit clairement « une ou plusieurs », 1..* est aussi accepté.",
    m: C.cls("Etudiant@0,0 | -nom : String\nFiliere@1,0 | -intitule : String\nEtudiant 1..* -- 1 Filiere : suit", { gx: 150 }), mc: "Pour 1 étudiant : exactement 1 filière. Pour 1 filière : au moins 1 étudiant.",
    q: [Q("mul1", "multiplicite", "multiplicite", "« Un médecin suit plusieurs patients. Chaque patient a un seul médecin traitant. » Comment noter ?", [
      no("Medecin 0..* — 1 Patient", "Tu lis : pour un médecin, un seul patient. C'est inversé."), ok("Medecin 1 — 0..* Patient", "Pour un médecin, plusieurs patients. Pour un patient, un seul médecin."), no("Medecin 1..* — 1..* Patient", "Un patient aurait alors plusieurs médecins traitants.")]),
      Q("mul2", "multiplicite", "multiplicite", "Commande 1 — 1..* Ligne. Laquelle de ces situations est interdite ?", [
      no("Une commande avec douze lignes", "L'étoile l'autorise."), ok("Une commande sans aucune ligne", "Le minimum est 1 du côté des lignes."), no("Deux commandes différentes", "Rien ne limite le nombre total de commandes.")]),
      Q("mul3", "multiplicite", "multiplicite", "« Une place peut être réservée par un client au maximum, ou rester libre. » Du côté de Client :", [
      no("1", "Une place libre serait impossible."), ok("0..1", "Zéro client si elle est libre, un seul sinon."), no("0..*", "Plusieurs clients auraient la même place.")])] },
  { id: "role", p: "p. 17",
    f: "Un <b>rôle</b> est un nom placé à l'extrémité d'une association. Il précise la fonction de la classe dans ce lien. Il devient <b>indispensable</b> quand plusieurs associations relient les mêmes classes, ou quand l'association est réflexive.",
    s: "Le nom de la classe dit ce que l'objet <b>est</b>. Le rôle dit ce qu'il <b>fait ici</b>.",
    e: "Personne est « employé », Société est « employeur ».",
    w: "Sans rôle, deux traits entre Vol et Aéroport se ressemblent. Lequel est le départ ?",
    c: "Créer deux classes AeroportDepart et AeroportArrivee. Tunis-Carthage est les deux à la fois, selon le vol. Le cours refuse cette solution : c'est un rôle, pas un type.",
    l: "Comme au chapitre 1 : un acteur est un rôle. Une même personne peut en avoir plusieurs.",
    x: "Avec un rôle clair, le nom de l'association devient inutile. Mettre les deux surcharge le dessin.",
    m: C.cls("Vol@0,0 | -numero : String ; -heureDepart : Time ; -heureArrivee : Time\nAeroport@1,0^110 | -nom : String\nVol 0..* -- 1 Aeroport : [|départ]\nVol 0..* -- 1 Aeroport : [|arrivée]", { gx: 190 }), mc: "Solution retenue par le cours : une seule classe Aéroport, deux associations, deux rôles.",
    q: [Q("rol1", "role", "relation", "« Un match oppose une équipe à domicile et une équipe en déplacement. »", [
      no("Deux classes EquipeDomicile et EquipeDeplacement", "La même équipe joue parfois à domicile, parfois en déplacement. Ce sont les mêmes objets."), ok("Deux associations entre Match et Equipe, avec deux rôles", "Le rôle change selon le match, pas la nature de l'équipe."), no("Une association de multiplicité 1", "Il y a deux équipes par match.")])] },
  { id: "reflexive", p: "p. 18",
    f: "Une association <b>réflexive</b> relie une classe à <b>elle-même</b>. Elle lie deux objets différents de la même classe. Les <b>rôles</b> sont obligatoires pour distinguer les deux côtés.",
    s: "Un employé dirige un autre employé. Les deux sont des employés.",
    e: "Dans le cours : Employé, avec les rôles superviseur et ouvrier.",
    w: "Elle évite de dupliquer une classe : Chef et Employé auraient presque les mêmes attributs.",
    c: "Oublier les rôles. Sans eux, on ne sait pas quel côté dirige l'autre.",
    l: "La trace réflexive existe aussi en séquence, avec un autre sens : là, un <b>même</b> objet s'envoie un message.",
    x: "Lis bien les minimums. Le grand directeur n'a pas de superviseur. Si l'énoncé le mentionne, le côté superviseur doit accepter 0. Dans l'exemple du cours, il est noté 1..*, donc chaque ouvrier a au moins un superviseur.",
    m: C.cls("Employe@0,0 | -matricule : String ; -nom : String\nEmploye 0..1 -- 0..* Employe : dirige [superviseur|ouvrier]"), mc: "Variante de l'exemple du cours : ici, un employé a un superviseur au plus.",
    q: [Q("ref21", "reflexive", "relation", "« Un cours peut avoir d'autres cours comme prérequis. »", [
      no("Une classe Prerequis reliée à Cours", "Un prérequis est un cours. Tu créerais des doublons."), ok("Une association réflexive sur Cours, avec les rôles", "Un cours est lié à d'autres cours : prérequis d'un côté, suivant de l'autre."), no("Cours hérite de Cours", "Une classe n'hérite jamais d'elle-même.")])] },
  { id: "clsassoc", p: "p. 19",
    f: "Une <b>classe d'association</b> porte les informations <b>du lien</b>. Elle est reliée au milieu de l'association par des pointillés. On l'utilise surtout quand les deux côtés sont multiples (* – *).",
    s: "Une donnée cherche sa maison. Elle n'est ni chez A, ni chez B. Elle habite sur le pont entre les deux.",
    e: "Un client commande plusieurs produits, un produit est commandé par plusieurs clients. La quantité et la date appartiennent à la <b>commande</b>, donc au lien.",
    w: "Placer cette donnée au mauvais endroit rend le modèle faux. La note d'un étudiant dans l'étudiant ? Il n'aurait qu'une seule note pour toutes ses matières.",
    c: "L'utiliser quand un côté vaut 1. La donnée peut alors être placée simplement dans la classe du côté multiple.",
    l: "Dans une base de données, elle devient souvent une table intermédiaire.",
    x: "<b>Limite à connaître :</b> avec une classe d'association, il existe au plus <b>un</b> lien entre deux mêmes objets. Si un client peut commander deux fois le même produit à des dates différentes, une classe normale Commande, avec deux associations, est plus juste. <b>Dans l'application du cours (p. 24)</b>, Adhérent et Cours sont 1..* – 1..*, avec Inscription au milieu. Si tu remplaces Inscription par une classe normale, elle est liée à exactement 1 Adhérent et 1 Cours.",
    m: C.cls("Etudiant@0,0 | -nom : String\nMatiere@2,0 | -intitule : String\nNote@1,1 | -valeur : double ; -date : Date\nEtudiant 0..* -- 1..* Matiere : est évalué <Note>", { gx: 60 }), mc: "La note dépend du couple (étudiant, matière).",
    q: [Q("cas31", "clsassoc", "relation", "« Un acteur joue dans plusieurs films, un film a plusieurs acteurs. Chaque participation a un cachet. » Où va le cachet ?", [
      no("Dans Acteur", "Il aurait le même cachet pour tous ses films."), no("Dans Film", "Tous les acteurs du film seraient payés pareil."), ok("Dans une classe d'association Participation", "Le cachet dépend du couple (acteur, film).")])] },
  { id: "agregation", p: "p. 20",
    f: "L'<b>agrégation</b> est une association « tout et parties ». Le losange <b>vide</b> est du côté du <b>tout</b>. Les parties peuvent <b>exister sans le tout</b>.",
    s: "Une équipe et ses joueurs. L'équipe disparaît, les joueurs restent.",
    e: "Bibliothèque ◇ – 1..* Documents dans le cours. Un cours ◇ – Équipement dans l'application.",
    w: "Elle précise une idée d'appartenance, sans dire que les parties sont détruites.",
    c: "Mettre le losange du côté de la partie. Il touche toujours le tout.",
    l: "Une composition est une agrégation plus forte. Les deux restent des associations, avec leurs multiplicités.",
    x: "Agrégation ou simple association ? La frontière est souvent floue. Si l'énoncé dit « composé de », « regroupe », « fait partie de », l'agrégation est justifiée. Sinon, une association simple n'est pas une faute. Dis en une phrase pourquoi tu as choisi.",
    m: C.cls("Equipe@0,0 | -nom : String\nJoueur@1,0 | -numero : int\nEquipe 0..1 o-- 11..* Joueur", { gx: 150 }), mc: "L'équipe est dissoute : les joueurs existent encore.",
    q: [Q("agr1", "agregation", "relation", "« Un parcours touristique regroupe plusieurs monuments. Un monument figure dans plusieurs parcours. »", [
      no("Composition", "Un monument appartient à plusieurs parcours, et il ne disparaît pas avec eux. Deux tests échoués."), ok("Agrégation, losange du côté du parcours", "Un tout et ses parties, mais les monuments vivent sans lui."), no("Héritage", "Un monument n'est pas une sorte de parcours.")])] },
  { id: "composition", p: "p. 21",
    f: "La <b>composition</b> est une agrégation forte. Le losange est <b>plein</b>. La destruction du composite entraîne la destruction de ses composants. Du côté du composite, la multiplicité est <b>au maximum 1</b>.",
    s: "Un livre et ses pages. Tu brûles le livre, les pages brûlent avec.",
    e: "Tableau ◆ – 7 Colonnes dans le cours. Commande ◆ – 1..* LigneCommande.",
    w: "Elle dit qui est responsable de la vie des objets. Au chapitre 4, le composite crée ses composants.",
    c: "Croire qu'« important » veut dire composition. Un vol ne peut pas partir sans avion, mais l'avion n'est pas détruit après le vol.",
    l: "Le cours vérifie ce choix avec un <b>diagramme d'objets</b> : si un composant est lié à deux composites, ce n'est pas une composition.",
    x: "L'étude de cas de la compagnie aérienne donne le piège parfait. Une escale appartient-elle à un seul vol ? Le cours montre l'objet Paris : Escale lié à vol1 <b>et</b> à vol2. La composition est donc refusée, et l'agrégation gardée.",
    m: C.cls("Commande@0,0 | -date : Date\nLigneCommande@1,0 | -quantite : int\nCommande 1 *-- 1..* LigneCommande", { gx: 150 }), mc: "Supprimer la commande supprime ses lignes. Une ligne n'a qu'une commande.",
    q: [Q("com1", "composition", "relation", "« Un immeuble est composé d'appartements. Quand il est démoli, ils disparaissent. »", [
      ok("Composition, losange plein du côté d'Immeuble", "Un seul immeuble par appartement, et la destruction se propage."), no("Agrégation", "Les appartements survivraient à la démolition."), no("Composition, losange du côté d'Appartement", "Le losange touche le composite, donc l'immeuble.")]),
      Q("com2", "composition", "multiplicite", "Pourquoi Commande 1..* ◆— Ligne est-il faux ?", [
      no("Parce qu'il manque un nom", "Le nom est facultatif."), ok("Parce qu'un composant a un seul composite", "La multiplicité du côté du losange plein ne dépasse pas 1."), no("Parce qu'il faut un losange vide", "Le losange est peut-être juste. C'est la multiplicité qui pose problème.")])] },
  { id: "heritcls", p: "p. 22",
    f: "L'<b>héritage</b>, ou généralisation, relie une classe <b>fille</b> à une classe <b>mère</b>. La fille reçoit les attributs, les méthodes et les associations de la mère, puis ajoute les siens. Le triangle vide pointe vers la mère. Une classe <b>abstraite</b> n'a pas d'instance directe.",
    s: "Test de la phrase : « un livre <b>est un</b> article ». Si elle sonne juste, tu peux hériter.",
    e: "Dans le cours : Livre, Disque et Vidéo héritent d'Article. Livre a lui-même deux filles : Broché et Poche.",
    w: "Tu écris une seule fois ce qui est commun. Et l'énoncé le dit souvent : « on distingue », « deux types de ».",
    c: "Confondre « <b>est un</b> » et « <b>a un</b> ». Une voiture a un moteur : composition. Une voiture est un véhicule : héritage.",
    l: "Même flèche que l'héritage entre acteurs (chapitre 1). Ici, on hérite de données et de comportements, pas de droits d'accès.",
    x: "Une fille sans attribut, sans méthode et sans association propre est suspecte. Une <b>énumération</b> suffit peut-être. Un héritage ne porte jamais de multiplicité.",
    m: C.cls("Article@1,0 | #reference : String ; #prix : double\nLivre@0,1 | -auteur : String\nDisque@1,1 | -interprete : String\nVideo@2,1 | -duree : int\nLivre --|> Article\nDisque --|> Article\nVideo --|> Article", { gx: 40 }), mc: "D'après le cours (p. 22). Attributs protégés dans la mère. Les attributs des filles sont un exemple ajouté.",
    q: [Q("hec1", "heritcls", "relation", "« Parmi les personnes, on distingue les membres, qui ont un numéro, et les entraîneurs, qui ont une spécialité. »", [
      no("Personne a deux associations vers Membre et Entraîneur", "Un membre n'est pas relié à une personne : il en est une."), ok("Membre et Entraîneur héritent de Personne", "« On distingue » annonce des sortes de personnes, chacune avec sa donnée."), no("Un attribut type dans Personne", "Où mettre le numéro et la spécialité ? Ils seraient vides la moitié du temps.")])] },
  { id: "package", p: "p. 26, 27 et 50",
    f: "Un <b>package</b> regroupe des éléments UML. Il apporte la <b>modularité</b>, l'<b>organisation</b> et la <b>gestion des dépendances</b>. Une dépendance se note par une flèche en pointillés «use», du package qui a besoin vers celui dont il a besoin.",
    s: "Des tiroirs avec une étiquette. Et une flèche quand un tiroir a besoin d'un autre.",
    e: "Dans le cours, SystemeECommerce contient GestionCommandes et GestionClients. Le premier utilise le second.",
    w: "Avec trente classes, plus personne ne lit le dessin. Trois packages le rendent clair.",
    c: "Ranger par ordre alphabétique ou par taille. On range par <b>thème</b> : ce qui change ensemble reste ensemble.",
    l: "Une dépendance entre packages vient d'une association entre deux de leurs classes.",
    x: "Les dépendances circulaires sont à éviter (p. 26). Si A utilise B et B utilise A, on ne peut plus modifier l'un sans l'autre. Pour la compagnie aérienne, le cours propose deux packages : Réservation et Vol.",
    m: pkShop, mc: "D'après le cours (p. 27). Les commandes ont besoin des clients, l'inverse n'est pas dessiné.",
    q: [Q("pac1", "package", "relation", "Réservation est lié à Vol. Un vol peut exister sans connaître les réservations. Quelle flèche ?", [
      ok("Package Réservation vers package Vol", "Celui qui a besoin de l'autre porte la flèche."), no("Package Vol vers package Réservation", "Le vol ne dépend pas des réservations."), no("Une flèche dans chaque sens", "Tu crées une dépendance circulaire.")])] },
  { id: "objet", p: "p. 29 à 33",
    f: "Le diagramme d'<b>objets</b> montre des <b>instances</b> et leurs <b>liens</b> à un <b>instant donné</b>. Le nom est souligné : <b>nom : Classe</b>. Les attributs ont des valeurs réelles. Un lien est une instance d'association : il n'a pas de multiplicité.",
    s: "Le diagramme de classes est le plan de la maison. Le diagramme d'objets est la photo de ta maison, un mardi à 10 h.",
    e: "alice : Client, avec nom = \"Alice Dupont\", liée à maCommande : Commande.",
    w: "Le cours lui donne deux usages : <b>vérifier</b> un modèle de classes sur un cas réel, et <b>expliquer</b> une situation complexe.",
    c: "Écrire des types au lieu de valeurs : « nom : String ». Ce serait encore une classe.",
    l: "Il prépare le chapitre 4 : dans une séquence objet, les participants sont ces mêmes objets.",
    x: "C'est ton meilleur outil de contrôle. Tu hésites entre composition et agrégation, ou entre 1 et * ? Dessine trois objets. Si un cas permis par l'énoncé devient impossible, ton diagramme de classes est faux.",
    m: C.obj("a=alice : Client@0,0 | nom = \"Alice Dupont\"\nc=maCommande : Commande@1,0 | statut = \"VALIDEE\"\na -- c : passe", { gx: 150 }), mc: "Extrait de l'exemple du cours (p. 33) : deux objets, un lien, aucune multiplicité.",
    q: [Q("obj1", "objet", "notation", "Comment noter un objet ?", [
      no("Client : alice", "L'ordre est inversé."), ok("alice : Client, souligné", "Nom de l'instance, deux-points, nom de la classe."), no("«Client» alice", "Les guillemets servent aux stéréotypes.")]),
      Q("obj2", "objet", "multiplicite", "Classes : Commande 1 — 1..* Ligne. Une photo montre l'objet cmd5 : Commande sans aucun lien. Que conclure ?", [
      ok("L'état est interdit par le diagramme de classes", "Chaque commande doit avoir au moins une ligne. Soit la photo est impossible, soit la multiplicité est fausse."), no("Tout va bien, la commande est nouvelle", "Dans ce cas, le modèle aurait dû écrire 0..*."), no("Il manque un losange", "Le losange ne change pas le nombre de liens.")])] }
];

const tadM = C.cls(`
Personne@0,0 | #nom : String ; #email : String
Client@0,1 | -telephone : String
Organisateur@1,0 | -societe : String
Evenement@2,0 | -titre : String ; -date : Date | +annuler()
Achat@0,2.1 | -numero : String ; -date : Date ; -/total : double | +calculerTotal()
Billet@1,2.1 | -code : String ; -prix : double
Categorie@2,1 | -nom : String ; -prix : double ; -nbPlaces : int
Lieu@3,0 | -nom : String ; -ville : String
Paiement@0,3.1 | -mode : ModePaiement ; -montant : double
«enumeration» ModePaiement@1,3.1 | CARTE ; PORTEFEUILLE
Client --|> Personne
Organisateur --|> Personne
Organisateur 1 -- 0..* Evenement : gère
Evenement 0..* -- 1 Lieu : a lieu dans
Evenement 1 *-- 1..* Categorie
Client 1 -- 0..* Achat : effectue
Achat 1 *-- 1..* Billet
Billet 0..* -- 1 Categorie : donne accès à
Achat 1 -- 1 Paiement : est réglé par`, { gx: 90, gy: 88 });
const sub = ids => { const s = new Set(ids); return { kind: "cls", nodes: tadM.nodes.filter(n => s.has(n.id)), edges: tadM.edges.filter(e => s.has(e.from) && s.has(e.to)) }; };
const tad = [
  { id: "ep31", t: "Épisode 8. Ranger les données", txt: "Chaque événement a un titre et une date. Il a lieu dans un lieu, défini par son nom et sa ville. Un même lieu accueille plusieurs événements. Un organisateur, connu par son nom, son e-mail et sa société, gère ses événements.",
    ask: "Quelles sont les classes, et quelles sont les simples données ? Donne les multiplicités dans les deux sens.",
    good: "<b>Trois classes :</b> Evenement, Lieu et Organisateur. Titre, date, nom, ville sont des attributs. <b>Lieu est une classe :</b> il a ses propres données et il est partagé. <b>Multiplicités :</b> un événement a 1 lieu, un lieu accueille 0..* événements. Un organisateur gère 0..* événements, un événement a 1 organisateur.",
    m: C.cls("Organisateur@0,0 | -nom : String ; -email : String ; -societe : String\nEvenement@1,0 | -titre : String ; -date : Date | +annuler()\nLieu@2,0 | -nom : String ; -ville : String\nOrganisateur 1 -- 0..* Evenement : gère\nEvenement 0..* -- 1 Lieu : a lieu dans", { gx: 150 }),
    st: "Evenement : L'événement est au centre : il a plusieurs données et existe en plusieurs exemplaires.\nLieu : Un lieu partagé par plusieurs événements : une classe, pas un texte recopié.\nOrganisateur : Le système garde ses informations, et l'événement est relié à lui." },
  { id: "ep32", t: "Épisode 9. Le tout et ses parties", txt: "Un événement est découpé en catégories (nom, prix, nombre de places), qui n'existent que pour cet événement. Un client, connu par son nom, son e-mail et son téléphone, effectue des achats. Un achat est composé de billets. Chaque billet donne accès à une catégorie. Le total de l'achat est calculé.",
    ask: "Où vois-tu une composition ? Où vois-tu un attribut dérivé ? Et que faire du nom et de l'e-mail, présents chez l'organisateur et chez le client ?",
    good: "<b>Deux compositions :</b> Evenement ◆ Categorie et Achat ◆ Billet. Dans les deux cas, les parties disparaissent avec le tout et n'ont qu'un seul propriétaire. <b>/total est dérivé.</b> Le nom et l'e-mail communs vont dans une classe mère <b>Personne</b>, avec des attributs protégés. Billet et Categorie : simple association, car la catégorie ne meurt pas avec le billet.",
    m: sub(["Personne", "Client", "Organisateur", "Evenement", "Achat", "Billet", "Categorie", "Lieu"]),
    st: "Organisateur,Evenement,Lieu : Ce que nous avions déjà.\nCategorie : « N'existent que pour cet événement » : composition, losange plein du côté d'Evenement.\nPersonne,Client : Nom et e-mail sont communs : classe mère, attributs #.\nAchat : Un client effectue 0..* achats. Le total est calculé : barre oblique.\nBillet : L'achat est composé de billets. Chaque billet pointe vers une seule catégorie." },
  { id: "ep33", t: "Épisode 10. Vérifier avec une photo", txt: "Samedi, Yasmine achète deux billets à 40 dinars en zone A, pour le concert Nuit d'été. Elle règle 80 dinars par carte.",
    ask: "Décris la photo : quels objets, quelles valeurs, quels liens ? Le diagramme de classes l'autorise-t-il ?",
    good: "<b>Six objets :</b> yasmine, un achat, deux billets, une catégorie, un événement. Les deux billets sont liés à la <b>même</b> catégorie : c'est permis, car son côté Billet vaut 0..*. L'achat a deux billets : 1..* est respecté. Le paiement et ses modes complètent le modèle de classes : avec deux modes fixes, une énumération suffit.",
    m: C.obj("y=yasmine : Client@0,0 | nom = \"Yasmine\"\na=achat12 : Achat@1,0 | date = 12/07 ; total = 80\nb1=b1 : Billet@0,1 | code = \"A-101\" ; prix = 40\nb2=b2 : Billet@2,1 | code = \"A-102\" ; prix = 40\nk=zoneA : Categorie@1,2 | nom = \"A\" ; prix = 40\ne=concert : Evenement@2,2 | titre = \"Nuit d'été\"\ny -- a\na -- b1\na -- b2\nb1 -- k\nb2 -- k\nk -- e", { gx: 60 }),
    st: "y,a : Yasmine a un achat. Pour cet achat, il y a une seule cliente.\nb1,b2 : Deux billets liés au même achat : la composition 1..* est respectée.\nk : Les deux billets partagent la catégorie zoneA.\ne : La catégorie appartient à un seul événement." }
];

const story = { t: "Le plan de la salle", intro: "Le concert est fini. La salle est vide. Tu montes dans la régie avec l'architecte. Plus de conversation, plus de mouvement : seulement ce qui existe.",
  s: [
    ["Le moule à billets", "Sur la table, un moule en métal. Il a trois lignes gravées : code, prix, zone. À côté, une pile de billets sortis du moule. Chacun a un code différent.", "Le moule est la <b>classe</b>. Les billets sont les <b>objets</b>.", "classe"],
    ["Le tiroir, la vitrine, la clé de famille", "Le bureau a un tiroir fermé, une vitrine ouverte, et une petite clé dorée donnée aux enfants de la maison.", "Tiroir : <b>-</b> privé. Vitrine : <b>+</b> public. Clé dorée : <b>#</b> protégé.", "visibilite"],
    ["Le pont et ses deux panneaux", "Un pont relie la tour Client et la tour Achat. À chaque bout, un panneau avec un nombre. Tu te places devant Client, un seul client. Tu regardes le panneau de l'autre côté : il dit combien d'achats.", "On lit le nombre <b>à l'autre bout</b> : la <b>multiplicité</b>.", "multiplicite"],
    ["La maison sur le pont", "Au milieu du pont entre Artiste et Concert, une petite maison. On y garde le cachet. Il n'est ni dans la tour Artiste, ni dans la tour Concert.", "La maison sur le pont est la <b>classe d'association</b>.", "clsassoc"],
    ["Le bouquet et la bougie", "Sur le bureau, un bouquet dans un vase transparent. Le vase casse : les fleurs restent. À côté, une bougie noire et sa flamme. La bougie fond : la flamme disparaît.", "Vase transparent : losange vide, <b>agrégation</b>. Bougie noire : losange plein, <b>composition</b>.", "composition"],
    ["L'arbre de famille", "Au mur, un arbre. Tout en haut, Personne. En dessous, Client et Organisateur. Chaque enfant montre du doigt son parent.", "L'enfant montre le parent : le triangle de l'<b>héritage</b> va vers le haut.", "heritcls"],
    ["Le miroir", "Un grand miroir. Le régisseur se regarde et donne un ordre à… un autre régisseur, son assistant. Ils portent deux badges différents : chef, assistant.", "Même classe des deux côtés, deux badges : <b>réflexive avec rôles</b>.", "reflexive"],
    ["Les caisses étiquetées", "Au fond, deux grandes caisses : VENTES et SALLE. Une corde en pointillés part de VENTES et va jusqu'à SALLE.", "Les caisses sont les <b>packages</b>. La corde est la dépendance <b>«use»</b>.", "package"],
    ["La photo punaisée", "Une photo est punaisée au mur. Date : samedi, 21 h. On y voit Yasmine, ses deux billets, la zone A. Tout est réel.", "La photo est le <b>diagramme d'objets</b> : un instant, de vraies valeurs.", "objet"]
  ], end: "Rien ne bouge dans cette pièce. Si tu as envie d'ajouter « ensuite » ou « puis », tu es dans le mauvais chapitre." };

const fiche = {
  intro: "Une seule question : de quoi le système est-il fait, et combien d'objets sont liés entre eux ?",
  defs: [["Classe", "Description d'objets qui partagent attributs et méthodes."], ["Objet", "Instance d'une classe, avec des valeurs réelles, à un instant donné."], ["Attribut dérivé", "Calculé à partir d'autres données. Précédé de « / »."], ["Association", "Lien durable entre objets, avec une multiplicité à chaque bout."], ["Classe d'association", "Porte les données du lien."], ["Agrégation", "Tout et parties. Les parties survivent."], ["Composition", "Tout et parties. Les parties disparaissent avec le tout. Un seul propriétaire."], ["Héritage", "« Est une sorte de ». La fille reçoit tout de la mère."], ["Package", "Groupe d'éléments par thème, avec ses dépendances."]],
  head: ["Élément", "Où", "Dessin", "Se lit"],
  notation: [["Classe", "3 cases", "nom, attributs, méthodes", "-nom : Type, +methode()"], ["Visibilité", "devant le nom", "+ - #", "public, privé, protégé"], ["Association", "entre deux classes", "trait continu", "nombres aux deux bouts"], ["Agrégation", "côté du tout", "losange vide", "regroupe"], ["Composition", "côté du composite", "losange plein, max 1", "est composé de"], ["Héritage", "fille vers mère", "triangle vide", "est un"], ["Classe d'association", "milieu du trait", "pointillés", "données du lien"], ["Dépendance", "entre packages", "pointillés, «use»", "a besoin de"], ["Objet", "diagramme d'objets", "nom : Classe souligné", "attribut = valeur"]],
  diff: [["Classes", "Objets"], ["Définitions générales", "Exemples réels"], ["nom : String", "nom = \"Alice\""], ["Associations avec multiplicités", "Liens sans multiplicité"], ["Toujours vrai", "Vrai à un instant"], ["Sert à concevoir", "Sert à vérifier"]],
  traps: ["Inverser une multiplicité.", "Oublier une multiplicité à un bout.", "Mettre une clé étrangère en attribut (idClient dans Commande).", "Mettre une composition alors que la partie est partagée.", "Mettre le losange du côté de la partie.", "Écrire une multiplicité sur un héritage.", "Oublier les rôles d'une association réflexive.", "Créer des classes filles vides au lieu d'une énumération.", "Donner une multiplicité à un lien entre objets.", "Placer une donnée du lien dans une des deux classes."],
  method: ["Souligner les noms de l'énoncé. Garder ceux qui ont plusieurs données ou plusieurs liens.", "Placer les autres noms en attributs. Chercher « calculé » pour les attributs dérivés.", "Prendre chaque phrase « A verbe B » et tracer une association.", "Pour chaque trait, poser deux questions : pour un A, combien de B ? pour un B, combien de A ?", "Chercher « composé de », « regroupe », « on distingue », « types de ».", "Chercher les données qui dépendent d'un couple : classe d'association.", "Tester avec trois objets réels, puis relire l'énoncé phrase par phrase."],
  when: "Classes : quand on demande la structure, les données, les liens ou les règles de nombre. Objets : quand on demande une situation précise, ou de vérifier un modèle. Package : quand on demande d'organiser un modèle trop grand.",
  check: ["Chaque classe est un nom au singulier", "Chaque attribut a une visibilité et un type", "Les valeurs calculées ont une barre oblique", "Deux multiplicités sur chaque association", "Chaque multiplicité est lue dans les deux sens", "Aucune clé étrangère", "Losange du côté du tout", "Composition : maximum 1 du côté du losange", "Triangle vers la classe mère, attributs #", "Rôles présents sur les réflexives et les doubles associations", "Les noms sont les mêmes que dans les autres diagrammes"]
};

C.addChapter({
  n: 3, col: "p", title: "Analyse statique", ask: "De quoi est-il fait ?", lead: "Arrête le film. Regarde ce qui existe, et comment tout est relié.",
  big: [["p s7", "De quoi ça parle ?", "<p>De la <b>structure</b> du système : quelles informations il garde, et quels liens existent entre elles. Le diagramme principal est le <b>diagramme de classes</b>. Le <b>diagramme d'objets</b> le vérifie avec un exemple réel. Le <b>diagramme de package</b> l'organise quand il devient grand.</p>"],
    ["w s5", "Quel problème ça règle ?", "<p>Tout le monde peut dire « un client passe des commandes ». Mais une commande peut-elle avoir deux clients ? Peut-elle être vide ? Le diagramme de classes oblige à répondre avant de coder.</p>"],
    ["w s12", "Sa place dans la méthode", `<p>Les trois axes parlent du même système. Les mêmes mots reviennent, avec un autre visage.</p><div class="tw"><table><tr><th>Dans l'énoncé</th><th>Chapitre 1</th><th>Chapitre 2</th><th>Chapitre 3</th></tr><tr><td>Le client</td><td>Acteur</td><td>Ligne de vie</td><td>Classe Client, si on garde ses données</td></tr><tr><td>réserve une chambre</td><td>Cas d'utilisation</td><td>Suite de messages</td><td>Classe Reservation</td></tr><tr><td>pour une date</td><td>Rien</td><td>Contenu d'un message</td><td>Attribut date</td></tr><tr><td>Le total est calculé</td><td>Rien</td><td>Message réflexif</td><td>Attribut dérivé /total</td></tr></table></div>`],
    ["s s6", "Après ce chapitre, tu sauras", `<ul class="list"><li>décider entre classe et attribut ;</li><li>écrire une multiplicité sans l'inverser ;</li><li>choisir entre association, agrégation et composition ;</li><li>reconnaître un héritage utile ;</li><li>vérifier ton modèle avec trois objets.</li></ul>`],
    ["w s6", "Une vue sans temps", "<p>Le diagramme de classes n'a pas de début, pas de fin, pas d'ordre. Il dit ce qui est <b>toujours vrai</b>. Le diagramme d'objets dit ce qui est vrai <b>à un instant</b>. Ce sont les seules différences à retenir au départ.</p>"]],
  concepts, tad, story, fiche,
  tadEnd: "Chaque trait du diagramme de classes vient d'une phrase, comme au chapitre 1. La photo du dernier épisode t'a permis de vérifier les nombres. Prends ce réflexe : elle prend deux minutes et sauve des points.",
  vis: [
    { t: "La structure sportive, classe par classe", p: "L'application du cours (p. 23 et 24). Avant chaque clic, dis les deux multiplicités.", m: sport, st: `Personne : « L'ensemble des individus, avec leur numéro d'identité et leur nom. » Les attributs sont protégés, car des filles vont arriver.
Adherent,Coach : « Parmi ces personnes, on distingue » : deux sortes de personnes, chacune avec sa donnée. <b>Héritage</b>.
Cours : « Diverses séances identifiées par un code et un intitulé. »
Inscription : « À chaque participation, la date et le calcul automatique du tarif. » Ces données dépendent du couple adhérent et cours : <b>classe d'association</b>, avec un montant <b>dérivé</b>.
Equipement : « La mise à disposition d'un ou plusieurs matériels. » Le matériel existe sans la séance : <b>agrégation</b>.` },
    { t: "La compagnie aérienne, phrase par phrase", p: "La grande étude de cas du cours (p. 35 à 50). Elle contient presque tous les pièges du chapitre.", m: air, st: `CompagnieAerienne,Vol : « Des compagnies proposent différents vols. » Un vol peut être partagé : 1..* des deux côtés. « Ouvert et fermé à la réservation » : deux <b>méthodes</b>. Dates et heures : de simples valeurs, donc des attributs.
Reservation,Client : « Un client peut réserver. » Le cours crée la classe Reservation, car elle a ses propres données et ses actions. Elle a exactement un client.
Passager : « Une réservation concerne un seul vol et un seul passager. » Le client qui paie n'est pas toujours celui qui voyage.
Aeroport : Un aéroport de départ, un d'arrivée. Une seule classe, <b>deux associations avec rôles</b>.
Ville : « Chaque aéroport dessert une ou plusieurs villes. »
InfosEscale : Une escale a une heure d'arrivée et une heure de départ, pour un couple (vol, aéroport) : <b>classe d'association</b> sur un troisième rôle. {ordered} : les escales ont un ordre.` },
    { t: "Du modèle à la photo", p: "L'exemple e-commerce du cours (p. 32 et 33). D'abord les classes, puis les mêmes choses avec de vraies valeurs.", m: shopObj, st: `c : La classe Client devient l'objet <b>alice : Client</b>, avec le numéro 101.
o : Sa commande 7701. Le lien n'a pas de multiplicité : on voit directement qu'il y en a une.
l1,l2 : Deux lignes : le 1..* de la composition est respecté.
p1,p2 : Chaque ligne réfère un seul produit. 29,90 et 35,00 donnent bien 64,90.` }],
  html: `<section class="sec"><h2>Le diagramme de classes de cette photo</h2><div class="cv" data-m="ch3m.shop"></div><p class="read" style="margin-top:12px">Compare chaque nombre avec les liens de la photo : une commande, deux lignes, un produit par ligne.</p></section>
<section class="sec"><h2>Quel trait choisir ?</h2><div class="tw c w"><table><tr><th>Question</th><th>Association</th><th>Agrégation</th><th>Composition</th><th>Héritage</th></tr><tr><td><b>Se lit</b></td><td>est lié à</td><td>regroupe</td><td>est composé de</td><td>est un</td></tr><tr><td><b>Je supprime le premier</b></td><td>l'autre reste</td><td>les parties restent</td><td>les parties disparaissent</td><td>sans objet : ce sont deux descriptions du même objet</td></tr><tr><td><b>Partage possible ?</b></td><td>oui</td><td>oui</td><td>non, un seul composite</td><td>non concerné</td></tr><tr><td><b>Multiplicités</b></td><td>deux</td><td>deux</td><td>deux, max 1 côté losange</td><td>aucune</td></tr><tr><td><b>Exemple du cours</b></td><td>Client, Commande</td><td>Bibliothèque, Documents</td><td>Tableau, Colonnes</td><td>Livre, Article</td></tr></table></div></section>
<section class="sec"><h2>Lire une multiplicité en trois gestes</h2><div class="g"><div class="c y s4"><h3>1. Cache un côté</h3><p>Pose ton doigt sur une classe et dis : « pour <b>un</b> client… »</p></div><div class="c b s4"><h3>2. Regarde en face</h3><p>Lis le nombre à l'<b>autre</b> bout : « … 0..* commandes. »</p></div><div class="c p s4"><h3>3. Recommence</h3><p>Change de côté : « pour <b>une</b> commande, 1 client. » Les deux phrases doivent être vraies.</p></div></div></section>
<section class="sec"><h2>De la phrase au dessin</h2><div class="tw c w"><table><tr><th>Quand je lis</th><th>Je dessine</th><th>Parce que</th></tr><tr><td>« est identifié par », « a un nom »</td><td>attribut</td><td>Une valeur simple</td></tr><tr><td>« calculé », « total »</td><td>attribut dérivé</td><td>Une valeur déduite</td></tr><tr><td>« passe », « appartient à », « concerne »</td><td>association</td><td>Un lien à mémoriser</td></tr><tr><td>« regroupe », « utilise plusieurs »</td><td>agrégation possible</td><td>Un tout, des parties autonomes</td></tr><tr><td>« est composé de », « n'existe que pour »</td><td>composition</td><td>Même durée de vie</td></tr><tr><td>« on distingue », « deux types de »</td><td>héritage</td><td>Des sortes d'une même chose</td></tr><tr><td>« à chaque participation, on note… »</td><td>classe d'association</td><td>Une donnée du couple</td></tr><tr><td>« peut être A, B ou C »</td><td>énumération</td><td>Liste fermée, sans données propres</td></tr><tr><td>« est ouvert, annulé, confirmé »</td><td>méthode, ou statut</td><td>Un comportement</td></tr></table></div></section>
<section class="sec"><h2>Organiser avec des packages</h2><div class="g"><div class="c w s6"><h3>E-commerce (p. 27)</h3><div class="cv" data-m="ch3m.pkShop"></div><p>Les deux packages sont dans SystemeECommerce.</p></div><div class="c w s6"><h3>Compagnie aérienne (p. 50)</h3><div class="cv" data-m="ch3m.pkAir"></div><p>La réservation a besoin des vols.</p></div></div></section>`,
  cases: ["notes", "crm", "hotels", "sport", "ecommerce", "aerien"]
});
C.ch3m.tad = tadM;
