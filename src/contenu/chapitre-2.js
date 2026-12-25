/* Chapitre 2 : analyse dynamique. "p." renvoie au PDF Chapitre 2 de la prof. */
import { C } from "../coo.js";

const Q = (id, concept, cat, q, o, m) => ({ id, concept, cat, q, o, m }), ok = (t, w) => ({ t, w, ok: true }), no = (t, w) => ({ t, w });
Object.assign(C.CONCEPTS, {
  dss: "Séquence système et participants", message: "Message", retour: "Activation et retour", fragment: "Fragment combiné", ref: "Fragment ref", loop: "Fragment loop", opt: "Fragment opt", alt: "Fragment alt",
  activite: "Diagramme d'activités", action: "Action et transition", initfin: "Nœuds de départ et de fin", decision: "Décision", fusion: "Fusion", bifurcation: "Bifurcation (parallélisme)", union: "Union (synchronisation)", iteration: "Itération", couloir: "Couloirs"
});
C.WHY = Object.assign(C.WHY || {}, {
  dss: ["En analyse, le système est un seul objet, une boîte noire. L'acteur principal est à gauche, les secondaires à droite.", "Compte les lignes de vie : un acteur principal, un système, puis seulement les acteurs externes sollicités."],
  message: ["Un message est une information envoyée d'un participant à un autre, dans l'ordre du temps. Deux acteurs ne se parlent jamais directement.", "Pour chaque étape du scénario, demande : qui parle, à qui, pour dire quoi ?"],
  retour: ["Le retour est une flèche en pointillés, de celui qui a travaillé vers celui qui a demandé.", "Avant de tracer un retour, retrouve la demande à laquelle il répond."],
  fragment: ["Un fragment porte un opérateur, une condition de garde et un ou plusieurs opérandes.", "Demande : combien de fois ? une seule fois peut-être (opt), l'un ou l'autre (alt), plusieurs fois (loop), décrit ailleurs (ref)."],
  ref: ["ref remplace une interaction décrite dans un autre diagramme et réutilisée.", "Cherche les cas inclus partagés : S'authentifier devient presque toujours un ref."],
  loop: ["loop répète son contenu tant que la garde est vraie, ou un nombre de fois donné.", "Cherche « chaque », « tant que », « jusqu'à », « plusieurs »."],
  opt: ["opt équivaut à « si… alors ». Si la garde est fausse, il ne se passe rien.", "Demande : y a-t-il un « sinon » ? Si non, c'est opt."],
  alt: ["alt équivaut à « si… alors… sinon ». Un seul opérande est exécuté.", "Écris les gardes en premier. Elles doivent couvrir tous les cas sans se chevaucher."],
  activite: ["Le diagramme d'activités montre l'enchaînement des actions, les choix et le parallélisme.", "Demande : l'énoncé parle-t-il d'étapes et de décisions, ou de messages échangés ?"],
  action: ["Une action est une étape, nommée par un verbe. La transition est automatique dès que l'action est terminée.", "Suis chaque flèche du doigt, du début à la fin. Aucune action ne doit rester sans entrée ou sans sortie."],
  initfin: ["Un nœud initial, disque plein, démarre le flot. Le nœud de fin d'activité, disque cerclé, arrête tout.", "Place le début et la fin avant les actions."],
  decision: ["Une décision a un arc entrant et plusieurs arcs sortants, chacun avec une garde. Un seul est suivi.", "Lis les gardes à voix haute : elles doivent être exclusives et couvrir tous les cas."],
  fusion: ["La fusion rassemble des chemins alternatifs. Elle ne teste rien et ne synchronise rien.", "Ce qui s'ouvre par un losange se referme par un losange."],
  bifurcation: ["La bifurcation, une barre pleine, lance plusieurs flux en parallèle.", "Cherche « en même temps », « en parallèle », « pendant que »."],
  union: ["L'union, une barre pleine, attend que tous les flux entrants soient terminés.", "Ce qui s'ouvre par une barre se referme par une barre. Jamais une barre après une décision."],
  iteration: ["Une itération est un retour vers une action déjà faite, contrôlé par une décision.", "Repère où l'on recommence, et ce qui permet d'en sortir."],
  couloir: ["Un couloir regroupe les actions d'un même responsable. Chaque action est dans un seul couloir.", "Pour chaque action, demande : qui la fait ?"]
});

/* ---- Diagrammes du cours ---- */
const achat = C.seq(`C=Client* ; S=Caisse ; B=«Système Bancaire»
C > S : Scanner produit
S : Calculer total
S --> C : Afficher prix
C > S : Insérer carte
S > B : Demander accord
B : Vérifier solde et plafond
B --> S : Accord validé
S --> C : Délivrer reçu`);
const livres = C.seq(`C=Client* ; S=Site Livres ; B=«Système Bancaire»
opt Client non inscrit
C > S : S'inscrire
S : Enregistrer nouveau client
S --> C : Confirmation d'inscription
end
loop Tant que le panier n'est pas validé
C > S : Ajouter ou enlever un ouvrage
S : Mettre à jour le panier
S --> C : Afficher le contenu du panier
end
C > S : Saisir coordonnées et données de paiement
S : Contrôler la validité des informations
S --> C : Afficher récapitulatif et montant
C > S : Valider le panier et confirmer la commande
S : Enregistrer la commande
S > B : Demander l'autorisation de paiement
B : Vérifier carte et solde
alt Paiement accepté
B --> S : Confirmation du paiement
S --> C : Confirmer la commande et transmettre le suivi
else Paiement refusé
B --> S : Échec du paiement
S --> C : Afficher un message d'erreur
end`);
const monauto = C.act(`
i init @0,0
f act Créer une fiche de réparation @0,1
b fork @0.5,2 w440
t act Saisir le travail des employés @0,3
r act Saisir les pièces de rechange @1,3
d dec Réparation terminée ? @0,4.1
j join @0.5,5.3 w440
c act Clôturer la fiche @0,6.2
x act Exporter en comptabilité @2,7.2
e end @2,8.2
i > f > b
b > t > d
b > r > j
d > t [Non] <<
d > j [Oui]
j > c > x > e`, ["Chef d'atelier", "Magasinier", "Comptable"]);
const lanes = C.act(`
i init @0,0
a act Commander un produit @0,1
b act Traiter la commande @1,1.8
k fork @2,2.8 w500
s act Sortir les articles @2,3.7
x act Expédier la commande @2,4.7
f act Facturer le client @1,3.7
p act Payer la facture @0,4.7
j join @1.5,6.1 w560
n act Encaisser @1,7
e end @1,8
i > a > b > k
k > s > x > j
k > f > p > j
j > n > e`, ["Client", "Service ventes", "Entrepôt"]);
const verif = C.act(`
i init @1,0
a act Vérifier la commande @1,1
d dec Commande correcte ? @1,2.2
b act Préparer la commande @0,3.4
c act Signaler l'erreur au client @2,3.4
m merge @1,4.5
e end @1,5.4
i > a > d
d > b [Oui]
d > c [Non]
b > m
c > m
m > e`);
const mdp = C.act(`
i init @0,0
m merge @0,1
a act Saisir le mot de passe @0,2
d dec Correct ? @0,3.2
b act Ouvrir la session @0,4.4
e end @0,5.4
i > m > a > d
d > m [Non] >>
d > b [Oui]
b > e`);
C.ch2m = { achat, livres, monauto, lanes, verif, mdp };
const S2 = (t, m) => C.seq("C=Client* ; S=Système\n" + t, "dss", m);

