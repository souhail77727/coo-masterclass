/* Chapitre 1 : contenu pédagogique. "p." renvoie au PDF Chapitre 1 de la prof. */
import { C } from "../coo.js";

const N = (id, type, name, x, y) => ({ id, type, name, x, y });
const E = (id, type, from, to, secondary, lab) => ({ id, type, from, to, secondary: !!secondary, lab });
// Laisse toujours une bande libre pour le nom du système en haut de la frontière.
const D = (system, nodes, edges, o) => {
  const m = Object.assign({ system, nodes, edges, w: 960, h: 320 }, o || {}), top = Math.min(...nodes.filter(n => n.type === "uc").map(n => n.y)), d = Math.max(0, 84 - top);
  m.nodes = nodes.map(n => Object.assign({}, n, { y: n.y + d })); m.h += d; return m;
};
C.mk = { N, E, D };

C.CATS = {
  diagramme: ["Confusion entre diagrammes", "Avant de dessiner, demande-toi quelle question on te pose : qui fait quoi, dans quel ordre, ou avec quelles données ?"],
  notation: ["Notation UML", "Relis chaque trait avec sa phrase : nature des deux bouts, style du trait, sens de la flèche, stéréotype."],
  enonce: ["Interprétation de l'énoncé", "Souligne les verbes et les mots de fréquence (tout, doit, peut, s'il le souhaite) avant de dessiner."],
  multiplicite: ["Multiplicité", "Évaluée à partir du chapitre 3."],
  relation: ["Relation mal choisie", "Pose le test : toujours ? parfois ? une façon de ? Une seule de ces réponses est la bonne."],
  acteur: ["Acteur mal identifié", "Vérifie les deux conditions du cours : externe ET en relation directe avec le système."],
  oubli: ["Élément oublié", "Quand tu as fini, reprends l'énoncé phrase par phrase et coche ce qui est représenté."],
  incoherence: ["Incohérence", "Compare tes réponses entre elles : mêmes acteurs, mêmes noms, mêmes règles."],
  justification: ["Justification insuffisante", "Une justification complète = la phrase de l'énoncé + la règle du cours + la conclusion."]
};
C.CONCEPTS = {
  axe: "Axe fonctionnel", acteur: "Acteur", principal: "Acteur principal et secondaire", heritage: "Héritage entre acteurs",
  cas: "Cas d'utilisation", frontiere: "Frontière du système", association: "Association", include: "Inclusion (include)",
  extend: "Extension (extend)", gencas: "Généralisation entre cas", description: "Description textuelle"
};
const Q = (id, concept, cat, q, o, m) => ({ id, concept, cat, q, o, m });
const ok = (t, w) => ({ t, w, ok: true }), no = (t, w) => ({ t, w });

C.concepts = [
  { id: "axe", p: "p. 3 à 5",
    f: "L'axe fonctionnel décrit le fonctionnement du système <b>du point de vue de l'utilisateur</b>. Il détermine les besoins attendus par chaque acteur : le <b>QUOI</b>. Son outil est le diagramme de cas d'utilisation (DCU), qui identifie les grandes fonctionnalités et les limites du système.",
    s: "Tu décris ce que le système rend comme services, pas comment il est programmé. Comme la carte d'un restaurant : elle dit ce que tu peux commander, jamais la recette.",
    e: "« Le client réserve une chambre » est fonctionnel. « La réservation est enregistrée dans la table RESERVATION » est technique : cela n'a pas sa place ici.",
    w: "Le cours place les cas d'utilisation au centre du projet (p. 5) : l'utilisateur les exprime, l'analyste les comprend, l'architecte les conçoit, le programmeur les réalise, le testeur les vérifie. Un besoin oublié ici sera oublié partout.",
    c: "Croire que le DCU raconte un <b>déroulement</b>. Il n'a ni début, ni fin, ni ordre de lecture. Deux ellipses placées l'une sous l'autre ne veulent pas dire « d'abord puis ensuite ».",
    l: "L'axe fonctionnel dit <b>quoi</b>. L'axe dynamique (chapitres 2 et 4) dira <b>comment ça se déroule</b>. L'axe statique (chapitre 3) dira <b>de quoi le système est fait</b>.",
    x: "Cas limite : « Le système doit répondre en moins de 2 secondes. » C'est une contrainte de qualité, pas un service demandé par un acteur. Elle ne devient pas une ellipse.",
    q: [Q("axe1", "axe", "diagramme", "L'énoncé demande : « Montrez dans quel ordre le client choisit, paie puis reçoit son billet. » Est-ce un travail pour le DCU ?", [
      no("Oui, avec trois cas reliés par include", "Include veut dire « toujours aussi », pas « ensuite ». Tu utiliserais une relation du DCU pour raconter une suite d'étapes."),
      ok("Non, l'ordre des étapes appartient à l'axe dynamique", "Le DCU inventorie les services. « Dans quel ordre » annonce un scénario, une séquence ou une activité."),
      no("Oui, si on place les cas de haut en bas", "La position des ellipses n'a aucun sens en UML. Le correcteur ne peut pas y lire un ordre.")])] },
  { id: "acteur", p: "p. 7",
    f: "Un acteur est un utilisateur <b>EXTERNE</b> et en relation <b>DIRECTE</b> avec le système. Cela peut être une personne, du matériel (capteurs, moteurs, relais…) ou un autre système.",
    s: "Pour être acteur, il faut réussir deux tests. Est-il <b>dehors</b> ? Touche-t-il <b>lui-même</b> le système ? Si un seul test échoue, ce n'est pas un acteur.",
    e: "Tu téléphones à une agence, et l'employé saisit ta réservation. L'acteur est l'<b>employé</b>. Toi, tu es externe, mais ta relation avec le système est indirecte.",
    w: "Un acteur mal choisi fausse tout le reste : ses cas, ses droits, puis le premier participant du diagramme de séquence. C'est donc la première chose à fixer.",
    c: "Prendre tous les noms de personnes de l'énoncé pour des acteurs. Un énoncé parle souvent de gens qui n'utilisent jamais le logiciel.",
    l: "Un acteur se relie à un cas par une <b>association</b>. Entre acteurs, une seule relation existe : l'<b>héritage</b>.",
    x: "Un acteur est un <b>rôle</b>, pas une personne. Si Sami est caissier le matin et client le soir, tu dessines deux acteurs : Caissier et Client. À l'inverse, vingt caissiers font un seul acteur.",
    m: D("Système d'arrosage", [N("a", "actor", "Jardinier", 80, 140), N("b", "system", "Capteur d'humidité", 870, 140), N("u", "uc", "Régler les seuils", 340, 140), N("v", "uc", "Relever l'humidité", 620, 140)], [E("1", "assoc", "a", "u"), E("2", "assoc", "b", "v")], { h: 270 }),
    mc: "Humain : stick man. Matériel ou autre système : classeur avec «actor».",
    q: [Q("act1", "acteur", "acteur", "« Le patient appelle la secrétaire, qui enregistre le rendez-vous dans l'application. » Qui est acteur ?", [
      no("Le patient", "Le patient est bien externe, mais il ne touche pas l'application. Sa relation est indirecte."),
      ok("La secrétaire", "Elle est externe au logiciel et elle le manipule elle-même. Les deux conditions sont réunies."),
      no("Les deux", "Il faut les deux conditions pour chacun. Le patient échoue au test « direct ».")]),
      Q("act2", "acteur", "acteur", "Une barrière de parking est commandée par l'application étudiée. L'énoncé parle aussi de la base de données de cette application. Que dessines-tu ?", [
      no("La barrière et la base de données comme acteurs", "La base de données est une partie du système étudié. Elle est interne, donc jamais acteur."),
      ok("La barrière seulement, en classeur", "C'est un matériel externe en relation directe avec le système. La base est à l'intérieur."),
      no("Aucun des deux, un acteur est humain", "Le cours cite explicitement les capteurs, moteurs, relais et autres systèmes.")])] },
  { id: "principal", p: "p. 8 et 9",
    f: "L'acteur <b>principal</b> déclenche une fonctionnalité et obtient un résultat observable. L'acteur <b>secondaire</b> contribue à l'achèvement du cas. Le principal <b>sollicite</b> le cas ; le secondaire <b>est sollicité par</b> le cas.",
    s: "Demande : qui a commencé ? C'est le principal. Et qui le système appelle-t-il pour pouvoir finir ? C'est le secondaire.",
    e: "Payer une commande : le client lance le paiement, puis le site interroge le système bancaire. Client est principal. Système bancaire est secondaire.",
    w: "La distinction prépare le diagramme de séquence. Le principal envoie le premier message. Le secondaire en reçoit un au milieu.",
    c: "Croire que secondaire veut dire « moins important » ou « non humain ». Un directeur qui doit valider une demande lancée par un employé est secondaire <b>pour ce cas</b>.",
    l: "La notation tient sur l'<b>association</b> : trait continu, avec «secondary» ajouté sur la relation pour le secondaire.",
    x: "Le rôle dépend du cas. Un même acteur peut être principal pour un cas et secondaire pour un autre (p. 8). Donc on n'écrit jamais « secondaire » sur l'acteur, mais sur le trait.",
    m: D("Boutique en ligne", [N("a", "actor", "Client", 80, 140), N("b", "system", "Système bancaire", 870, 140), N("u", "uc", "Payer commande", 480, 140)], [E("1", "assoc", "a", "u"), E("2", "assoc", "u", "b", true)], { h: 270 }),
    mc: "Le Client déclenche. Le Système bancaire est appelé pour autoriser.",
    q: [Q("pri1", "principal", "acteur", "« L'employé dépose une demande de congé. Le système la transmet au responsable, dont l'avis permet de la clôturer. » Pour le cas « Demander un congé », le responsable est :", [
      no("Principal, car c'est lui qui décide", "Décider n'est pas déclencher. Le cas commence quand l'employé dépose sa demande."),
      ok("Secondaire, car le cas le sollicite pour s'achever", "Il est appelé en cours de route et contribue à l'achèvement. C'est la définition du cours."),
      no("Pas un acteur, car il est humain", "Le caractère humain ne change rien. Seul compte son rôle dans ce cas.")])] },
  { id: "heritage", p: "p. 10",
    f: "La seule relation possible entre deux acteurs est l'<b>héritage</b>, ou généralisation. A est une généralisation de B si A peut être substitué par B : tous les cas accessibles à A le sont aussi à B, mais <b>l'inverse n'est pas vrai</b>. La flèche pointe vers l'acteur le plus général.",
    s: "« B peut faire tout ce que fait A, plus autre chose. » B hérite de A. La flèche part de B, le plus riche, et va vers A, le plus simple.",
    e: "Le directeur des ventes passe et suit des commandes comme le responsable commande. En plus, il gère le stock. Directeur des ventes hérite de Responsable commande.",
    w: "Sans héritage, tu répètes les mêmes traits pour chaque acteur. Le dessin devient illisible, et la règle de l'énoncé disparaît.",
    c: "Confondre <b>hiérarchie</b> et <b>héritage</b>. Un chef n'hérite pas de son employé parce qu'il le dirige. Il en hérite seulement s'il peut faire ses actions dans le système.",
    l: "Même flèche que la <b>généralisation entre cas</b> et, au chapitre 3, que l'héritage entre classes : triangle vide vers le général.",
    x: "Deux acteurs partagent une partie de leurs cas, et chacun a des cas propres. Aucun n'hérite de l'autre. Tu peux créer un acteur général (par exemple Utilisateur) qui porte les cas communs, et faire hériter les deux.",
    m: D("Gestion commerciale", [N("a", "actor", "Responsable commande", 80, 80), N("b", "actor", "Directeur des ventes", 80, 270), N("u", "uc", "Passer commande", 420, 70), N("v", "uc", "Suivre commande", 420, 160), N("w", "uc", "Gérer le stock", 420, 280)], [E("1", "assoc", "a", "u"), E("2", "assoc", "a", "v"), E("3", "gen", "b", "a"), E("4", "assoc", "b", "w")], { h: 370 }),
    mc: "Exemple du cours. Le directeur atteint les trois cas, le responsable seulement deux.",
    q: [Q("her1", "heritage", "relation", "« Le modérateur dispose de toutes les fonctions du membre. Il peut aussi supprimer des messages. » Quelle flèche ?", [
      no("De Membre vers Modérateur", "Elle dirait que le membre peut faire tout ce que fait le modérateur, donc supprimer des messages. L'énoncé dit l'inverse."),
      ok("De Modérateur vers Membre", "La flèche va vers le plus général. Le modérateur hérite des cas du membre et ajoute le sien."),
      no("Une association entre les deux", "Le cours est clair : la seule relation possible entre deux acteurs est l'héritage.")]),
      Q("her2", "heritage", "enonce", "« Le chef d'agence encadre les guichetiers. Il consulte les statistiques. » L'énoncé ne dit rien d'autre. Que fais-tu ?", [
      no("Chef d'agence hérite de Guichetier", "Encadrer est une hiérarchie. Rien ne dit que le chef effectue les opérations de guichet dans le système."),
      ok("Pas d'héritage : chacun ses cas", "L'héritage exige que tous les cas du guichetier soient accessibles au chef. L'énoncé ne le dit pas."),
      no("Guichetier hérite de Chef d'agence", "Le guichetier obtiendrait les statistiques, ce que rien ne justifie.")])] },
  { id: "cas", p: "p. 11",
    f: "Un cas d'utilisation est une fonctionnalité <b>visible de l'extérieur</b> du système. Il répond à un besoin. Il exprime un service réalisé <b>de bout en bout</b>, avec un déclenchement, un déroulement et une fin, pour l'acteur qui l'initie. Il implique des actions plus élémentaires.",
    s: "Si l'acteur peut dire « c'est fait, j'ai obtenu ce que je voulais », tu tiens un cas. S'il dit « c'est une étape », ce n'en est pas un.",
    e: "« Retirer de l'argent » est un cas : tu repars avec des billets. « Saisir le montant » est une étape du retrait.",
    w: "Le bon niveau de détail fait la différence entre un DCU lisible et une liste de boutons. Les étapes ne sont pas perdues : elles vont dans la description textuelle.",
    c: "Transformer chaque verbe de l'énoncé en ellipse. « Il saisit son nom, choisit une date et valide » contient trois verbes et souvent un seul cas.",
    l: "Chaque cas important reçoit une <b>description textuelle</b>, puis un diagramme de séquence ou d'activités au chapitre 2.",
    x: "« S'authentifier » n'est pas un but en soi. Pourtant, le cours le dessine comme un cas, parce que plusieurs cas l'incluent. Une sous-fonction mérite une ellipse quand elle est <b>partagée</b> ou <b>exigée explicitement</b> par l'énoncé.",
    q: [Q("cas1", "cas", "enonce", "« Pour réserver, le client saisit les dates, choisit une chambre et confirme. » Combien de cas d'utilisation ?", [
      no("Quatre : Réserver, Saisir les dates, Choisir une chambre, Confirmer", "Les trois derniers sont des actions élémentaires. Aucune ne rend seule un service complet."),
      ok("Un seul : Réserver une chambre", "Le service de bout en bout est la réservation. Les trois verbes seront les étapes du scénario nominal."),
      no("Trois, un par étape", "Tu as découpé le déroulement. C'est le travail du scénario ou du diagramme d'activités.")]),
      Q("cas2", "cas", "notation", "Quel nom convient à un cas d'utilisation ?", [
      no("Facture", "C'est une donnée. Elle deviendra sans doute une classe au chapitre 3."),
      no("Page de paiement", "C'est un écran, donc une vision informatique. Le cours demande une vision utilisateur."),
      ok("Consulter une facture", "Un verbe à l'infinitif et un complément : on lit un service rendu à l'acteur.")])] },
  { id: "frontiere", p: "p. 11, 15 et 17",
    f: "La frontière est le rectangle qui délimite le système étudié et porte son <b>nom</b>. Les cas d'utilisation sont à l'intérieur. Les acteurs, externes par définition, sont à l'extérieur.",
    s: "C'est le mur du système. Dedans : ce que tu dois construire. Dehors : ceux qui s'en servent ou l'aident.",
    e: "Dans la correction du cours, le rectangle s'appelle « Site de Vente de livres ». Le système d'autorisation est dehors, même s'il est informatique.",
    w: "Le DCU doit identifier « les limites du système » (p. 4). C'est la frontière qui répond à cette demande.",
    c: "Mettre un système externe dans le rectangle parce qu'il est informatique. Le critère n'est pas « informatique ou humain », mais « fait partie de ce que je construis, ou non ».",
    l: "Tout trait qui traverse la frontière est une <b>association</b>. Les flèches include, extend et généralisation entre cas restent à l'intérieur.",
    x: "L'énoncé dit parfois : « La société possède déjà un système de gestion du personnel. Ce cahier des charges concerne la location. » La première phrase sert à fixer la frontière : ce système existant n'est pas à modéliser comme un cas.",
    q: [Q("fro1", "frontiere", "enonce", "Tu modélises une application de livraison. Elle demande l'itinéraire à un service de cartographie externe. Où le places-tu ?", [
      no("Dans la frontière, comme un cas « Cartographie »", "Ce n'est ni un verbe, ni une partie de ton application. Ton équipe ne le construit pas."),
      ok("Hors de la frontière, comme acteur système", "Il est externe et en relation directe avec l'application, qui le sollicite."),
      no("Nulle part, car ce n'est pas une personne", "Un autre système est un acteur possible selon le cours (p. 7).")])] },
  { id: "association", p: "p. 9",
    f: "L'association est le <b>chemin de communication</b> entre un acteur et un cas d'utilisation. Elle est représentée par un trait <b>continu</b>.",
    s: "Le trait dit seulement : « cet acteur participe à ce service ». Il ne dit pas quand, ni combien de fois, ni quelles données circulent.",
    e: "Client relié à « Consulter le classement » : le client utilise ce service.",
    w: "Un cas sans association directe ni indirecte n'est demandé par personne. Un acteur sans association ne sert à rien. Ces deux signes révèlent un oubli.",
    c: "Relier deux cas par un trait continu pour dire « ils vont ensemble ». Entre deux cas, il n'y a que include, extend ou généralisation.",
    l: "Avec «secondary», l'association indique un <b>acteur secondaire</b>. Avec l'héritage, l'acteur spécialisé récupère les associations de l'acteur général.",
    x: "Faut-il relier l'acteur à un cas inclus ? Si le client atteint « S'authentifier » uniquement par « Payer », le lien indirect suffit. Tu ajoutes un trait direct seulement si l'acteur peut aussi le lancer seul.",
    q: [Q("ass1", "association", "notation", "Client peut « Commander », et « Commander » inclut « Payer ». Faut-il un trait direct entre Client et « Payer » ?", [
      no("Oui, sinon le client ne peut pas payer", "Il y accède déjà : toute commande entraîne un paiement. Le trait ajouté dirait qu'il peut payer sans commander."),
      ok("Non, sauf si l'énoncé permet de payer séparément", "Le lien passe par l'inclusion. Un trait direct n'est utile que si le cas peut être lancé seul."),
      no("Oui, et il faut enlever l'include", "Tu perdrais la règle « toute commande est payée », qui est l'information importante.")])] },
  { id: "include", p: "p. 12",
    f: "L'inclusion enrichit un cas par un autre cas, qui est une <b>sous-fonction</b>. Elle est <b>impérative</b>, donc systématique. C1 utilise C2 : toute activation de C1 entraîne une activation de C2. Notation : flèche pointillée <b>de C1 vers C2</b>, avec «include».",
    s: "Test de la phrase : « Est-il possible de finir C1 sans jamais faire C2 ? » Si la réponse est non, c'est un include.",
    e: "Retirer de l'argent et verser de l'argent incluent tous deux « Mettre à jour le compte ». Impossible de terminer l'un ou l'autre sans mise à jour.",
    w: "L'inclusion a deux intérêts. Elle montre une obligation de l'énoncé, et elle évite de décrire deux fois la même sous-fonction.",
    c: "Lire la flèche comme « ensuite ». Elle signifie « a besoin de ». S'authentifier arrive avant le paiement, pourtant la flèche part de Payer.",
    l: "À comparer avec <b>extend</b>, qui est facultatif et dont la flèche va dans l'autre sens. Dans un diagramme de séquence, l'inclusion se traduit souvent par un fragment <b>ref</b> (chapitre 2).",
    x: "« Le client doit s'authentifier pour accéder aux différentes fonctionnalités. » La correction de la prof fait partir un include de chaque cas concerné vers S'authentifier. Une <b>variante</b> consiste à écrire « client authentifié » en précondition. Elle est correcte dans la description textuelle, mais le DCU montre alors moins de choses. En examen, garde l'include.",
    m: D("Distributeur de billets", [N("u", "uc", "Retirer argent", 310, 90), N("v", "uc", "Verser argent", 310, 210), N("w", "uc", "Mettre à jour le compte", 640, 150)], [E("1", "include", "u", "w"), E("2", "include", "v", "w")], { h: 290 }),
    mc: "Exemple du cours : deux cas partagent la même sous-fonction obligatoire.",
    q: [Q("inc1", "include", "relation", "« Toute inscription nécessite la vérification du numéro d'étudiant. » Que dessines-tu ?", [
      ok("S'inscrire → Vérifier le numéro, «include»", "« Toute » et « nécessite » donnent une obligation. La flèche part du cas qui a besoin de l'autre."),
      no("Vérifier le numéro → S'inscrire, «include»", "Cette flèche dit que chaque vérification provoque une inscription. Le sens est inversé."),
      no("Vérifier le numéro → S'inscrire, «extend»", "Extend signifie « parfois ». L'énoncé dit « toute ».")])] },
  { id: "extend", p: "p. 13",
    f: "L'extension enrichit un cas par un autre cas de sous-fonction, mais celui-ci est <b>optionnel</b>, donc non systématique. Le cas de base peut s'exécuter <b>seul</b>, sans l'extension. Notation : flèche pointillée <b>de l'extension C2 vers le cas de base C1</b>, avec «extend».",
    s: "C'est un bonus. Il s'accroche au cas de base, mais le cas de base ne dépend pas de lui.",
    e: "Imprimer un ticket étend Retirer argent. Tu peux retirer sans ticket. Par contre, le ticket n'existe pas sans retrait.",
    w: "Elle montre qu'un service est facultatif. C'est une règle de l'énoncé, souvent cachée dans « s'il le souhaite », « peut aussi » ou « en cas de ».",
    c: "Inverser la flèche. Pour include, elle part du cas de base. Pour extend, elle <b>arrive</b> au cas de base. Astuce : la flèche part toujours de celui qui a besoin de l'autre pour exister ou finir.",
    l: "Dans un scénario, une extension devient souvent un <b>scénario alternatif</b>. Dans une séquence, elle devient un fragment <b>opt</b> (chapitre 2).",
    x: "« Peut » ne suffit pas à justifier un extend. « Le client peut consulter le catalogue » donne une simple association. Il faut un service <b>qui se greffe sur un autre</b> : « pendant ou après X, il peut aussi Y ». La diapo 13 dit aussi que « C2 est une façon particulière de réaliser C1 ». Retiens surtout le critère « optionnel, le cas de base s'exécute seul », car « une façon de » décrit mieux la généralisation.",
    m: D("Distributeur de billets", [N("u", "uc", "Retirer argent", 310, 130), N("v", "uc", "Imprimer ticket", 650, 130)], [E("1", "extend", "v", "u")], { h: 240 }),
    mc: "La flèche part du bonus et touche le cas de base.",
    q: [Q("ext1", "extend", "relation", "« Lors d'une commande, le client peut, s'il le souhaite, ajouter un message cadeau. » Que dessines-tu ?", [
      no("Commander → Ajouter un message, «include»", "Chaque commande aurait alors un message obligatoire. « S'il le souhaite » dit le contraire."),
      no("Commander → Ajouter un message, «extend»", "Bonne relation, mauvais sens. Cette flèche dit que commander est le bonus du message."),
      ok("Ajouter un message → Commander, «extend»", "Le message est facultatif, et la flèche va du bonus vers le cas de base.")]),
      Q("ext2", "extend", "enonce", "« Le visiteur peut consulter le programme. » Où est l'extend ?", [
      no("Consulter le programme étend le site", "Le site est le système, pas un cas. Une extension s'accroche à un cas d'utilisation."),
      ok("Nulle part : c'est une association simple", "« Peut » exprime ici un droit d'accès. Le service ne se greffe sur aucun autre."),
      no("Entre Visiteur et le cas", "Un acteur ne peut jamais être au bout d'un extend.")])] },
  { id: "gencas", p: "p. 14",
    f: "La généralisation relie un cas <b>général</b>, considéré comme abstrait, à des cas <b>spécialisés</b>. Le cas enfant ne peut pas exister sans la logique du cas parent. Notation : trait continu avec une extrémité <b>triangulaire</b> vers le parent.",
    s: "Test de la phrase : « A est <b>une façon de</b> B ». Payer par chèque est une façon de payer. Donc Payer par chèque pointe vers Payer.",
    e: "Rechercher un ouvrage par titre, par ISBN ou par auteur : trois façons de rechercher.",
    w: "L'acteur est relié une seule fois au cas général. Tu montres un choix entre plusieurs manières sans multiplier les traits.",
    c: "Mettre des include vers chaque façon. Tu dirais que chaque paiement se fait par carte <b>et</b> par chèque <b>et</b> en espèces.",
    l: "Même idée que l'<b>héritage entre acteurs</b>, et que l'héritage entre classes (chapitre 3).",
    x: "<b>Convention de la prof :</b> dans la correction du TD1, « Gérer X » est le parent de Ajouter, Modifier, Supprimer et Consulter X, reliés par généralisation. Garde cette convention en examen. <b>Variante justifiée :</b> certains livres relient ces cas par extend, ou dessinent seulement les quatre cas sans parent. Si l'énoncé ne dit que « gérer », ta réponse reste défendable à condition d'être cohérente partout.",
    m: D("Billetterie", [N("a", "actor", "Client", 80, 90), N("p", "uc", "Payer ticket", 480, 80), N("u", "uc", "Payer en espèces", 330, 230), N("v", "uc", "Payer par chèque", 630, 230)], [E("0", "assoc", "a", "p"), E("1", "gen", "u", "p"), E("2", "gen", "v", "p")], { h: 310 }),
    mc: "Chaque enfant est une façon complète de réaliser le parent.",
    q: [Q("gen1", "gencas", "relation", "« Le lecteur s'inscrit avec son e-mail ou avec son numéro de carte. » Quelle modélisation ?", [
      no("S'inscrire inclut les deux méthodes", "Include est systématique : il faudrait utiliser les deux à chaque inscription. L'énoncé dit « ou »."),
      ok("Deux cas spécialisés qui pointent vers S'inscrire", "S'inscrire par e-mail est une façon de s'inscrire. Le « ou » entre deux manières annonce une généralisation."),
      no("Les deux méthodes étendent S'inscrire", "Extend suppose que S'inscrire marche sans elles. Or il faut bien choisir une des deux méthodes.")]),
      Q("gen2", "gencas", "relation", "Selon la convention de la prof, « L'administrateur gère les partis (ajout, suppression, modification, consultation) » se dessine :", [
      ok("Quatre cas spécialisés reliés à « Gérer les partis » par généralisation", "C'est la correction officielle du cas 3 du TD1 : chaque opération est une façon de gérer."),
      no("« Gérer les partis » inclut les quatre cas", "Chaque gestion ajouterait, supprimerait, modifierait et consulterait à la fois."),
      no("Un seul cas « Ajouter, supprimer, modifier, consulter »", "Un cas exprime un seul service. Ici, tu en mélanges quatre.")])] },
  { id: "description", p: "correction du TD1",
    f: "La description textuelle précise un cas d'utilisation. La correction du TD1 utilise ces rubriques : cas d'utilisation, acteurs, <b>précondition</b>, <b>postcondition</b>, objectif, <b>scénario nominal</b> numéroté et <b>scénarios alternatifs</b> numérotés à partir de l'étape concernée (5.a, 5.a.1…).",
    s: "L'ellipse donne le titre. La description raconte le film : ce qui doit être vrai avant, l'histoire quand tout va bien, les moments où elle change, ce qui est vrai après.",
    e: "Étape 5 : « Le système vérifie la disponibilité. » Alternative 5.a : « Aucune chambre n'est disponible. » 5.a.1 : « Le système propose d'autres dates. » Puis retour à l'étape 2.",
    w: "C'est souvent la question 2 d'une étude de cas, et la matière première du diagramme de séquence. Un scénario bien numéroté se transforme presque ligne par ligne en messages.",
    c: "Mettre la précondition dans le scénario. Si « le client est authentifié » est une précondition, l'étape 1 ne peut pas être « le client s'authentifie ».",
    l: "Un cas inclus apparaît comme une étape obligatoire du scénario nominal. Une extension apparaît comme un scénario alternatif ou une étape facultative.",
    x: "Alterne les sujets : « Le client… » puis « Le système… ». Une étape comme « La réservation est validée » ne dit pas qui agit : elle sera impossible à traduire en message.",
    q: [Q("des1", "description", "incoherence", "Précondition : « Le client est authentifié. » Quelle première étape est cohérente ?", [
      no("1. Le client saisit son login et son mot de passe", "L'authentification est déjà faite avant le début du cas. Tu te contredis."),
      ok("1. Le client demande à réserver", "Le scénario commence au déclenchement du cas, une fois la précondition vraie."),
      no("1. La réservation est enregistrée", "C'est le résultat, donc une postcondition.")]),
      Q("des2", "description", "notation", "À l'étape 4, le système vérifie le solde. Comment numéroter le cas où il est insuffisant ?", [
      no("Étape 5 du scénario nominal", "Le nominal raconte l'histoire où tout va bien. Cette situation en sort."),
      ok("4.a, puis 4.a.1, 4.a.2…", "Le numéro indique l'étape où l'histoire bifurque. Le correcteur retrouve tout de suite l'endroit."),
      no("Une nouvelle description textuelle", "Le but de l'acteur n'a pas changé. C'est une autre issue du même cas.")])] }
];