const concepts = [
  { id: "dss", p: "p. 5 et 6",
    f: "Le diagramme de séquence est un diagramme d'<b>interaction</b>. Il décrit <b>un scénario</b> d'un cas d'utilisation en montrant les messages échangés dans l'<b>ordre du temps</b>. En analyse, le système est vu comme <b>un seul objet</b> : un rectangle et une ligne de vie en pointillés. L'acteur principal est à gauche, les acteurs secondaires à droite.",
    s: "C'est une conversation filmée. Le temps descend. Chaque flèche est une réplique. Tu vois ce qui entre dans le système et ce qui en sort, jamais ce qui se passe dans ses rouages.",
    e: "Au distributeur : tu insères ta carte, il demande un code, tu le saisis, il répond. Quatre répliques, deux participants.",
    w: "Tu passes du « quoi » du chapitre 1 au « comment ça se passe ». Chaque cas important du DCU mérite sa séquence.",
    c: "Dessiner la base de données, l'interface et le contrôleur. Ce sont des morceaux internes. En séquence <b>système</b>, ils sont cachés dans la boîte noire.",
    l: "Les participants viennent du DCU : l'acteur principal devient la première ligne de vie, l'acteur «secondary» devient la dernière. Les messages viennent de la description textuelle.",
    x: "Un cas sans acteur secondaire donne seulement deux lignes de vie. C'est normal, et ce n'est pas « trop simple ». À l'inverse, un énoncé peut citer trois personnes : seules celles qui touchent le système <b>dans ce cas</b> apparaissent. Certains outils appellent ce schéma DSS, pour « diagramme de séquence système ».",
    m: achat, mc: "Exemple du cours, p. 9 : l'achat d'un produit en caisse. Huit messages, lus de haut en bas.",
    q: [Q("dss1", "dss", "diagramme", "On te demande la séquence système de « Réserver un vol ». Quelles lignes de vie dessines-tu ?", [
      no("Client, Interface, Contrôleur, Base de données", "Tu ouvres la boîte noire. Ce découpage appartient à la conception, au chapitre 4."),
      ok("Client, Système, et un système de paiement s'il est sollicité", "Un seul objet pour le système, l'acteur principal à gauche, le secondaire à droite."),
      no("Client et Vol", "Vol est une donnée. Ce sera une classe au chapitre 3.")]),
      Q("dss2", "dss", "diagramme", "Un diagramme de séquence décrit…", [
      no("tous les cas d'utilisation du système", "C'est le rôle du DCU. Une séquence se limite à un cas."),
      ok("le déroulement d'un scénario d'un cas d'utilisation", "Un cas, une histoire, des messages dans l'ordre."),
      no("les données échangées et leurs liens permanents", "Les liens permanents entre données forment le diagramme de classes.")])] },
  { id: "message", p: "p. 7 et 8",
    f: "Un message est une flèche <b>horizontale</b> entre deux lignes de vie. Il porte un nom. Un message <b>réflexif</b> va d'un participant vers lui-même : il représente une <b>action interne</b>, par exemple une vérification. Un message direct entre deux acteurs est interdit.",
    s: "Chaque flèche répond à trois questions : qui parle, à qui, pour dire quoi. Quand le système réfléchit tout seul, la flèche revient sur lui.",
    e: "« Le client saisit ses dates » : flèche Client vers Système. « Le système vérifie la disponibilité » : flèche du Système vers lui-même.",
    w: "Le correcteur suit tes flèches comme un film. Une flèche dans le mauvais sens change l'histoire : ce serait le système qui saisit les dates.",
    c: "Faire parler deux acteurs entre eux. Si le patient téléphone à la secrétaire, cette conversation est <b>hors du système</b>. La page 8 du cours barre exactement ce message.",
    l: "Une étape du scénario nominal donne souvent un message. « Le client… » part de l'acteur. « Le système vérifie… » est réflexif. « Le système affiche… » est un retour.",
    x: "<b>Convention :</b> le chapitre 2 dessine tous les messages avec une flèche ouverte. Le chapitre 4 distingue ensuite la flèche pleine (synchrone) et la flèche ouverte (asynchrone). Sur la plateforme, la flèche pleine est utilisée partout pour une demande. En séquence système, les deux dessins sont acceptés.",
    m: S2("C > S : Saisir les dates\nS : Vérifier la disponibilité\nS --> C : Afficher les chambres libres"), mc: "Une demande, une action interne, un retour.",
    q: [Q("msg1", "message", "notation", "« Le système calcule la remise. » Quelle flèche ?", [
      no("Du Système vers le Client", "Le client n'est pas concerné par le calcul. Il verra peut-être le résultat, dans un autre message."),
      ok("Du Système vers lui-même", "Une action interne se note par un message réflexif."),
      no("Du Client vers le Système", "Le client ne demande rien ici. C'est le système qui travaille.")]),
      Q("msg2", "message", "acteur", "« L'employé demande la carte au client, puis il la passe dans le lecteur. » Que garde la séquence système ?", [
      no("Employé vers Client : demander la carte", "Un message entre deux acteurs est interdit. Cette conversation ne concerne pas le système."),
      ok("Employé vers Système : passer la carte", "C'est la seule action qui touche le système. Le client n'apparaît même pas."),
      no("Client vers Système : donner la carte", "Le client donne sa carte à l'employé, pas au système.")])] },
  { id: "retour", p: "p. 7 et 9",
    f: "La réception d'un message provoque une <b>période d'activité</b>, notée par un rectangle fin sur la ligne de vie. Un <b>message de retour</b> se dessine avec une flèche en <b>pointillés</b> : il renvoie un résultat à celui qui a demandé.",
    s: "Trait plein : « fais quelque chose ». Pointillés : « voilà ta réponse ». Le petit rectangle montre que le participant est occupé.",
    e: "La caisse demande un accord à la banque (trait plein). La banque répond « accord validé » (pointillés).",
    w: "Sans les retours, on ne sait pas ce que l'acteur a obtenu. Or un cas d'utilisation doit donner un résultat observable.",
    c: "Mettre en pointillés tout ce qui va vers la gauche. Le style dépend du <b>sens de la phrase</b>, pas de la direction : « demander un code » part du système vers le client, mais c'est une demande.",
    l: "Le retour vers l'acteur principal correspond souvent à la <b>postcondition</b> ou au message final du scénario nominal.",
    x: "Faut-il dessiner chaque retour ? Non. Un retour sans information, comme « ok », peut être omis. Garde ceux qui font avancer l'histoire. Afficher un prix, une liste ou une erreur : toujours utile.",
    m: C.seq("C=Client* ; S=Caisse ; B=«Système Bancaire»\nC > S : Insérer carte\nS > B : Demander accord\nB --> S : Accord validé\nS --> C : Délivrer reçu"), mc: "Deux demandes en trait plein, deux réponses en pointillés.",
    q: [Q("ret1", "retour", "notation", "La banque informe la caisse que le paiement est accepté, suite à sa demande. Comment le dessiner ?", [
      no("Trait plein de Caisse vers Banque", "C'est la demande. Ici, on parle de la réponse."),
      ok("Pointillés de Banque vers Caisse", "Une réponse part de celui qui a travaillé et revient vers le demandeur."),
      no("Message réflexif sur Banque", "Vérifier le solde serait réflexif. Informer quelqu'un traverse l'espace entre deux lignes de vie.")])] },
  { id: "fragment", p: "p. 10 à 12",
    f: "Un <b>fragment combiné</b> est un cadre posé sur une partie de la séquence. Il possède un <b>opérateur</b> (dans le coin en haut à gauche), une <b>condition de garde</b> entre crochets, et un ou plusieurs <b>opérandes</b>, séparés par des pointillés. Les fragments peuvent s'imbriquer. UML 2.0 définit douze opérateurs. Le cours en détaille quatre : ref, loop, opt et alt.",
    s: "Une séquence simple raconte une seule histoire. Le cadre permet de dire : « cette partie dépend de quelque chose ».",
    e: "Autour de « Accorder une remise », un cadre opt avec [Coupon présenté]. Sans coupon, on saute le cadre.",
    w: "Une étude de cas contient toujours des « si », des « sinon » et des « pour chaque ». Sans fragments, il faudrait un dessin par situation.",
    c: "Oublier la garde. Un cadre alt sans condition ne dit pas quand entrer dedans.",
    l: "opt et alt traduisent les <b>scénarios alternatifs</b>. ref traduit souvent un <b>include</b>. opt traduit souvent un <b>extend</b>.",
    x: "Imbriquer est permis : une boucle peut contenir un alt. Mais au-delà de deux niveaux, le dessin devient illisible. Sors une partie avec <b>ref</b>. Les autres opérateurs, comme par (parallèle) et critical, sont seulement cités dans le cours.",
    q: [Q("fra1", "fragment", "notation", "Où se lit l'opérateur d'un fragment ?", [
      no("Entre crochets, au milieu du cadre", "Entre crochets, c'est la condition de garde."),
      ok("Dans le petit onglet, en haut à gauche du cadre", "C'est la première chose à lire : il dit comment interpréter tout le contenu."),
      no("Au-dessus de la première flèche", "Au-dessus d'une flèche, on lit le nom du message.")])] },
  { id: "ref", p: "p. 13",
    f: "Le fragment <b>ref</b> (référence) indique qu'une interaction est décrite dans <b>un autre diagramme</b>. Il permet de réutiliser une séquence commune à plusieurs cas.",
    s: "C'est un « voir page suivante ». Tu écris le nom, et le lecteur va chercher le détail ailleurs.",
    e: "Dans le cours, Demander un solde et Demander un chéquier commencent tous les deux par <b>ref Authentification</b>.",
    w: "Tu gagnes de la place et du temps à l'examen. Surtout, tu montres que tu as compris la réutilisation.",
    c: "Mettre ref pour cacher ce qu'on ne sait pas faire. Le diagramme référencé doit exister, ou être annoncé dans ta copie.",
    l: "C'est la traduction naturelle d'un <b>include</b> partagé par plusieurs cas.",
    x: "Si l'énoncé demande explicitement le détail de l'authentification, dessine-la une fois, puis utilise ref dans les autres diagrammes.",
    m: C.seq("C=Client* ; G=GAB\nref Authentification\nC > G : Demander le solde\nG : Consulter le compte\nG --> C : Afficher le solde"), mc: "Le GAB du cours (p. 13). L'authentification est décrite une seule fois, à part.",
    q: [Q("ref1", "ref", "relation", "Au chapitre 1, trois cas incluent « S'authentifier ». Dans leurs séquences, que mets-tu ?", [
      ok("Un fragment ref Authentification dans chacune", "La séquence commune est écrite une seule fois, puis référencée."),
      no("Les messages du login recopiés trois fois", "Ce n'est pas faux, mais tu perds du temps et tu risques trois versions différentes."),
      no("Un opt [Authentification]", "opt rendrait l'authentification facultative. L'include dit « toujours ».")])] },
  { id: "loop", p: "p. 14",
    f: "<b>loop</b> répète son contenu. <b>loop</b> seul : boucle infinie. <b>loop(10)</b> : exactement dix fois. <b>loop(5,10)</b> : au moins cinq fois, au plus dix. Une garde peut aussi contrôler la répétition : [Articles présents].",
    s: "Tant que c'est vrai, on recommence depuis le haut du cadre.",
    e: "À la caisse : tant qu'il reste des articles, la caissière saisit un article et la caisse affiche le prix.",
    w: "« Chaque », « plusieurs » et « jusqu'à ce que » sont des mots très fréquents dans les énoncés.",
    c: "Mettre dans la boucle ce qui n'a lieu qu'une fois. Le total est affiché <b>après</b> la boucle, pas à chaque article.",
    l: "Dans un diagramme d'activités, la même idée devient un <b>retour en arrière</b> contrôlé par une décision.",
    x: "« Le client a droit à trois essais » se note loop(1,3) avec la garde [Code incorrect] : un essai au moins, trois au plus.",
    m: C.seq("K=Caissière* ; S=Caisse ; C=«Client»\nloop Articles présents\nK > S : Saisir un article\nS --> K : Prix et descriptif affichés\nS --> C : Prix et descriptif affichés\nend\nK > S : Terminer la saisie\nS --> K : Afficher le total"), mc: "D'après le cours (p. 14). La boucle s'arrête quand il n'y a plus d'article. Les deux derniers messages sont un complément.",
    q: [Q("loo1", "loop", "notation", "« L'utilisateur peut se tromper de code au maximum trois fois. » Quel cadre ?", [
      no("loop(3)", "loop(3) impose exactement trois passages, même si le premier code est bon."),
      ok("loop(1,3) avec la garde [Code incorrect]", "Au moins un essai, au plus trois, et on sort dès que le code est bon."),
      no("opt [Trois erreurs]", "opt ne répète rien. Il s'exécute zéro ou une fois.")])] },
  { id: "opt", p: "p. 15",
    f: "<b>opt</b> correspond à « <b>si… alors</b> ». Il contient un seul opérande. Si la garde est vraie, on l'exécute. Sinon, on passe à la suite.",
    s: "Un petit détour possible. On le prend ou on continue tout droit.",
    e: "[Coupon de réduction] : la caisse accorde une remise et affiche le montant réduit. Sans coupon, rien de spécial.",
    w: "Il évite un « sinon » vide. Le lecteur comprend tout de suite que cette partie est un bonus.",
    c: "Utiliser opt pour un refus. « Si le paiement est refusé, on informe le client » a un autre côté : le paiement accepté. C'est un <b>alt</b>.",
    l: "Un <b>extend</b> du chapitre 1 devient presque toujours un opt : même idée, « parfois, en plus ».",
    x: "Deux opt de suite avec des gardes contraires, [accepté] puis [refusé], donnent le même résultat qu'un alt. Mais alt montre que les deux s'excluent. Préfère-le.",
    m: C.seq("C=Client* ; S=Caisse\nC > S : Demander le total\nopt Coupon de réduction\nC > S : Présenter le coupon\nS : Accorder la remise\nend\nS --> C : Afficher le montant"), mc: "D'après le cours (p. 15). Avec ou sans coupon, le montant s'affiche.",
    q: [Q("opt1", "opt", "relation", "« Après la commande, le client peut demander une facture. » Quel fragment ?", [
      ok("opt [Facture demandée]", "Un seul cas possible, et rien à faire dans le cas contraire."),
      no("alt [Facture demandée] / [Facture non demandée]", "Le second opérande serait vide. opt dit la même chose plus simplement."),
      no("loop [Facture demandée]", "On ne demande pas la facture en boucle.")])] },
  { id: "alt", p: "p. 16",
    f: "<b>alt</b> correspond à « <b>si… alors… sinon</b> ». Il contient plusieurs opérandes, séparés par des pointillés, chacun avec sa garde. <b>Un seul</b> est exécuté.",
    s: "Un carrefour. Tu prends une seule route.",
    e: "[Paiement en espèces], [Paiement par chèque], [Paiement par carte] : trois opérandes, un seul paiement.",
    w: "C'est le fragment le plus utile à l'examen. Presque tous les énoncés ont une vérification qui réussit ou échoue.",
    c: "Écrire des gardes qui se chevauchent, comme [Montant > 100] et [Montant > 50]. À 120, on ne sait plus où entrer.",
    l: "Une <b>généralisation</b> entre cas (payer par A ou par B) devient souvent un alt. Dans les activités, alt devient une <b>décision</b>.",
    x: "Où arrêter le cadre ? Si les deux branches finissent par le même message, sors-le du cadre. Garde dedans seulement ce qui change.",
    m: C.seq("C=Client* ; S=Site ; B=«Banque»\nS > B : Demander l'autorisation\nB : Vérifier le solde\nalt Paiement accepté\nB --> S : Autorisation\nS --> C : Confirmer la commande\nelse Paiement refusé\nB --> S : Refus\nS --> C : Afficher l'échec\nend"), mc: "Deux opérandes, deux gardes, une seule exécution.",
    q: [Q("alt1", "alt", "relation", "« Si une place est libre, elle est attribuée. Sinon, le système affiche Parking complet. »", [
      no("opt [Place libre]", "Tu perds le « sinon » de l'énoncé, donc le message Parking complet."),
      ok("alt [Place libre] / [Aucune place]", "Deux issues, une seule possible à la fois."),
      no("loop [Place libre]", "Rien ne se répète ici.")])] },

  { id: "activite", p: "p. 20 et 21",
    f: "Le diagramme d'activités montre l'<b>enchaînement des actions</b> et leurs conditions. Le cours lui donne trois usages : décrire un <b>processus métier</b>, décrire le comportement <b>générique d'un cas d'utilisation</b> (analyse), ou détailler une <b>opération</b> (conception).",
    s: "C'est un parcours fléché. On part d'un point, on avance d'action en action, on choisit parfois une route, on arrive à la fin.",
    e: "Traiter un dossier : le recevoir, vérifier s'il est complet, demander la pièce manquante ou l'enregistrer.",
    w: "Une séquence raconte un scénario. L'activité montre <b>tous les chemins</b> d'un cas sur un seul dessin, y compris le parallélisme.",
    c: "Copier la séquence en remplaçant les flèches par des boîtes. Dans une activité, on ne montre pas <b>à qui</b> on parle, mais <b>ce qui est fait</b>.",
    l: "Il complète la description textuelle : le nominal est le chemin principal, les alternatives sont les autres branches.",
    x: "Tu hésites entre séquence et activités ? Regarde les mots. « Échange, demande, répond » : séquence. « Étapes, en parallèle, selon le cas, processus » : activités. Si l'énoncé nomme le diagramme, la question ne se pose plus.",
    m: verif, mc: "D'après le cours (p. 26 et 27) : un choix ouvert par un losange, refermé par un losange.",
    q: [Q("act21", "activite", "diagramme", "« Représentez le processus de traitement d'une demande, avec les tâches faites en parallèle par deux services. »", [
      no("Diagramme de séquence", "Il montre des messages entre participants. Le parallélisme de tâches y est peu lisible."),
      ok("Diagramme d'activités", "« Processus », « tâches » et « en parallèle » sont ses mots."),
      no("Diagramme de cas d'utilisation", "Il ne montre ni ordre ni parallélisme.")])] },
  { id: "action", p: "p. 22",
    f: "Une activité, ou action, se dessine avec un <b>rectangle aux coins arrondis</b>. Une <b>transition</b> est une flèche. Elle est franchie <b>automatiquement</b> dès que l'action précédente se termine.",
    s: "Chaque boîte est quelque chose qu'on fait. La flèche veut dire « c'est fini, on passe à la suite ».",
    e: "Saisir la demande, puis Vérifier la demande, puis Enregistrer la demande.",
    w: "Le bon découpage rend le dessin lisible : ni une seule énorme boîte, ni une boîte par clic.",
    c: "Écrire un état ou une donnée dans une boîte : « Commande validée », « Facture ». Une action commence par un <b>verbe</b>.",
    l: "Une action du système correspond souvent à un message réflexif de la séquence. Une action de l'acteur correspond à un message qu'il envoie.",
    x: "Deux flèches qui sortent directement d'une action créent une ambiguïté : choix ou parallélisme ? Place toujours un losange ou une barre pour le dire.",
    m: C.act("i init @0,0\na act Saisir la demande @0,1\nb act Vérifier la demande @0,2\nc act Enregistrer la demande @0,3\ne end @0,4\ni > a > b > c > e"), mc: "Trois actions à la suite. Aucune condition sur les flèches.",
    q: [Q("aca1", "action", "notation", "Quel texte convient dans une boîte d'action ?", [
      no("Dossier", "C'est une donnée. Que fait-on avec ce dossier ?"), no("Dossier complet ?", "C'est une question. Elle appartient à une décision."), ok("Vérifier le dossier", "Un verbe à l'infinitif : on sait ce qui est fait.")])] },
  { id: "initfin", p: "p. 23 et 29",
    f: "Le <b>nœud initial</b> est un disque noir plein. Le <b>nœud de fin d'activité</b> est un disque noir cerclé : il arrête <b>toute</b> l'activité. Le <b>nœud de fin de flot</b>, un cercle avec une croix, arrête seulement <b>un</b> flux.",
    s: "Départ, arrivée. La croix dit : « cette branche s'arrête, les autres continuent ».",
    e: "Dans une activité avec deux branches parallèles, l'envoi d'un e-mail se termine par une fin de flot. L'autre branche va jusqu'à la vraie fin.",
    w: "Un diagramme sans fin ne dit pas quand le service est rendu. C'est une erreur de notation rapide à éviter.",
    c: "Oublier de terminer la branche du refus. Elle doit rejoindre une fusion, ou avoir sa propre fin.",
    l: "Le nœud initial correspond au déclenchement du cas. La fin correspond à la postcondition, ou à un abandon.",
    x: "Plusieurs nœuds de fin sont permis. Les corrections du TD2 en utilisent souvent un pour le refus et un pour la réussite. Un seul nœud de fin, précédé d'une fusion, est aussi correct.",
    q: [Q("ini1", "initfin", "notation", "Deux flux parallèles sont en cours. L'un arrive sur un disque noir cerclé. Que se passe-t-il ?", [
      ok("Toute l'activité s'arrête, l'autre flux aussi", "Le nœud de fin d'activité arrête tous les flux. C'est pour cela que la fin de flot existe."),
      no("Seul ce flux s'arrête", "Ce serait vrai avec le cercle barré d'une croix, la fin de flot."),
      no("Il attend l'autre flux", "Attendre est le rôle de l'union, la barre.")])] },
  { id: "decision", p: "p. 25 et 26",
    f: "Une <b>décision</b> est un losange avec <b>un seul</b> arc entrant et <b>plusieurs</b> arcs sortants. Chaque sortie porte une <b>condition de garde</b> entre crochets. Un seul chemin est suivi.",
    s: "On pose une question. Selon la réponse, on part à gauche ou à droite.",
    e: "Commande correcte ? [Oui] : préparer. [Non] : signaler l'erreur.",
    w: "C'est ici que tes scénarios alternatifs deviennent visibles.",
    c: "Oublier une réponse. Si tu dessines [Stock suffisant] sans l'autre sortie, le lecteur ne sait pas quoi faire en rupture.",
    l: "Une décision dit la même chose qu'un <b>alt</b> dans une séquence.",
    x: "Faut-il écrire la question dans le losange ? Le cours met surtout les gardes sur les flèches. Les deux façons sont lisibles. L'important est que chaque flèche sortante porte sa condition. Avant la décision, il faut souvent une action qui produit la réponse : « Vérifier le stock », puis le losange.",
    q: [Q("dec1", "decision", "notation", "Un losange a deux sorties : [Montant ≤ 500] et [Montant > 1000]. Quel est le problème ?", [
      no("Il faut une barre à la place", "Un seul chemin est suivi : le losange est correct."), ok("Entre 500 et 1000, aucun chemin n'existe", "Les gardes doivent couvrir tous les cas possibles."), no("Il manque un second arc entrant", "Une décision a un seul arc entrant.")])] },
  { id: "fusion", p: "p. 27",
    f: "Une <b>fusion</b> est aussi un losange, mais avec <b>plusieurs</b> arcs entrants et <b>un seul</b> arc sortant. Elle rassemble des chemins alternatifs. Elle ne fait <b>ni test ni synchronisation</b>.",
    s: "Deux petites routes rejoignent la même avenue. La voiture qui arrive passe tout de suite, elle n'attend personne.",
    e: "Que le client soit nouveau ou connu, on continue ensuite par « Choisir la chambre ».",
    w: "Sans elle, tu recopies la suite dans chaque branche.",
    c: "Fermer une décision avec une <b>barre</b>. La barre attend toutes les branches. Or une seule a été suivie. L'activité reste bloquée pour toujours.",
    l: "C'est la fin du cadre alt : après lui, tout le monde continue pareil.",
    x: "<b>À signaler dans les supports :</b> la correction de l'exercice 4 du TD2 réunit des chemins alternatifs sur une barre. La page 27 du cours demande une fusion. En examen, utilise le losange : il respecte la définition du cours.",
    m: C.act("i init @1,0\nd dec Client connu ? @1,1.1\na act Retrouver la fiche @0,2.3\nb act Créer la fiche @2,2.3\nm merge @1,3.3\nc act Choisir la chambre @1,4.3\ne end @1,5.2\ni > d\nd > a [Oui]\nd > b [Non]\na > m\nb > m\nm > c > e"), mc: "Le premier losange ouvre, le second referme. Une seule branche a été parcourue.",
    q: [Q("fus1", "fusion", "notation", "Après une décision [Oui] / [Non], les deux branches se rejoignent. Quel symbole ?", [
      ok("Un losange", "Il laisse passer la branche qui arrive, sans attendre l'autre."), no("Une barre", "Elle attendrait la branche qui n'a pas été suivie."), no("Un disque noir cerclé", "Tout s'arrêterait à cet endroit.")])] },
  { id: "bifurcation", p: "p. 24",
    f: "La <b>bifurcation</b> (fork) est une <b>barre pleine</b> avec un arc entrant et plusieurs arcs sortants. Elle lance des flux <b>en parallèle</b>. Le cours parle de synchronisation <b>disjonctive</b>.",
    s: "Le travail se partage. Tout le monde commence, chacun de son côté.",
    e: "Dès que la commande est payée, l'entrepôt prépare le colis et la comptabilité prépare la facture.",
    w: "Le parallélisme est la grande force de ce diagramme. Quand l'énoncé le mentionne, il vaut des points.",
    c: "La confondre avec une décision. Après un losange, <b>un seul</b> chemin. Après une barre, <b>tous</b> les chemins.",
    l: "Aucun équivalent simple dans les quatre fragments du cours. C'est une bonne raison de choisir les activités.",
    x: "« En parallèle » ne veut pas dire « exactement au même instant ». Cela veut dire : <b>l'ordre n'est pas imposé</b>, aucun flux n'attend l'autre.",
    q: [Q("bif1", "bifurcation", "relation", "« Pendant que la banque étudie le dossier, le siège l'analyse aussi. »", [
      no("Une décision avec [Banque] et [Siège]", "Un seul des deux étudierait le dossier."), ok("Une bifurcation vers deux actions", "Les deux analyses avancent sans s'attendre."), no("Deux actions à la suite", "Tu imposes un ordre que l'énoncé ne donne pas.")])] },
  { id: "union", p: "p. 24",
    f: "L'<b>union</b> (join) est une <b>barre pleine</b> avec plusieurs arcs entrants et un seul arc sortant. Elle est franchie quand <b>tous</b> les flux entrants sont terminés. Le cours parle de synchronisation <b>conjonctive</b>.",
    s: "On s'attend tous à la sortie. Le dernier arrivé libère le groupe.",
    e: "Le colis part seulement quand la préparation <b>et</b> la facture sont finies.",
    w: "Elle traduit « une fois que tout est terminé », une règle fréquente.",
    c: "L'utiliser après une décision. Voir la fusion : attendre une branche qui ne viendra pas bloque tout.",
    l: "Bifurcation et union vont par deux, comme une paire de parenthèses. Décision et fusion aussi.",
    x: "Une même barre peut être à la fois union et bifurcation (p. 29) : elle attend les flux qui arrivent, puis en lance d'autres.",
    m: C.act("i init @0.5,0\nk fork @0.5,0.8 w400\na act Préparer le colis @0,1.7\nb act Préparer la facture @1,1.7\nj join @0.5,2.6 w400\nc act Expédier @0.5,3.4\ne end @0.5,4.3\ni > k\nk > a > j\nk > b > j\nj > c > e"), mc: "Deux flux partent ensemble. L'expédition attend les deux.",
    q: [Q("uni1", "union", "notation", "Quelle erreur bloque une activité pour toujours ?", [
      no("Deux nœuds de fin", "C'est permis : chaque chemin s'arrête à sa fin."), ok("Une décision refermée par une barre", "La barre attend toutes ses entrées, mais une seule branche a été suivie."), no("Une bifurcation refermée par une barre", "C'est exactement l'usage normal : tous les flux arrivent.")])] },
  { id: "iteration", p: "p. 28",
    f: "Une <b>itération</b> est une répétition : une transition revient vers une action précédente. Une décision contrôle si l'on recommence ou si l'on continue.",
    s: "« Pas encore bon ? Reviens en arrière et refais. »",
    e: "Le mot de passe est faux : on revient à la saisie. Il est bon : on avance.",
    w: "Beaucoup d'énoncés demandent de recommencer tant que la réparation n'est pas finie, ou tant qu'il reste des articles.",
    c: "Revenir trop haut. Si seule la saisie est refaite, ne renvoie pas la flèche vers le début du diagramme.",
    l: "C'est l'équivalent du fragment <b>loop</b>.",
    x: "Le retour arrive souvent sur un <b>losange de fusion</b> placé avant l'action répétée, comme dans l'exemple du mot de passe (p. 28). Une flèche directe sur l'action est aussi présente dans le cours, avec les articles.",
    m: mdp, mc: "Exemple du cours : le losange du haut accueille le premier passage et les retours.",
    q: [Q("ite1", "iteration", "enonce", "« Le mécanicien note son travail. Tant que la réparation n'est pas terminée, il continue. » Où va la flèche [Non] ?", [
      no("Vers le nœud de fin", "La réparation serait abandonnée."), ok("Vers « Saisir le travail »", "On recommence seulement cette étape."), no("Vers « Créer la fiche »", "Une nouvelle fiche serait créée à chaque tour.")])] },
  { id: "couloir", p: "p. 30",
    f: "Les <b>couloirs</b> (swimlanes) découpent le diagramme en colonnes. Chaque colonne correspond à un <b>responsable</b>. Une action est placée dans le couloir de celui qui la réalise.",
    s: "Comme à la piscine : chacun nage dans sa ligne. En un coup d'œil, tu sais qui fait quoi.",
    e: "Le client commande. Le service ventes facture. L'entrepôt expédie.",
    w: "C'est la version la plus proche de l'énoncé, car les phrases ont toujours un sujet.",
    c: "Placer une action dans le couloir de celui qui la <b>demande</b>. Le client demande la facture, mais c'est la vente qui la produit.",
    l: "Un couloir correspond souvent à un acteur du DCU, ou au système.",
    x: "Les barres et les losanges peuvent chevaucher deux couloirs. Personne ne « réalise » une barre. Si l'énoncé ne demande pas les couloirs, ils restent un plus, jamais une obligation.",
    m: lanes, mc: "D'après le cours (p. 30), avec trois responsables. La sortie des articles et la facturation avancent en parallèle.",
    q: [Q("cou1", "couloir", "enonce", "« Le client paie. Le comptable enregistre le paiement. » Dans quel couloir va « Enregistrer le paiement » ?", [
      no("Client", "Il paie, mais il n'enregistre rien."), ok("Comptable", "Le sujet de la phrase réalise l'action."), no("À cheval sur les deux", "Une action a un seul responsable.")])] }
];