/* ---- Exemples du cours construits pas à pas ---- */
C.livre = {
  m: D("Site de Vente de livres", [
    N("c", "actor", "Client", 80, 300), N("s", "system", "Système d'autorisation", 1100, 475),
    N("r", "uc", "Rechercher ouvrages", 300, 150), N("r1", "uc", "Rechercher par auteur", 300, 60), N("r2", "uc", "Rechercher par ISBN", 530, 60), N("r3", "uc", "Rechercher par titre", 760, 60),
    N("k", "uc", "Consulter classement", 300, 260), N("i", "uc", "Imprimer classement", 560, 345), N("a", "uc", "S'authentifier", 860, 250),
    N("p", "uc", "Passer commande", 400, 440), N("y", "uc", "Payer", 720, 475), N("v", "uc", "Suivre commande", 400, 575)], [
    E("cr", "assoc", "c", "r"), E("g1", "gen", "r1", "r"), E("g2", "gen", "r2", "r"), E("g3", "gen", "r3", "r"),
    E("ck", "assoc", "c", "k"), E("x", "extend", "i", "k"), E("cp", "assoc", "c", "p"), E("py", "include", "p", "y"), E("ys", "assoc", "y", "s", true), E("cv", "assoc", "c", "v"),
    E("i1", "include", "r", "a", false, .72), E("i2", "include", "k", "a", false, .6), E("i3", "include", "y", "a"), E("i4", "include", "v", "a", false, .2)], { w: 1180, h: 620 }),
  steps: [
    { add: ["frame", "c"], t: "« Une société désire développer un <b>site de vente de livres</b>. » Le nom du système est donné. « Le client » agit lui-même sur le site : externe et direct, donc acteur." },
    { add: ["r", "cr"], t: "« La principale fonction est la <b>recherche d'ouvrages</b>. » Un service de bout en bout pour le client : un cas et une association." },
    { add: ["r1", "r2", "r3", "g1", "g2", "g3"], t: "« <b>Plusieurs méthodes</b> : par titre, par ISBN ou par auteur. » Chacune est une <b>façon de</b> rechercher : généralisation, triangle vers le cas général." },
    { add: ["k", "ck", "i", "x"], t: "« Accéder aux classements. Il peut, <b>s'il le souhaite</b>, imprimer. » Consulter marche sans imprimer : l'impression est une extension." },
    { add: ["p", "cp", "y", "py"], t: "« Passer la commande en ligne » et « effectue son paiement sur le web ». La prof considère que toute commande est payée : <b>include</b> de Passer commande vers Payer." },
    { add: ["s", "ys"], t: "Le paiement par carte sollicite un organisme externe. Il ne déclenche rien, il aide à finir : acteur <b>«secondary»</b>, dessiné en classeur." },
    { add: ["v", "cv"], t: "« Suivre ses commandes récentes et les détails de livraisons. » Un service autonome. Le détail des livraisons est affiché pendant ce suivi : pas d'ellipse en plus." },
    { add: ["a", "i1", "i2", "i3", "i4"], t: "« Le client <b>doit s'authentifier</b> pour pouvoir accéder aux fonctionnalités. » Obligation partagée : un include part de chaque cas concerné. Passer commande y arrive déjà par Payer." }]
};
C.commande = {
  m: D("Gestion des commandes", [
    N("c", "actor", "Client", 80, 170), N("r", "actor", "Responsable", 80, 380),
    N("p", "uc", "Payer commande", 330, 70), N("e", "uc", "Payer en espèces", 640, 50), N("q", "uc", "Payer par chèque", 640, 130),
    N("s", "uc", "Suivre commande", 330, 220), N("n", "uc", "Annuler commande", 640, 220),
    N("g", "uc", "Gérer le stock", 330, 370), N("a", "uc", "S'authentifier", 640, 370)], [
    E("1", "assoc", "c", "p"), E("2", "gen", "e", "p"), E("3", "gen", "q", "p"), E("4", "assoc", "c", "s"), E("5", "extend", "n", "s"), E("6", "assoc", "r", "g"), E("7", "include", "g", "a")], { h: 460 })
};

/* ---- Comment lire une phrase ---- */
C.triggers = [
  ["« doit », « nécessite », « tout… exige », « obligatoirement »", "include", "Une obligation liée à un cas"],
  ["« s'il le souhaite », « peut aussi », « éventuellement », « en cas de »", "extend", "Un ajout facultatif sur un autre cas"],
  ["« par A, par B ou par C », « plusieurs méthodes », « soit… soit »", "généralisation entre cas", "Des façons de faire la même chose"],
  ["« dispose des mêmes fonctions que… et en plus », « est un… particulier »", "héritage entre acteurs", "Un rôle qui en contient un autre"],
  ["« est transmis à », « est vérifié par » + un système externe", "association «secondary»", "Le système sollicite quelqu'un pour finir"],
  ["« peut consulter », « peut réserver » tout seul", "association simple", "Un droit d'accès, sans greffe sur un autre cas"],
  ["« saisit », « clique », « choisit dans la liste »", "rien dans le DCU", "Des étapes : garde-les pour le scénario"],
  ["« chaque client a un nom et une adresse »", "rien dans le DCU", "Des données : garde-les pour le chapitre 3"]
];
const R = { a: "Association simple", i: "Include", e: "Extend", g: "Généralisation entre cas", h: "Héritage entre acteurs", n: "Rien dans le DCU" };
const P = (id, t, good, concept, why, wrong) => ({ id, concept, cat: good === "n" ? "diagramme" : "relation", q: t, o: Object.keys(R).filter(k => k === good || wrong[k]).map(k => k === good ? ok(R[k], why) : no(R[k], wrong[k])) });
C.phrases = [
  P("ph1", "« Toute annulation entraîne obligatoirement un remboursement. »", "i", "include", "« Toute » et « obligatoirement » : impossible d'annuler sans rembourser. La flèche part d'Annuler.", { e: "Extend rendrait le remboursement facultatif.", g: "Rembourser n'est pas une façon d'annuler." }),
  P("ph2", "« Pendant la consultation d'un film, l'abonné peut éventuellement noter ce film. »", "e", "extend", "Noter se greffe sur la consultation et reste facultatif. La flèche part de Noter.", { i: "On peut consulter sans noter.", a: "L'association montrerait l'accès, mais pas que la note se fait pendant la consultation." }),
  P("ph3", "« L'utilisateur se connecte par empreinte ou par code. »", "g", "gencas", "Deux façons de se connecter. Chacune pointe vers le cas général.", { i: "Il faudrait l'empreinte et le code à chaque fois.", e: "Se connecter ne marche pas si on ne choisit aucune des deux." }),
  P("ph4", "« Le superviseur réalise toutes les opérations de l'agent et clôture les dossiers. »", "h", "heritage", "Tous les cas de l'agent sont accessibles au superviseur, qui en a un de plus.", { g: "On compare deux rôles, pas deux cas.", a: "Aucune association n'existe entre deux acteurs." }),
  P("ph5", "« Le livreur saisit le code du colis puis appuie sur Valider. »", "n", "cas", "Ce sont deux étapes d'un cas comme Confirmer une livraison. Elles iront dans le scénario.", { i: "Tu découperais une suite de gestes en cas d'utilisation.", a: "Appuyer sur un bouton ne rend pas un service complet." }),
  P("ph6", "« Un visiteur peut consulter les horaires. »", "a", "association", "Un service autonome et un droit d'accès : un simple trait continu.", { e: "« Peut » ne suffit pas : consulter ne se greffe sur aucun cas.", n: "C'est bien un service visible et complet pour le visiteur." }),
  P("ph7", "« Chaque dossier contient une date, un motif et un montant. »", "n", "axe", "Des données : elles deviendront des attributs dans le diagramme de classes.", { i: "Un dossier contient des attributs. Include relie deux services.", a: "Aucun acteur et aucun service dans cette phrase." }),
  P("ph8", "« En cas de perte de la carte, l'adhérent qui se présente à l'emprunt peut demander un duplicata. »", "e", "extend", "Une situation occasionnelle s'ajoute à l'emprunt, qui marche normalement sans elle.", { i: "On ne perd pas sa carte à chaque emprunt.", g: "Demander un duplicata n'est pas une façon d'emprunter." })
];
C.bugs = [
  Object.assign(Q("bug1", "include", "relation", "Énoncé : « Tout emprunt exige une vérification de l'abonnement. » Une seule relation est fausse. Laquelle ?", [
    no("L'association Lecteur, Emprunter un livre", "Elle est correcte : le lecteur déclenche l'emprunt."),
    ok("La flèche «include»", "Le sens est inversé. C'est Emprunter qui a besoin de Vérifier : la flèche doit partir d'Emprunter."),
    no("L'extend de Prolonger", "Prolonger est facultatif et pointe vers le cas de base : correct.")]), { m: D("Bibliothèque", [N("a", "actor", "Lecteur", 80, 130), N("u", "uc", "Emprunter un livre", 330, 110), N("v", "uc", "Vérifier l'abonnement", 650, 110), N("w", "uc", "Prolonger l'emprunt", 330, 230)], [E("1", "assoc", "a", "u"), E("2", "include", "v", "u"), E("3", "extend", "w", "u")], { h: 310 }) }),
  Object.assign(Q("bug2", "acteur", "acteur", "Énoncé : « Le client commande au comptoir. Le serveur saisit la commande. Le cuisinier la voit sur son écran. » Quel est le problème ?", [
    no("Le cuisinier est en trop", "Il consulte lui-même l'écran du système : relation directe."),
    ok("Le client est en trop", "Il parle au serveur, jamais au système. Sa relation est indirecte."),
    no("Serveur doit hériter de Client", "Le serveur ne fait pas « tout ce que fait le client » dans le système. Aucun héritage ici.")]), { m: D("Gestion du restaurant", [N("c", "actor", "Client", 80, 80), N("s", "actor", "Serveur", 80, 230), N("k", "actor", "Cuisinier", 870, 160), N("u", "uc", "Saisir une commande", 340, 160), N("v", "uc", "Consulter les commandes", 640, 160)], [E("1", "assoc", "c", "u"), E("2", "assoc", "s", "u"), E("3", "assoc", "k", "v")], { h: 330 }) }),
  Object.assign(Q("bug3", "cas", "diagramme", "Un étudiant veut montrer comment se passe un achat. Quel est le défaut principal ?", [
    ok("Il raconte un déroulement avec des include", "Choisir, Saisir et Confirmer sont des étapes. Un seul cas, Acheter un article, suffit. Le déroulement ira dans le scénario."),
    no("Il manque des numéros sur les flèches", "Numéroter confirmerait l'erreur. Le DCU ne montre jamais un ordre."),
    no("Les flèches devraient être des extend", "Les étapes sont obligatoires, mais surtout ce ne sont pas des services complets.")]), { m: D("Boutique", [N("a", "actor", "Client", 80, 140), N("u", "uc", "Choisir un article", 300, 80), N("v", "uc", "Saisir l'adresse", 480, 180), N("w", "uc", "Confirmer", 670, 80)], [E("1", "assoc", "a", "u"), E("2", "include", "u", "v"), E("3", "include", "v", "w")], { h: 280 }) })
];