const tad = [
  { id: "ep21", t: "Épisode 5. La conversation d'un achat", txt: "Reprends le cas « Acheter un billet » du chapitre 1. Le client choisit un événement, une catégorie et un nombre de places. Tadhkra vérifie les places disponibles et affiche le montant. Le client saisit les données de sa carte. Tadhkra demande l'autorisation au système bancaire.",
    ask: "Quelles sont les lignes de vie ? Écris les messages dans l'ordre, avec leur sens.",
    good: "<b>Trois lignes de vie :</b> Client à gauche, Tadhkra au milieu, Système bancaire à droite. Tu les connais déjà : ce sont l'acteur principal, la frontière et l'acteur «secondary» du chapitre 1. « Vérifie » est une action interne, donc un message réflexif. « Affiche » est un retour.",
    m: C.seq("C=Client* ; T=Tadhkra ; B=«Système bancaire»\nC > T : Choisir événement, catégorie et nombre de places\nT : Vérifier les places disponibles\nT --> C : Afficher le montant\nC > T : Saisir les données de la carte\nT > B : Demander l'autorisation\nB : Vérifier la carte et le solde\nB --> T : Autorisation"),
    st: "C,T,B : L'acteur principal à gauche, le système en boîte noire, le secondaire à droite.\nm1 : Les trois choix du client tiennent dans un seul message : il les envoie ensemble.\nm2 : Le système travaille seul : message réflexif.\nm3 : La réponse au client : pointillés.\nm4,m5 : Le client donne sa carte. Tadhkra sollicite alors le système bancaire.\nm6,m7 : La banque vérifie de son côté, puis répond." },
  { id: "ep22", t: "Épisode 6. Et si ça ne marche pas ?", txt: "Avant l'achat, le client s'authentifie. Si le paiement est accepté, le billet est enregistré et affiché. S'il est refusé, le client reçoit un message d'échec. Quand l'achat a réussi, il peut demander l'envoi du billet par SMS.",
    ask: "Quels fragments utilises-tu, avec quelles gardes ? Où places-tu le SMS ?",
    good: "<b>ref Authentification</b> au début : c'est l'include du chapitre 1. <b>alt</b> pour le paiement : deux issues, [Accepté] et [Refusé]. <b>opt</b> pour le SMS : c'était l'extend. Attention à sa place : dans la branche acceptée, car on n'envoie pas un billet qui n'existe pas.",
    m: C.seq("C=Client* ; T=Tadhkra ; B=«Système bancaire»\nref Authentification\nC > T : Choisir événement et places\nT --> C : Afficher le montant\nC > T : Saisir les données de la carte\nT > B : Demander l'autorisation\nalt Paiement accepté\nB --> T : Autorisation\nT : Enregistrer le billet\nT --> C : Afficher le billet\nopt SMS demandé\nC > T : Demander l'envoi par SMS\nT --> C : Envoyer le billet\nend\nelse Paiement refusé\nB --> T : Refus\nT --> C : Afficher l'échec\nend"),
    st: "C,T,B,m1 : L'include vers S'authentifier devient un ref. Son détail est dans un autre diagramme.\nm2..m5 : L'échange que tu connais déjà, résumé.\nm6,m7,m8,m9 : Première branche : le billet est enregistré, puis affiché.\nm13,m14 : Deuxième branche : le refus. Une seule des deux branches sera suivie.\nm10,m11,m12 : L'extend devient un opt, imbriqué dans la branche acceptée." },
  { id: "ep23", t: "Épisode 7. Annuler un événement", txt: "L'organisateur annule un événement. Tadhkra enregistre l'annulation. Ensuite, le remboursement des clients et l'envoi des messages d'information se font en parallèle. Quand les deux sont terminés, Tadhkra édite un rapport. Si aucun billet n'a été vendu, on passe directement au rapport.",
    ask: "Quel diagramme choisis-tu, et pourquoi ? Combien de losanges et combien de barres ?",
    good: "<b>Un diagramme d'activités :</b> l'énoncé parle d'étapes, d'un choix et de parallélisme. <b>Deux losanges :</b> la décision « Billets vendus ? » et la fusion avant le rapport. <b>Deux barres :</b> la bifurcation et l'union. Chaque ouverture a sa fermeture, de la même forme.",
    m: C.act("i init @1,0\na act Demander l'annulation @1,1\nb act Enregistrer l'annulation @1,2\nd dec Billets vendus ? @1,3.2\nk fork @0.5,4.4 w430\nr act Rembourser les clients @0,5.3\ns act Envoyer les messages @1,5.3\nj join @0.5,6.2 w430\nm merge @1.9,6.2\nx act Éditer le rapport @1.9,7.2\ne end @1.9,8.1\ni > a > b > d\nd > k [Oui]\nd > m [Non]\nk > r > j\nk > s > j\nj > m\nm > x > e"),
    st: "i,a,b : L'organisateur demande, Tadhkra enregistre.\nd : « Si aucun billet n'a été vendu » : une décision, avec ses deux gardes.\nk,r,s : « En parallèle » : une barre, deux flux qui avancent.\nj : « Quand les deux sont terminés » : une barre qui attend.\nm,x,e : Le chemin [Non] et le chemin [Oui] se rejoignent par un losange, puis le rapport est édité." }
];