/* ---- Tadhkra ---- */
const T = C.tadhkra = {
  m: D("Tadhkra", [
    N("cl", "actor", "Client", 80, 190), N("or", "actor", "Organisateur", 80, 480), N("re", "actor", "Responsable", 80, 670), N("ba", "system", "Système bancaire", 1095, 200), N("co", "actor", "Contrôleur", 1095, 560),
    N("c1", "uc", "Consulter les événements", 310, 90), N("c2", "uc", "Acheter un billet", 310, 210), N("c3", "uc", "S'authentifier", 640, 90), N("c4", "uc", "Recevoir le billet par SMS", 310, 335), N("c5", "uc", "Payer", 640, 210), N("c6", "uc", "Payer par carte", 570, 335), N("c7", "uc", "Payer par portefeuille mobile", 800, 335),
    N("g", "uc", "Gérer les événements", 310, 490), N("g1", "uc", "Ajouter un événement", 600, 440), N("g2", "uc", "Modifier un événement", 600, 525), N("g3", "uc", "Annuler un événement", 600, 610), N("st", "uc", "Consulter les ventes", 310, 680), N("ct", "uc", "Contrôler un billet", 870, 560)], [
    E("a1", "assoc", "cl", "c1"), E("a2", "assoc", "cl", "c2"), E("i1", "include", "c2", "c3"), E("x1", "extend", "c4", "c2"), E("i2", "include", "c2", "c5"), E("g5", "gen", "c6", "c5"), E("g6", "gen", "c7", "c5"), E("s1", "assoc", "c5", "ba", true),
    E("a3", "assoc", "or", "g"), E("h1", "gen", "g1", "g"), E("h2", "gen", "g2", "g"), E("h3", "gen", "g3", "g"), E("h4", "gen", "re", "or"), E("a4", "assoc", "re", "st"), E("a5", "assoc", "co", "ct")], { w: 1180, h: 740 }),
  eps: [
    { id: "ep1", t: "Épisode 1. Le premier service", txt: "Tadhkra vend en ligne des billets de concerts et de festivals. Un client consulte les événements. Il achète un billet : il choisit une date, une catégorie et un nombre de places.",
      ask: "Combien de cas d'utilisation, et pourquoi pas cinq ?", 
      good: "<b>Deux cas :</b> Consulter les événements et Acheter un billet. Choisir la date, la catégorie et le nombre de places sont des étapes de l'achat. Aucune ne rend seule un service complet au client.",
      steps: [{ add: ["frame", "cl"], t: "Le nom du système est Tadhkra. Le client agit lui-même en ligne : acteur." }, { add: ["c1", "a1"], t: "Consulter est un service complet : le client a obtenu son information." }, { add: ["c2", "a2"], t: "Acheter en est un autre. Les trois choix resteront dans le scénario nominal." }] },
    { id: "ep2", t: "Épisode 2. Toujours ou parfois", txt: "Tout achat exige que le client soit authentifié. Après l'achat, il peut, s'il le souhaite, recevoir son billet par SMS.",
      ask: "Deux nouveaux cas arrivent. Quelle relation pour chacun, et dans quel sens va la flèche ?",
      good: "<b>Acheter → S'authentifier, «include».</b> « Tout achat exige » : impossible de finir sans. <b>Recevoir par SMS → Acheter, «extend».</b> « S'il le souhaite » : l'achat marche sans SMS. Dans les deux cas, la flèche part de celui qui a besoin de l'autre.",
      steps: [{ add: ["c3", "i1"], t: "L'achat a besoin de l'authentification : la flèche part d'Acheter." }, { add: ["c4", "x1"], t: "Le SMS a besoin de l'achat pour exister : la flèche part du SMS." }] },
    { id: "ep3", t: "Épisode 3. Plusieurs façons, un coup de fil", txt: "Chaque achat comprend un paiement, par carte ou par portefeuille mobile. Tadhkra demande l'autorisation au système bancaire.",
      ask: "Le « ou » et le système bancaire : comment les représenter ?",
      good: "<b>Payer est inclus</b> dans Acheter (« chaque achat comprend »). <b>Carte et portefeuille mobile sont deux façons de payer :</b> généralisation. <b>Le système bancaire est secondaire :</b> il ne déclenche rien, le cas Payer le sollicite.",
      steps: [{ add: ["c5", "i2"], t: "« Chaque achat comprend un paiement » : include." }, { add: ["c6", "c7", "g5", "g6"], t: "« Par carte ou par portefeuille » : deux triangles vers Payer." }, { add: ["ba", "s1"], t: "Système externe sollicité par le cas : classeur et «secondary» sur le trait." }] },
    { id: "ep4", t: "Épisode 4. Les coulisses", txt: "L'organisateur gère les événements : ajout, modification, annulation. Le responsable a les mêmes droits que l'organisateur et consulte aussi les ventes. À l'entrée, le contrôleur scanne les billets avec l'application. L'agent de sécurité surveille la file.",
      ask: "Qui est acteur, et quelle relation existe entre l'organisateur et le responsable ?",
      good: "<b>Trois nouveaux acteurs :</b> Organisateur, Responsable et Contrôleur. L'agent de sécurité ne touche pas Tadhkra : pas d'acteur. <b>Responsable hérite d'Organisateur</b> (« mêmes droits et aussi »). « Gérer » suit la convention de la prof : généralisation.",
      steps: [{ add: ["or", "g", "a3"], t: "L'organisateur utilise directement le système." }, { add: ["g1", "g2", "g3", "h1", "h2", "h3"], t: "Convention de la prof : chaque opération est une façon de gérer." }, { add: ["re", "h4", "st", "a4"], t: "Mêmes droits et un cas en plus : la flèche va vers Organisateur, le plus général." }, { add: ["co", "ct", "a5"], t: "Le contrôleur scanne lui-même : acteur direct. L'agent de sécurité reste hors du dessin." }] }
  ]
};

/* ---- Histoire ---- */
C.story = [
  ["La vitre du guichet", "Samedi soir, 19 h, au festival. Devant toi, un petit guichet avec une vitre. D'un côté, le public. De l'autre, tout ce que le guichet sait faire. Au-dessus, une enseigne : <b>TADHKRA</b>.", "La vitre est la <b>frontière</b>. L'enseigne est le <b>nom du système</b>.", "frontiere"],
  ["Ceux qui touchent la vitre", "Yasmine s'avance et frappe à la vitre. Derrière elle, son petit frère lui crie : « Prends-moi une place ! » Il ne touche jamais la vitre. Le guichet ne connaît que Yasmine.", "Un <b>acteur</b> est dehors et touche la vitre lui-même. Le petit frère est externe, mais indirect.", "acteur"],
  ["Le panneau des services", "Sur la vitre, un panneau : « Acheter un billet. Échanger un billet. Demander le programme. » Le panneau ne dit pas : « tendre la main, ouvrir le tiroir, déchirer le papier ».", "Le panneau liste les <b>cas d'utilisation</b>. Les gestes sont des <b>étapes</b>.", "cas"],
  ["Le tampon", "Yasmine achète une place. L'employé prend un gros tampon : TAC. Aucun billet ne sort sans tampon. Jamais. Même pour le maire.", "Le tampon est l'<b>include</b>. Pas de TAC, pas de billet. C'est le billet qui réclame le tampon : la flèche part du billet.", "include"],
  ["Le porte-clés", "« Tu veux un porte-clés souvenir avec ? » Yasmine hésite. Avec ou sans, son billet est valable. Mais un porte-clés sans billet, le guichet n'en donne pas.", "Le porte-clés est l'<b>extend</b>. Il s'accroche au billet, comme sa flèche : du porte-clés vers le billet.", "extend"],
  ["Les deux fentes", "Pour payer, la vitre a deux fentes : une pour les pièces, une pour la carte. Yasmine en choisit une. Personne ne paie dans les deux.", "Les fentes sont la <b>généralisation</b> : deux façons de payer, un seul but.", "gencas"],
  ["Le téléphone rouge", "Elle glisse sa carte. L'employé décroche un téléphone rouge : « Allô, la banque ? C'est bon ? » La banque n'est pas venue au guichet. C'est le guichet qui l'a appelée.", "Celui qui frappe à la vitre est <b>principal</b>. Celui qu'on appelle au téléphone est <b>secondaire</b>.", "principal"],
  ["Le badge doré", "Arrive Karim, avec un badge doré. Il peut faire tout ce que fait le public. En plus, il entre dans les loges. Yasmine, elle, n'y entre pas.", "Le badge doré est l'<b>héritage</b>. Karim pointe vers le public : « je suis comme eux, avec quelque chose en plus ».", "heritage"]
];