const story = { t: "Le soir du concert", intro: "Tu retrouves le guichet du chapitre 1. Hier, tu regardais le panneau. Ce soir, tu écoutes la conversation, puis tu passes derrière.",
  s: [
    ["Deux fils pendent du plafond", "Yasmine se tient à gauche. Le guichet est au milieu. Un long fil pend derrière chacun jusqu'au sol. Plus on descend le long du fil, plus il est tard.", "Les fils sont les <b>lignes de vie</b>. Le temps va de haut en bas.", "dss"],
    ["Le papier glissé sous la vitre", "Yasmine glisse un papier : « Deux places, zone A ». Elle l'envoie droit devant elle, jamais en biais. Le guichet le prend.", "Le papier est un <b>message</b>, une flèche horizontale avec un texte.", "message"],
    ["L'employé se retourne", "L'employé se tourne vers son plan de salle et compte les places. Il parle tout seul. Yasmine attend.", "Se parler à soi-même : <b>message réflexif</b>. Une action interne.", "message"],
    ["L'écho", "Puis une voix revient par le haut-parleur, un peu hachée : « Qua-rante… di-nars ».", "La voix hachée est le <b>retour</b>, en pointillés.", "retour"],
    ["Le cadre avec un interrupteur", "Sur le mur, un cadre avec un interrupteur. Allumé : porte-clés souvenir. Éteint : il ne se passe rien.", "Un seul bouton, un seul cas : <b>opt</b>.", "opt"],
    ["Le cadre avec deux lampes", "À côté, un cadre avec une lampe verte et une lampe rouge. Une seule s'allume, jamais les deux. Vert : billet. Rouge : refus.", "Deux lampes, une seule allumée : <b>alt</b>.", "alt"],
    ["Le tourniquet", "Un groupe de six amis arrive. Le tourniquet tourne : un billet, un billet, un billet… Il s'arrête quand il n'y a plus personne.", "Le tourniquet est le <b>loop</b>. La file est sa garde.", "loop"],
    ["Derrière la porte, le carrefour", "Tu passes derrière. Au sol, des flèches peintes. Un panneau en losange : « Avec billet, à droite. Sans billet, à gauche. » Tu prends un seul chemin. Plus loin, un autre losange réunit les deux couloirs.", "Losange qui ouvre : <b>décision</b>. Losange qui réunit : <b>fusion</b>.", "decision"],
    ["La barrière des techniciens", "Le régisseur frappe dans ses mains. L'équipe son part à gauche, l'équipe lumière part à droite, en même temps. Une longue barrière ferme la scène. Elle ne se lève que lorsque les deux équipes sont revenues.", "La barrière est la <b>barre</b> : bifurcation au départ, <b>union</b> à l'arrivée. Elle attend tout le monde.", "union"],
    ["Les lignes au sol", "Des bandes de couleur traversent les coulisses : bleu pour le son, rouge pour la lumière, vert pour la sécurité. Personne ne marche sur la bande d'un autre.", "Les bandes sont les <b>couloirs</b> : qui fait quoi.", "couloir"]
  ], end: "Au guichet, tu suis une seule conversation. En coulisses, tu vois tous les chemins. C'est exactement la différence entre une séquence et un diagramme d'activités." };

const fiche = {
  intro: "Deux diagrammes, deux questions. Séquence : qui dit quoi à qui, dans quel ordre ? Activités : quelles actions, quels choix, quel parallélisme ?",
  defs: [["Séquence système", "Un scénario d'un cas d'utilisation, le système vu comme une boîte noire."], ["Ligne de vie", "Pointillés verticaux. Le temps descend."], ["Message", "Flèche horizontale nommée. Réflexif : action interne."], ["Retour", "Flèche en pointillés, réponse à une demande."], ["Fragment", "Cadre avec opérateur, garde et opérandes."], ["Activités", "Enchaînement d'actions, avec choix et parallélisme."], ["Décision, fusion", "Losanges. Un seul chemin est suivi."], ["Bifurcation, union", "Barres. Tous les chemins sont suivis, et on attend tout le monde."], ["Couloir", "Colonne d'un responsable."]],
  head: ["Symbole", "Où", "Dessin", "Se lit"],
  notation: [["Message", "séquence", "trait plein, flèche", "Demande à"], ["Retour", "séquence", "pointillés, flèche ouverte", "Répond à"], ["ref", "séquence", "cadre avec un nom", "Décrit ailleurs"], ["loop", "séquence", "cadre, garde ou (min,max)", "Répéter"], ["opt", "séquence", "cadre, un opérande", "Si… alors"], ["alt", "séquence", "cadre, plusieurs opérandes", "Si… alors… sinon"], ["Nœud initial, fin", "activités", "disque plein, disque cerclé", "Début, fin de tout"], ["Fin de flot", "activités", "cercle avec une croix", "Fin d'une seule branche"], ["Décision, fusion", "activités", "losange", "Un chemin parmi plusieurs"], ["Bifurcation, union", "activités", "barre pleine", "Tous les chemins"]],
  diff: [["Séquence", "Activités"], ["Des messages entre participants", "Des actions qui s'enchaînent"], ["Un scénario, enrichi par des fragments", "Tous les chemins d'un cas ou d'un processus"], ["Répond à : qui parle à qui ?", "Répond à : que fait-on ensuite ?"], ["alt, loop", "Décision, retour en arrière"], ["Parallélisme peu visible", "Parallélisme très visible, avec les barres"]],
  traps: ["Faire apparaître la base de données ou l'interface dans une séquence système.", "Relier deux acteurs par un message.", "Oublier la garde d'un fragment ou d'une sortie de décision.", "Utiliser opt alors qu'il existe un « sinon ».", "Mettre dans la boucle ce qui n'arrive qu'une fois.", "Fermer une décision avec une barre.", "Laisser une branche sans fin.", "Écrire un nom au lieu d'un verbe dans une action.", "Dessiner un retour sans demande.", "Placer une action dans le couloir de celui qui la demande."],
  method: ["Relire la description textuelle du cas, ou écrire vite son scénario nominal.", "Séquence : placer l'acteur principal, le système, puis les acteurs sollicités.", "Transformer chaque étape : « le client… » message, « le système vérifie » réflexif, « le système affiche » retour.", "Repérer « si », « sinon », « chaque », « peut » et poser les cadres avec leurs gardes.", "Activités : placer le début et la fin, puis le chemin normal, puis les autres branches.", "Fermer ce qui est ouvert : losange avec losange, barre avec barre.", "Relire du haut vers le bas avec le doigt et comparer avec l'énoncé."],
  when: "Séquence : quand on demande les échanges ou l'interaction. Activités : quand on demande le processus, les étapes, les traitements parallèles ou la répartition entre services.",
  check: ["Un seul objet pour le système", "L'acteur principal envoie le premier message", "Aucun message entre deux acteurs", "Chaque retour répond à une demande", "Chaque cadre a un opérateur et une garde", "Les alternatives de l'énoncé sont toutes présentes", "Un début et au moins une fin dans les activités", "Chaque sortie de décision a une garde", "Losange avec losange, barre avec barre", "Les noms sont les mêmes que dans le DCU"]
};