/* ---- Fiche ---- */
C.fiche = {
  defs: [["Acteur", "Utilisateur externe, en relation directe avec le système. Humain, matériel ou autre système."], ["Acteur principal", "Déclenche le cas, obtient un résultat observable."], ["Acteur secondaire", "Sollicité par le cas, contribue à son achèvement."], ["Cas d'utilisation", "Service visible de l'extérieur, réalisé de bout en bout."], ["Frontière", "Limite du système étudié, avec son nom."], ["Include", "Sous-fonction obligatoire, systématique."], ["Extend", "Sous-fonction optionnelle. Le cas de base s'exécute seul."], ["Généralisation", "Cas général abstrait et façons de le réaliser. Entre acteurs : héritage des droits."]],
  notation: [["Association", "acteur, cas", "trait continu, sans flèche", "Participe à"], ["«secondary»", "cas, acteur", "trait continu avec stéréotype", "Est sollicité par"], ["«include»", "cas de base vers cas inclus", "pointillés, flèche ouverte", "Toujours"], ["«extend»", "extension vers cas de base", "pointillés, flèche ouverte", "Parfois"], ["Généralisation", "spécialisé vers général", "trait continu, triangle vide", "Une façon de, ou un rôle plus riche"]],
  traps: ["Compter comme acteur une personne qui ne touche pas le système.", "Mettre la base de données ou l'application elle-même en acteur.", "Lire include comme « ensuite ».", "Inverser la flèche d'extend.", "Mettre extend dès qu'on lit « peut ».", "Relier deux acteurs, ou deux cas, par un trait continu.", "Déduire un héritage d'une hiérarchie.", "Oublier le nom du système.", "Faire une ellipse avec un nom, un écran ou un bouton.", "Écrire l'authentification à la fois en précondition et à l'étape 1."],
  method: ["Lire tout l'énoncé une fois sans dessiner. Repérer le système étudié.", "Lister les candidats acteurs, puis appliquer les deux tests : externe ? direct ?", "Pour chaque acteur, demander : « Quels services complets obtient-il ? »", "Relire les mots de fréquence et choisir les relations : toujours, parfois, une façon de.", "Chercher les systèmes externes sollicités : «secondary».", "Chercher un acteur qui a tous les droits d'un autre : héritage.", "Relire l'énoncé phrase par phrase et cocher. Ce qui reste est une étape ou une donnée."],
  check: ["Chaque acteur est externe et direct", "Chaque cas est un verbe et un service complet", "La frontière porte le nom du système", "Chaque include répond à « toujours »", "Chaque extend part du bonus et arrive au cas de base", "Les façons de faire sont en généralisation", "Les systèmes sollicités portent «secondary»", "Aucun trait continu entre deux acteurs ou deux cas", "Aucune étape de scénario dans une ellipse", "Description : précondition, postcondition, nominal et alternatives sont cohérents"]
};
C.allQuiz = () => C.concepts.flatMap(c => c.q).concat(C.phrases, C.bugs);