C.addChapter({
  n: 2, col: "b", title: "Analyse dynamique", ask: "Comment ça se déroule ?", lead: "Tu connais les services. Maintenant, regarde-les vivre.",
  big: [["b s7", "De quoi ça parle ?", "<p>De la <b>vue comportementale</b> du système. Tu prends un cas d'utilisation du chapitre 1 et tu montres comment il se déroule. Deux diagrammes le font : la <b>séquence</b>, pour les échanges, et les <b>activités</b>, pour les étapes, les choix et le parallélisme.</p>"],
    ["w s5", "Quel problème ça règle ?", "<p>Une ellipse « Réserver » ne dit pas ce qui se passe quand il n'y a plus de place. Sans vue dynamique, chacun imagine sa propre histoire, et les cas d'erreur sont découverts trop tard.</p>"],
    ["w s12", "Sa place dans la méthode", `<p>Tu utilises ce que tu as déjà produit. Rien ne sort de nulle part.</p><div class="tw"><table><tr><th>Chapitre 1</th><th>Devient dans la séquence</th><th>Devient dans les activités</th></tr><tr><td>Acteur principal</td><td>Première ligne de vie</td><td>Un couloir, si on en dessine</td></tr><tr><td>Acteur «secondary»</td><td>Ligne de vie à droite</td><td>Un autre couloir</td></tr><tr><td>Étape du scénario nominal</td><td>Un message</td><td>Une action</td></tr><tr><td>Scénario alternatif</td><td>alt ou opt</td><td>Une branche de décision</td></tr><tr><td>Include</td><td>ref, ou messages obligatoires</td><td>Une action toujours faite</td></tr></table></div>`],
    ["s s6", "Après ce chapitre, tu sauras", `<ul class="list"><li>choisir entre séquence et activités ;</li><li>traduire un scénario en messages, ligne par ligne ;</li><li>choisir le bon fragment et écrire sa garde ;</li><li>distinguer un choix d'un parallélisme ;</li><li>vérifier que ton dessin raconte la même histoire que l'énoncé.</li></ul>`],
    ["w s6", "Analyse, pas conception", "<p>Ici, le système reste une <b>boîte noire</b>. Tu montres ce qu'il échange avec l'extérieur. Au chapitre 4, tu ouvriras la boîte et tu verras les objets qui se parlent à l'intérieur. Même type de dessin, autre question.</p>"]],
  concepts, tad, story, fiche,
  tadEnd: "Le ref vient de l'include, l'opt vient de l'extend, les lignes de vie viennent des acteurs. Un bon diagramme dynamique ne fait que dérouler le diagramme de cas d'utilisation.",
  vis: [
    { t: "La vente en ligne d'ouvrages, message par message", p: "C'est l'étude de cas du cours (p. 17 et 18), cas « Passer commande ». Avant chaque clic, dis qui va parler.", m: livres, st: `C,S,B : Les participants viennent du DCU du chapitre 1 : le client, le site et le système d'autorisation bancaire.
m1..m4 : « Si le client n'est pas inscrit » : rien d'autre à faire s'il l'est déjà. C'est un <b>opt</b>.
m5..m8 : Le client ajoute et enlève des ouvrages autant qu'il veut : <b>loop</b>, tant que le panier n'est pas validé.
m9..m11 : Une seule fois, après la boucle : coordonnées, contrôle interne, récapitulatif.
m12,m13 : Le client confirme. Le site enregistre la commande.
m14,m15 : Le site sollicite la banque, qui vérifie de son côté.
m16..m18 : Première branche du <b>alt</b> : paiement accepté.
m19,m20 : Seconde branche : refus. Une seule des deux est exécutée.` },
    { t: "Le garage MonAuto, action par action", p: "Deuxième étude de cas du cours (p. 31 et 32). Regarde comment le parallélisme et la répétition vivent ensemble.", m: monauto, st: `lanes : Trois responsables sont nommés dans l'énoncé : trois couloirs.
i,f : Le chef d'atelier crée la fiche. C'est le déclenchement.
b,t,r : Le travail des employés et les pièces sont saisis <b>en parallèle</b> : une barre.
d : Tant que la réparation n'est pas finie, on revient à la saisie du travail. C'est une <b>itération</b>.
j : La fiche attend les deux flux : l'<b>union</b>.
c,x,e : Clôture, export en comptabilité, fin.` }],
  html: `<section class="sec"><h2>Séquence ou activités ?</h2><div class="tw c w"><table><tr><th></th><th>Séquence système</th><th>Activités</th></tr><tr><td><b>Question</b></td><td>Qui dit quoi à qui ?</td><td>Que fait-on, dans quel ordre ?</td></tr><tr><td><b>Mots de l'énoncé</b></td><td>demande, envoie, répond, affiche, interaction</td><td>processus, étapes, en parallèle, selon, une fois terminé</td></tr><tr><td><b>Choix</b></td><td>alt, opt</td><td>losange</td></tr><tr><td><b>Répétition</b></td><td>loop</td><td>retour en arrière</td></tr><tr><td><b>Obligation partagée</b></td><td>ref</td><td>action commune</td></tr><tr><td><b>Ce qu'il cache</b></td><td>le travail interne du système</td><td>les messages et leurs destinataires</td></tr></table></div></section>
<section class="sec"><h2>De la phrase au dessin</h2><div class="tw c w"><table><tr><th>Quand je lis</th><th>Séquence</th><th>Activités</th></tr><tr><td>« Le client saisit… »</td><td>message du client vers le système</td><td>action, couloir Client</td></tr><tr><td>« Le système vérifie… »</td><td>message réflexif</td><td>action, puis souvent un losange</td></tr><tr><td>« Le système affiche… »</td><td>retour en pointillés</td><td>action, couloir Système</td></tr><tr><td>« Si… » tout seul</td><td>opt</td><td>losange, une branche va directement à la suite</td></tr><tr><td>« Si… sinon… »</td><td>alt</td><td>losange à deux branches</td></tr><tr><td>« Pour chaque… », « tant que… »</td><td>loop</td><td>retour en arrière</td></tr><tr><td>« En même temps que… »</td><td>plutôt les activités</td><td>bifurcation</td></tr><tr><td>« Une fois que tout est fini… »</td><td>plutôt les activités</td><td>union</td></tr></table></div></section>
<section class="sec"><h2>Losange ou barre ?</h2><div class="g"><div class="c w s6"><h3>Losange : un seul chemin</h3><div class="cv" data-m="ch2m.verif"></div><p>On choisit. À la réunion, personne n'attend.</p></div><div class="c w s6"><h3>Barre : tous les chemins</h3><div class="cv" data-m="ch2m.par"></div><p>On se partage le travail. À la réunion, tout le monde attend.</p></div></div></section>`,
  cases: ["virement", "livraison", "remboursement", "td2-1", "td2-2", "td2-3", "td2-4", "td2-5", "livres", "monauto"]
});
C.ch2m.par = concepts.find(c => c.id === "union").m;
