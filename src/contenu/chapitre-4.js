/* Chapitre 4 : conception dynamique. "p." renvoie au PDF Chapitre 4 de la prof. */
import { C } from "../coo.js";

const Q = (id, concept, cat, q, o, m, code) => ({ id, concept, cat, q, o, m, code }), ok = (t, w) => ({ t, w, ok: true }), no = (t, w) => ({ t, w });
Object.assign(C.CONCEPTS, {
  dso: "Séquence objet", objetvie: "Objet, ligne de vie, activation", synchrone: "Message synchrone", asynchrone: "Message asynchrone", retourobj: "Retour de valeur", creation: "Création et destruction", operation: "Message et méthode", navig: "Qui peut appeler qui", fragobj: "Fragments entre objets", couches: "Interface, contrôleur, métier", contrat: "Du système aux objets"
});
C.WHY = Object.assign(C.WHY || {}, {
  dso: ["En conception, la boîte noire est ouverte : plusieurs objets internes collaborent.", "Compte les objets internes. S'il n'y a qu'un « Système », tu es encore en analyse."],
  objetvie: ["Un objet se note obj:Classe, ou :Classe s'il est anonyme. Sa ligne de vie montre qu'il existe, sa zone d'activation qu'il travaille.", "Vérifie que chaque classe citée existe dans le diagramme de classes."],
  synchrone: ["Un message synchrone appelle une opération et bloque l'émetteur jusqu'à la fin. Flèche pleine.", "Demande : a-t-il besoin du résultat pour continuer ? Oui : synchrone."],
  asynchrone: ["Un message asynchrone n'attend pas la fin du traitement. Flèche ouverte.", "Cherche « notifier », « envoyer un signal », « sans attendre »."],
  retourobj: ["Le retour rend une valeur à l'appelant, en pointillés.", "Écris ce qui revient : total : float. Un retour vide peut être omis."],
  creation: ["«create» fait naître un objet : la flèche touche son rectangle. «destroy» le termine : une croix sur sa ligne de vie.", "Aucun message avant «create», aucun message après «destroy»."],
  operation: ["Un message reçu par un objet est une méthode de sa classe, avec des parenthèses.", "Regarde la pointe de la flèche : la méthode s'écrit dans la classe de cet objet."],
  navig: ["L'émetteur doit connaître le récepteur, et la méthode doit être visible depuis sa classe.", "Pour chaque flèche, trouve l'association, le paramètre ou la création qui rend l'objet connu."],
  fragobj: ["Les fragments gardent le même sens qu'au chapitre 2 : loop, opt, alt, ref.", "Un « pour chaque » devient un loop sur les éléments de la collection."],
  couches: ["L'acteur parle à l'interface. L'interface ou le contrôleur sollicite les objets métier.", "L'acteur n'envoie jamais de message directement à un objet de données."],
  contrat: ["Chaque message reçu par le système devient une opération à réaliser par des objets. Les postconditions disent ce qui doit changer.", "Liste les postconditions, puis trouve un message pour chacune."]
});
const S = (t, o) => C.seq(t, "dso", o);

const traiter = S(`c=c:Commande ; p=p:Panier ; n=n:ServiceNotif ; s=sim:SimulationRemise
c > p : calculerMontant()
p : verifierArticles()
p --> c : montant : float
c ->> n : notifierCommande()
c create s
c > s : calculerRemise(montant)
s --> c : remise : float
c destroy s`);
const traiterC = C.cls(`
Commande@1,0 | -id : String ; -montant : float | +traiterCommande(p : Panier, notif : ServiceNotif) : float
Panier@0,1 | -montant : float | +calculerMontant() : float ; +verifierArticles() : boolean
ServiceNotif@1,1 | | +notifierCommande() : void
SimulationRemise@2,1 | -tauxRemise : float | +calculerRemise(montant : float) : float
Commande -- Panier : utilise
Commande -- ServiceNotif : notifie
Commande -- SimulationRemise : utilise`, { gx: 40, gy: 90 });
const des = S(`J=Joueur* ; g=:JeuDeDés ; a=dé1:Dé ; b=dé2:Dé
J > g : jouer()
g > a : lancer()
g > a : lireValeur()
a --> g : v1
g > b : lancer()
g > b : lireValeur()
b --> g : v2
g : v = v1 + v2
g --> J : v`);
const biblioD = C.seq(`B=Bibliothécaire* ; S=:Système
B > S : indiquerEmprunteur(id)
B > S : emprunterLivre(ISBN)
B > S : editerBulletinDePret()`, "dss");
const biblio = S(`B=Bibliothécaire* ; b=:Bibliotheque ; k=:Catalogue ; m=livres:Map<String,Livre> ; p=p:Pret ; l=prets:List<Pret>
B > b : emprunterLivre(ISBN)
b > k : livre = chercherLivre(ISBN)
k > m : livre = get(ISBN)
b create p : (livre, adhCourant)
p : setDate(dateDuJour)
p : setDateRetour(dateDuJour+14)
b > l : add(p)`);
const ajout = S(`G=Gestionnaire* ; a=A:Adhérent ; e=E:Emprunt
G > a : saisirAdhérent()
a > e : contrôlerÉtat()
alt rendu
e --> a : autoriserEmprunt()
else non rendu
e --> a : refuserEmprunt()
end`);
const relance = S(`G=Gestionnaire* ; a=:Adhérent ; e=:Emprunt
G > a : relancer()
a > e : testerArelancer()
e --> a : retourSituationRelance
opt si relance
a > e : relancer()
end`);
C.ch4m = { traiter, traiterC, des, biblio, biblioD, ajout, relance };
const JT = `class Commande {
    private String id;
    private float montant;

    public float traiterCommande(Panier p, ServiceNotif notif) {
        float montantPanier = p.calculerMontant();       // 1, 2 et 3
        notif.notifierCommande();                        // 4
        SimulationRemise sim = new SimulationRemise();   // 5
        float remise = sim.calculerRemise(montantPanier); // 6 et 7
        this.montant = montantPanier - remise;
        sim = null;                                      // 8
        return this.montant;
    }
}`;
  const JD = `public int jouer() {
    de1.lancer();
    v1 = de1.lireValeur();
    de2.lancer();
    v2 = de2.lireValeur();
    v = v1 + v2;
    return v;
}`;

  const concepts = [
    { id: "dso", p: "p. 3 à 9",
      f: "Le diagramme de séquence <b>objet</b> appartient à la phase de <b>conception</b>. Il détaille la <b>collaboration interne</b> entre les objets, contrôleurs, interfaces ou services qui réalisent une opération ou un scénario. Il prépare directement l'implémentation : <b>qui fait quoi, et dans quel ordre</b>.",
      s: "Au chapitre 2, tu parlais à une boîte fermée. Maintenant, tu ouvres le couvercle et tu regardes les pièces travailler ensemble.",
      e: "« Ajouter un emprunt » : le gestionnaire saisit l'adhérent, l'objet Adhérent interroge l'objet Emprunt, qui autorise ou refuse.",
      w: "C'est le pont entre les diagrammes et le code. Un développeur peut écrire les méthodes en le lisant.",
      c: "Garder une ligne de vie « Système ». Elle disparaît : ce sont les objets qui la remplacent.",
      l: "Il réunit deux chapitres. L'<b>ordre</b> vient de la séquence système (chapitre 2). Les <b>objets</b> et leurs méthodes viennent du diagramme de classes (chapitre 3).",
      x: "On ne dessine pas une séquence objet pour chaque clic. On la réserve aux opérations où <b>plusieurs objets collaborent</b>. Lire un nom dans un seul objet n'apprend rien.",
      m: ajout, mc: "Exemple du cours, p. 9 : « Ajouter emprunt ». Deux objets internes, plus de boîte noire.",
      q: [Q("dso1", "dso", "diagramme", "« Montrez comment les objets Panier, Ligne et Produit collaborent pour calculer le total. »", [
        no("Séquence système", "Les trois objets sont à l'intérieur. La boîte noire les cacherait."), ok("Séquence objet", "Des objets internes, une opération précise, un ordre."), no("Diagramme de classes", "Il montre leurs liens, pas les appels successifs.")]),
        Q("dso2", "dso", "diagramme", "Quelle est la différence principale entre les deux séquences ?", [
        no("L'une a des fragments, l'autre non", "Les fragments existent dans les deux."), ok("L'une voit le système de l'extérieur, l'autre montre ses objets", "Analyse : boîte noire. Conception : collaboration interne."), no("L'une a un acteur, l'autre jamais", "L'acteur peut apparaître aussi en séquence objet, comme déclencheur.")])] },
    { id: "objetvie", p: "p. 10 et 11",
      f: "Un objet est une <b>instance</b> d'un acteur ou d'une classe. Il se note <b>obj:Classe</b>, souligné. S'il est anonyme : <b>:Classe</b>. La <b>ligne de vie</b> montre qu'il existe pendant une période. La <b>zone d'activation</b> montre qu'il exécute une opération.",
      s: "Fil en pointillés : « je suis là ». Rectangle sur le fil : « je travaille ».",
      e: "p:Panier existe pendant toute la commande. Il ne travaille que lorsqu'on lui demande le total.",
      w: "Le nom te dit à quelle classe appartient l'objet, donc quelles méthodes il possède.",
      c: "Écrire seulement « Panier ». C'est une classe. Une classe ne reçoit pas de message : un <b>objet</b> de cette classe en reçoit.",
      l: "La notation est la même que dans le <b>diagramme d'objets</b> (chapitre 3).",
      x: "Deux objets de la même classe sont possibles. Dans le jeu de dés du cours, dé1:Dé et dé2:Dé ont chacun leur ligne de vie. Un nom est alors obligatoire pour les distinguer.",
      m: S("g=:JeuDeDés ; a=dé1:Dé ; b=dé2:Dé\ng > a : lancer()\ng > b : lancer()"), mc: "Un objet anonyme, et deux objets de la même classe.",
      q: [Q("obv1", "objetvie", "notation", "Que signifie « :Catalogue » ?", [
        no("La classe Catalogue", "La classe s'écrit sans deux-points."), ok("Un objet anonyme de la classe Catalogue", "On n'a pas besoin de son nom, seulement de son type."), no("Une erreur, il manque le nom", "Le nom de l'instance est facultatif.")])] },
    { id: "synchrone", p: "p. 12, 13 et 15",
      f: "Un message <b>synchrone</b> est l'<b>invocation d'une opération</b>. Si A l'envoie à B, A reste <b>bloqué</b> tant que B n'a pas terminé. Flèche à pointe <b>pleine</b>. Syntaxe : <b>numéro : [résultat =] nomOpération([paramètres])</b>.",
      s: "Tu poses une question et tu attends la réponse avant de continuer.",
      e: "La commande demande au panier calculerTotal(). Elle attend le total, puis applique la remise.",
      w: "C'est le message le plus fréquent. En Java, c'est un simple appel de méthode.",
      c: "Écrire une phrase : « demander le total ». Entre objets, on écrit une opération : calculerTotal().",
      l: "En séquence système, le texte pouvait être libre. Ici, il devient une méthode.",
      x: "Un message vers <b>soi-même</b> est un appel de méthode locale : this.appliquerRemise(total). La flèche revient sur la même ligne de vie.",
      m: S("c=c:Commande ; p=p:Panier\nc > p : calculerTotal()\np --> c : total : float\nc : appliquerRemise(total)"), mc: "Exemple du cours, p. 15. La commande attend le total avant d'appliquer la remise.",
      code: "float total = p.calculerTotal();\nthis.appliquerRemise(total);",
      q: [Q("syn1", "synchrone", "enonce", "Pourquoi « c:Commande demande calculerTotal() à p:Panier » est-il synchrone ?", [
        no("Parce que le panier est petit", "La taille n'a aucun rapport."), ok("Parce que la commande a besoin du total pour continuer", "Elle est bloquée jusqu'au retour."), no("Parce qu'il y a un retour en pointillés", "Le retour est une conséquence. La raison est l'attente.")])] },
    { id: "asynchrone", p: "p. 17 et 18",
      f: "Un message <b>asynchrone</b> envoie un signal ou invoque une méthode <b>sans bloquer l'émetteur</b>. Flèche à pointe <b>ouverte</b>, trait plein.",
      s: "Tu envoies un message sur ton téléphone et tu continues ta journée.",
      e: "La commande demande au service de notification d'envoyer un e-mail. Elle n'attend pas qu'il soit parti.",
      w: "Il évite de faire attendre l'utilisateur pour une tâche secondaire.",
      c: "Le confondre avec un retour. Les deux ont une pointe ouverte. Mais le retour est en <b>pointillés</b>, l'asynchrone en <b>trait plein</b>.",
      l: "Dans un diagramme d'activités, cette idée ressemble à une <b>bifurcation</b> : deux travaux avancent sans s'attendre.",
      x: "<b>Convention des supports :</b> le chapitre 2 utilise des pointes ouvertes partout, le chapitre 4 réserve la pointe ouverte à l'asynchrone. La page 18 le rappelle : le dessin varie selon l'outil. En séquence objet, suis le chapitre 4. En Java, le code du cours montre un appel ordinaire avec un commentaire. Pour un vrai envoi sans attente, il faudrait un traitement en arrière-plan : c'est hors programme.",
      m: S("c=c:Commande ; n=n:ServiceNotif\nc ->> n : notifierCommande()\nc : terminer()"), mc: "La pointe ouverte dit : « je n'attends pas ».",
      q: [Q("asy1", "asynchrone", "notation", "« Le système lance l'envoi du SMS et affiche tout de suite la confirmation. » Quel message vers le service SMS ?", [
        no("Synchrone, pointe pleine", "La confirmation attendrait la fin de l'envoi."), ok("Asynchrone, trait plein et pointe ouverte", "« Tout de suite » : l'émetteur ne reste pas bloqué."), no("Pointillés, pointe ouverte", "C'est la notation du retour.")])] },
    { id: "retourobj", p: "p. 17",
      f: "Un message de <b>retour</b> renvoie une <b>valeur</b> à l'objet appelant. Flèche en pointillés. On peut aussi écrire le résultat dans l'appel : <b>livre = chercherLivre(ISBN)</b>.",
      s: "La réponse à la question posée juste avant.",
      e: "montant : float revient du panier vers la commande.",
      w: "Il montre d'où vient chaque donnée utilisée ensuite.",
      c: "Dessiner les deux formes à la fois : « total = calculerTotal() » <b>et</b> une flèche de retour « total ». Une seule suffit.",
      l: "Le type du retour doit correspondre au <b>type de la méthode</b> dans le diagramme de classes.",
      x: "Une méthode void ne renvoie rien. Son retour peut être omis. Le correcteur comprend que l'activation se termine.",
      q: [Q("reo1", "retourobj", "incoherence", "Dans la classe Panier : +calculerTotal() : float. Quel retour est cohérent ?", [
        no("client : Client", "Le type ne correspond pas à la méthode."), ok("total : float", "Le retour respecte la signature de la classe."), no("calculerTotal()", "C'est le nom de l'appel, pas la valeur renvoyée.")])] },
    { id: "creation", p: "p. 17 à 19",
      f: "«<b>create</b>» crée une instance : la flèche touche le <b>rectangle</b> de l'objet, placé plus bas que les autres. «<b>destroy</b>» le détruit : une <b>croix</b> termine sa ligne de vie.",
      s: "Une naissance et une fin, visibles sur le dessin.",
      e: "La commande crée une simulation de remise, l'utilise, puis la détruit.",
      w: "Tu montres que l'objet n'existait pas avant. C'est souvent la postcondition principale : « une réservation a été créée ».",
      c: "Placer le nouvel objet en haut, avec les autres. Il semblerait exister depuis le début.",
      l: "Le créateur est souvent le <b>composite</b> du diagramme de classes : la commande crée ses lignes.",
      x: "En Java, create correspond à <b>new</b>. La destruction explicite n'existe pas : le cours écrit sim = null. L'objet n'est plus utilisé, et Java libère la mémoire plus tard. Un objet métier enregistré, comme une réservation, n'est donc pas « détruit » à la fin de l'opération.",
      m: S("c=c:Commande ; s=sim:SimulationRemise\nc create s\nc > s : calculerRemise(montant)\ns --> c : remise : float\nc destroy s"), mc: "Extrait de l'exemple du cours, p. 19. Le rectangle apparaît au moment de la création.",
      code: "SimulationRemise sim = new SimulationRemise();\nfloat remise = sim.calculerRemise(montantPanier);\nsim = null;",
      q: [Q("cre1", "creation", "notation", "Un objet r:Reservation est créé au milieu du scénario. Où placer son rectangle ?", [
        no("En haut, aligné avec les autres", "Il existerait dès le début."), ok("À la hauteur de la flèche «create»", "Sa vie commence à cet instant."), no("En bas, après la dernière flèche", "Il ne pourrait recevoir aucun message.")])] },
    { id: "operation", p: "p. 14 et 21",
      f: "L'opération invoquée doit être <b>définie dans la classe de l'objet récepteur</b>. Si e:Emprunt reçoit contrôlerÉtat(), alors la méthode contrôlerÉtat() doit exister dans la classe Emprunt.",
      s: "On ne demande à quelqu'un que ce qu'il sait faire.",
      e: "de1.lancer() fonctionne parce que la classe Dé possède lancer().",
      w: "C'est la règle de cohérence la plus importante du chapitre. Elle relie deux diagrammes et se vérifie en une minute.",
      c: "Placer la méthode dans la classe de l'<b>émetteur</b>. C'est Commande qui appelle, mais calculerTotal() est dans <b>Panier</b>.",
      l: "Ta séquence objet <b>complète</b> donc ton diagramme de classes : chaque flèche reçue ajoute une méthode.",
      x: "À qui donner la méthode ? À celui qui possède les données nécessaires. Le panier connaît ses lignes : il calcule le total. La ligne connaît la quantité et le produit : elle calcule son sous-total. <b>Complément :</b> ce principe s'appelle souvent « expert en information ». Il n'est pas nommé dans le cours.",
      m: C.cls("JeuDeDés@0,0 | -v : int ; -v1 : int ; -v2 : int | +jouer() : int\nDé@1,0 | -valeur : int | +lancer() : void ; +lireValeur() : int\nJeuDeDés * -- 1..* Dé", { gx: 150 }), mc: "Classes du jeu de dés (p. 21). lancer() est dans Dé, car c'est le dé qui reçoit le message.",
      q: [Q("ope1", "operation", "incoherence", "ctrl:Controleur envoie verifierSolde(montant) à cpt:Compte. Où s'écrit la méthode ?", [
        no("Dans Controleur", "Il envoie. Il n'exécute pas."), ok("Dans Compte", "La méthode appartient à la classe de l'objet touché par la pointe."), no("Dans les deux", "Un seul objet exécute l'opération.")]),
        Q("ope2", "operation", "enonce", "Qui devrait calculer le sous-total d'une ligne (quantité × prix) ?", [
        ok("L'objet Ligne", "Il connaît la quantité et il est relié au produit."), no("L'objet Client", "Il ne connaît ni la quantité ni le prix."), no("L'interface", "Elle affiche. Elle ne porte pas les règles métier.")])] },
    { id: "navig", p: "p. 14",
      f: "La méthode doit être <b>visible</b> dans la classe de l'émetteur. L'émetteur doit aussi <b>connaître</b> l'objet auquel il parle.",
      s: "Pour appeler quelqu'un, il te faut son numéro.",
      e: "La commande peut appeler le panier parce qu'elle le reçoit en paramètre : traiterCommande(p : Panier…).",
      w: "Une flèche entre deux objets sans lien révèle une association oubliée au chapitre 3.",
      c: "Faire parler l'interface directement à un objet éloigné, comme la ligne d'une facture, sans passer par la facture.",
      l: "Trois façons de connaître un objet : une <b>association</b>, un <b>paramètre</b> reçu, ou l'avoir <b>créé</b> soi-même.",
      x: "Une méthode privée (-) peut être appelée seulement par l'objet lui-même, donc par un message réflexif. Une méthode publique (+) peut être appelée par tous. Cette liste des « trois façons » est un complément : le cours donne seulement la règle de visibilité.",
      q: [Q("nav1", "navig", "incoherence", "Classes : Commande — Client, sans lien entre Livreur et Client. Ta séquence montre l:Livreur → c:Client : getAdresse(). Que faire ?", [
        no("Rien, les objets se connaissent tous", "Un objet connaît seulement ceux auxquels il est relié, qu'il reçoit ou qu'il crée."), ok("Passer par la commande, ou ajouter l'association manquante", "Les deux diagrammes doivent raconter la même chose."), no("Mettre le message en pointillés", "Le style ne crée pas de lien.")])] },
    { id: "fragobj", p: "p. 9, 22 et 23",
      f: "Les fragments combinés du chapitre 2 s'utilisent aussi entre objets : <b>loop</b>, <b>opt</b>, <b>alt</b>, <b>ref</b>. Même dessin, même sens.",
      s: "Les mêmes cadres, avec des objets dedans.",
      e: "Dans le cours : le gestionnaire relance un adhérent. opt [si relance] : l'emprunt n'est relancé que s'il est en retard.",
      w: "loop sur une collection est presque toujours utile : « pour chaque ligne du panier ».",
      c: "Mettre le nom du fragment à la place de la garde. « opt Relancer » donne un titre. La condition [si relance] reste nécessaire.",
      l: "Un loop vient souvent d'une multiplicité <b>1..*</b> : s'il y a plusieurs lignes, il faut les parcourir.",
      x: "En code, alt devient if / else, opt devient if, loop devient for ou while.",
      m: relance, mc: "Exemple du cours, p. 22.",
      q: [Q("frb1", "fragobj", "relation", "« Le panier additionne le sous-total de chaque ligne. » Quel fragment ?", [
        no("alt [ligne]", "On ne choisit pas une ligne parmi d'autres."), ok("loop [pour chaque ligne]", "La même demande est répétée à chaque objet Ligne."), no("ref Ligne", "ref renvoie à un autre diagramme.")])] },
    { id: "couches", p: "p. 6 et 23",
      f: "Les participants d'une séquence objet peuvent être des <b>objets métier</b>, des <b>contrôleurs</b>, des <b>interfaces</b> («boundary», IHM) ou des objets d'accès aux données (<b>DAO</b>).",
      s: "L'accueil, le chef d'équipe, les ouvriers, le magasinier. Chacun son travail.",
      e: "Dans le cours (p. 23) : le gestionnaire parle à l'IHM, qui crée le propriétaire. L'objet contrôle la saisie.",
      w: "Séparer les rôles rend le code plus facile à modifier. Changer l'écran ne touche pas aux règles métier.",
      c: "Ajouter un contrôleur et un DAO partout parce que « c'est mieux ». L'énoncé ou la prof doit le demander, ou le scénario doit le justifier.",
      l: "Ces objets ne viennent pas toujours du diagramme de classes d'analyse. Ils sont <b>ajoutés en conception</b>.",
      x: "Si l'énoncé ne dit rien, deux solutions sont acceptables. Soit l'acteur parle directement au premier objet, comme dans l'exemple de la bibliothèque (p. 28). Soit une IHM ou un contrôleur reçoit la demande. Reste cohérent jusqu'à la fin.",
      m: S("G=Gestionnaire* ; i=:IHM ; p=:Propriétaire\nG > i : créationPropriétaire()\ni create p : créationPropriétaire()\np : contrôleSaisie()\nopt erreur de saisie\np --> i : affichage erreur\ni --> G : affichage erreur\nend"), mc: "D'après le cours (p. 23), simplifié. Dans la diapo, l'IHM porte le stéréotype «boundary».",
      q: [Q("cou41", "couches", "diagramme", "Dans une séquence objet, l'acteur envoie un message directement à livre:Livre pour modifier son stock. Quel est le défaut ?", [
        no("Aucun acteur n'est permis", "L'acteur peut déclencher le scénario."), ok("Il saute l'objet qui reçoit normalement sa demande", "L'acteur s'adresse à l'interface, au contrôleur ou à l'objet principal. Pas à un objet interne de détail."), no("Le message doit être asynchrone", "Le type du message n'est pas le problème.")])] },
    { id: "contrat", p: "p. 25 à 28",
      f: "Chaque message que l'acteur envoie au système dans la séquence système est une <b>opération système</b>. En conception, on choisit les objets qui la réalisent. Les <b>préconditions</b> disent ce qui est vrai avant. Les <b>postconditions</b> disent ce qui a changé : objet créé, attribut modifié, lien ajouté.",
      s: "Analyse : « on m'a demandé d'emprunter un livre ». Conception : « qui, à l'intérieur, s'en occupe ? »",
      e: "emprunterLivre(ISBN) : un prêt est créé, ses deux dates sont fixées, il est lié au livre, à l'adhérent et à la bibliothèque.",
      w: "Cette méthode évite l'inspiration. Chaque postcondition doit être produite par au moins un message.",
      c: "Changer le nom de l'opération entre les deux diagrammes. emprunterLivre(ISBN) reste emprunterLivre(ISBN).",
      l: "C'est le fil qui relie tout : DCU, puis scénario, puis séquence système, puis séquence objet, avec l'aide du diagramme de classes.",
      x: "Compte les postconditions de l'exemple du cours, et cherche leur message. « Un prêt p a été créé » : create. « L'attribut date a été positionné » : setDate(). « p a été lié à la bibliothèque » : add(p). Il ne reste rien : la séquence est complète.",
      m: biblio, mc: "Exemple du cours, p. 28. La flèche de départ est la même qu'en analyse. Le reste est nouveau.",
      q: [Q("con1", "contrat", "incoherence", "Postcondition : « la réservation est liée au client ». Que doit montrer ta séquence objet ?", [
        no("Rien, c'est une évidence", "Une postcondition sans message n'est réalisée par personne."), ok("Un message qui crée ce lien, par exemple create(client, chambre)", "Le lien vient du paramètre passé à la création, ou d'un ajout dans une liste."), no("Un retour vers l'acteur", "Afficher une confirmation ne crée pas de lien entre deux objets.")])] }
  ];

  const tad = [
    { id: "ep41", t: "Épisode 11. Ouvrir la boîte", txt: "En séquence système, le client envoyait acheter(categorie, nb) à Tadhkra. Dans la boîte, un contrôleur d'achat reçoit la demande. Il demande à la catégorie s'il reste assez de places. La catégorie connaît son nombre de places.",
      ask: "Quels objets remplacent « Tadhkra » ? Quel message reçoit la catégorie, et dans quelle classe s'écrit la méthode ?",
      good: "<b>Deux objets :</b> :ControleurAchat et k:Categorie. La catégorie reçoit placesLibres(nb). La méthode est donc <b>dans la classe Categorie</b>, qui possède la donnée nbPlaces. L'appel est synchrone : le contrôleur a besoin de la réponse.",
      m: S("C=Client* ; o=:ControleurAchat ; k=k:Categorie\nC > o : acheter(k, nb)\no > k : placesLibres(nb)\nk --> o : ok : boolean"),
      st: "C,o,k : Tadhkra a disparu. À sa place, les objets qui travaillent.\nm1 : Le même message qu'en analyse, mais il a maintenant un destinataire précis.\nm2 : La catégorie connaît ses places : c'est à elle qu'on demande.\nm3 : Elle répond par un booléen." },
    { id: "ep42", t: "Épisode 12. Naissance d'un achat", txt: "S'il reste des places, le contrôleur crée un achat pour le client. L'achat crée un billet pour chaque place demandée, puis calcule son total. S'il n'y a plus de place, le client reçoit un message « Complet ».",
      ask: "Quels fragments ? Qui crée les billets, et pourquoi ?",
      good: "<b>alt</b> [places suffisantes] / [complet]. <b>loop</b> [nb fois] autour de la création des billets. C'est l'<b>achat</b> qui crée les billets : au chapitre 3, Achat est le composite de Billet. calculerTotal() est un message réflexif, car l'achat possède tous ses billets.",
      m: S("C=Client* ; o=:ControleurAchat ; k=k:Categorie ; a=a:Achat ; b=b:Billet\nC > o : acheter(k, nb)\no > k : placesLibres(nb)\nk --> o : ok : boolean\nalt places suffisantes\no create a : (client)\no > a : ajouterBillets(k, nb)\nloop nb fois\na create b : (k)\nend\na : calculerTotal()\na --> o : total : double\no --> C : Afficher le total\nelse complet\no --> C : Afficher « Complet »\nend"),
      st: "C,o,k,m1,m2,m3 : Le début, déjà vu.\nm4,a,m5 : S'il y a des places, l'achat naît. Son rectangle est à la hauteur de sa création.\nm6 : Le contrôleur confie le détail à l'achat.\nm7,b,m8 : Une création par place. La composition Achat ◆ Billet explique qui crée.\nm9,m10,m11 : L'achat calcule son total avec ses propres billets, puis le résultat remonte.\nm12 : L'autre branche : aucun achat n'est créé." },
    { id: "ep43", t: "Épisode 13. Prévenir sans attendre", txt: "Quand l'achat est payé, il passe à l'état payé. Le contrôleur demande au service SMS d'envoyer les billets, sans attendre la fin de l'envoi, puis affiche la confirmation.",
      ask: "Quel type de message vers le service SMS ? Quelles méthodes dois-tu ajouter dans le diagramme de classes ?",
      good: "<b>Asynchrone</b>, pointe ouverte : « sans attendre ». <b>Méthodes à ajouter :</b> +marquerPaye() dans Achat, +envoyer(achat) dans ServiceSMS. Tu les places dans la classe de l'objet qui <b>reçoit</b> le message.",
      m: S("C=Client* ; o=:ControleurAchat ; a=a:Achat ; s=:ServiceSMS\nC > o : confirmerPaiement(numero)\no > a : marquerPaye()\no ->> s : envoyer(a)\no --> C : Afficher la confirmation"),
      st: "C,o,a,s,m1 : La confirmation arrive au contrôleur.\nm2 : L'achat change son propre état : la méthode est dans Achat.\nm3 : « Sans attendre » : asynchrone.\nm4 : La confirmation part tout de suite." }
  ];

  const story = { t: "Derrière le rideau", intro: "Au chapitre 2, tu parlais à une vitre. Ce soir, on te laisse entrer. Yasmine demande deux billets. Tu regardes ce qui se passe de l'autre côté.",
    s: [
      ["La vitre devient transparente", "La vitre portait un seul nom : TADHKRA. Elle devient transparente. Derrière, il n'y a pas une personne, mais quatre, chacune avec un badge : son prénom, deux points, son métier.", "Le badge est la notation <b>obj:Classe</b>. La boîte noire est ouverte : <b>séquence objet</b>.", "dso"],
      ["La règle affichée au mur", "Une seule règle, en grandes lettres : « Ne demande à quelqu'un que ce que son métier sait faire. » On ne demande pas au comptable de réparer un projecteur.", "Le message est une <b>méthode de la classe qui reçoit</b>.", "operation"],
      ["La main levée", "Le contrôleur demande au gardien du plan : « Il reste deux places ? » Il garde la main levée, figé, jusqu'à la réponse.", "Il est bloqué : message <b>synchrone</b>, pointe pleine.", "synchrone"],
      ["L'avion en papier", "Puis il lance un avion en papier vers le bureau des SMS. Il ne regarde même pas où il atterrit. Il continue.", "Message <b>asynchrone</b>, pointe ouverte.", "asynchrone"],
      ["La porte qui s'ouvre au milieu", "Une porte s'ouvre au milieu de la pièce. Un nouvel employé entre, badge tout neuf : « a : Achat ». Il n'était pas là il y a une minute.", "Il entre à la hauteur de la flèche : <b>«create»</b>.", "creation"],
      ["La croix au sol", "Un intérimaire finit son calcul. Il pose son badge sur une croix rouge peinte au sol, et sort. Plus personne ne lui parle.", "La croix est <b>«destroy»</b>.", "creation"],
      ["Le carnet d'adresses", "Chacun a un petit carnet. Si un nom n'y est pas, impossible de l'appeler. Il faut passer par quelqu'un qui le connaît.", "Le carnet, ce sont les <b>associations</b> du chapitre 3.", "navig"],
      ["La liste de fin de journée", "Avant de partir, le chef lit une liste : « Un achat créé ? Oui. Deux billets liés ? Oui. Total calculé ? Oui. » Il ne part que si tout est coché.", "La liste, ce sont les <b>postconditions</b>.", "contrat"]
    ], end: "Yasmine n'a rien vu de tout cela. Pour elle, la vitre a répondu : c'est l'analyse. Toi, tu as vu qui a fait quoi : c'est la conception." };

  const fiche = {
    intro: "Une seule question : quel objet demande quelle opération à quel autre objet, et dans quel ordre ?",
    defs: [["Séquence objet", "Collaboration interne des objets pour réaliser une opération. Phase de conception."], ["Objet", "obj:Classe, ou :Classe. Souligné."], ["Zone d'activation", "L'objet exécute une opération."], ["Synchrone", "Appel de méthode, l'émetteur attend."], ["Asynchrone", "Signal, l'émetteur continue."], ["Retour", "Valeur rendue à l'appelant."], ["Création", "«create», l'objet naît à cette hauteur."], ["Destruction", "«destroy», croix sur la ligne de vie."], ["Opération système", "Message de l'acteur au système, réalisé par des objets."]],
    head: ["Message", "Trait", "Pointe", "En Java"],
    notation: [["Synchrone", "plein", "pleine", "p.calculerTotal();"], ["Asynchrone", "plein", "ouverte", "notif.notifierCommande();"], ["Retour", "pointillés", "ouverte", "return total;"], ["Réflexif", "plein, revient sur soi", "pleine", "this.appliquerRemise(total);"], ["«create»", "plein, vers le rectangle", "pleine", "new SimulationRemise();"], ["«destroy»", "plein, vers une croix", "pleine", "sim = null;"]],
    diff: [["Séquence système (ch. 2)", "Séquence objet (ch. 4)"], ["Analyse : quoi, quand", "Conception : qui, comment"], ["Un seul « Système »", "Plusieurs objets internes"], ["Texte libre ou opération", "Méthode avec parenthèses"], ["Vient de la description textuelle", "Vient de la séquence système et des classes"], ["Compris par le client", "Utilisé par le développeur"]],
    traps: ["Garder une ligne de vie Système.", "Écrire une classe au lieu d'un objet.", "Mettre la méthode dans la classe de l'émetteur.", "Confondre retour (pointillés) et asynchrone (trait plein).", "Placer un objet créé tout en haut.", "Envoyer un message après «destroy».", "Appeler un objet que l'émetteur ne connaît pas.", "Changer le nom d'une opération entre deux diagrammes.", "Oublier une postcondition.", "Ajouter contrôleur et DAO sans raison."],
    method: ["Prendre un message de l'acteur dans la séquence système : c'est l'opération à réaliser.", "Écrire ses préconditions et ses postconditions.", "Choisir dans le diagramme de classes les objets qui possèdent les données utiles.", "Placer l'acteur, l'objet qui reçoit la demande, puis les autres.", "Pour chaque postcondition, ajouter le message qui la réalise.", "Choisir synchrone ou asynchrone, puis les fragments.", "Vérifier : chaque message reçu est une méthode de la classe, chaque émetteur connaît le récepteur."],
    when: "Quand on demande comment les objets collaborent, comment une opération est réalisée, ou de traduire un scénario en appels de méthodes. Si l'on parle d'échanges entre un acteur et le système, c'est la séquence système.",
    check: ["Aucune boîte « Système »", "Chaque objet est noté obj:Classe", "Chaque message porte des parenthèses", "Chaque méthode existe dans la classe qui reçoit", "Pointe pleine si l'émetteur attend", "Retours en pointillés, avec une valeur", "Objets créés placés à la hauteur de «create»", "Aucun message après «destroy»", "Chaque postcondition a son message", "Même nom d'opération qu'en analyse"]
  };
  const code = t => `<pre class="code"><code>${C.esc(t)}</code></pre>`;

C.addChapter({
  n: 4, col: "l", title: "Conception dynamique", ask: "Quel objet fait quoi ?", lead: "Ouvre la boîte noire. Fais travailler tes classes.",
  big: [["l s7", "De quoi ça parle ?", "<p>De la <b>collaboration entre les objets</b>. Tu reprends une demande de l'acteur, vue au chapitre 2, et tu montres quels objets du chapitre 3 la réalisent, avec quels appels de méthodes. Le résultat est un <b>diagramme de séquence objet</b>.</p>"],
    ["w s5", "Quel problème ça règle ?", "<p>Tu as des classes, mais elles ne font rien. Tu as un scénario, mais personne ne le réalise. Ici, chaque travail trouve son responsable.</p>"],
    ["w s12", "Sa place dans la méthode", `<p>C'est la dernière étape avant le code. Elle utilise tout le reste.</p><div class="tw"><table><tr><th>Ce que tu apportes</th><th>D'où ça vient</th><th>Ce que ça devient</th></tr><tr><td>L'acteur et sa demande</td><td>Séquence système (ch. 2)</td><td>Le premier message</td></tr><tr><td>Les classes et leurs données</td><td>Diagramme de classes (ch. 3)</td><td>Les objets participants</td></tr><tr><td>Les postconditions</td><td>Description textuelle (ch. 1)</td><td>Les messages à ne pas oublier</td></tr><tr><td>Les messages reçus</td><td>Ta séquence objet</td><td>Les méthodes du diagramme de classes, puis le code</td></tr></table></div>`],
    ["s s6", "Après ce chapitre, tu sauras", `<ul class="list"><li>passer d'une séquence système à une séquence objet ;</li><li>choisir entre message synchrone et asynchrone ;</li><li>montrer la naissance et la fin d'un objet ;</li><li>donner chaque méthode à la bonne classe ;</li><li>lire une séquence objet et écrire le code Java correspondant.</li></ul>`],
    ["w s6", "Analyse ou conception ?", "<p><b>Analyse :</b> ce que le système doit faire, vu de dehors. <b>Conception :</b> comment ses objets le font, vu de dedans. Le premier message est le même. Tout le reste change.</p>"]],
  concepts, tad, story, fiche,
  tadEnd: "En treize épisodes, une phrase, « acheter un billet », est devenue une ellipse, puis une conversation, puis des classes, puis des appels de méthodes. C'est exactement le chemin d'une étude de cas complète.",
  vis: [
    { t: "traiterCommande(), appel par appel", p: "L'exemple du cours, p. 19 et 20. Tous les types de messages sont là. Avant chaque clic, dis si l'émetteur attend.", m: traiter, st: `c,p,n : Trois objets existent dès le début. Le quatrième n'est pas encore né.
m1 : <b>Synchrone.</b> La commande a besoin du montant, elle attend.
m2 : <b>Réflexif.</b> Le panier vérifie ses propres articles.
m3 : <b>Retour</b>, en pointillés, avec son type.
m4 : <b>Asynchrone.</b> La notification part, la commande continue.
s,m5 : <b>Création.</b> L'objet sim apparaît à cette hauteur.
m6,m7 : La commande l'utilise et récupère la remise.
m8 : <b>Destruction.</b> Une croix termine sa vie.` },
    { t: "Emprunter un livre : de la demande aux objets", p: "L'étude de cas du cours, p. 25 à 28. En analyse, il n'y avait qu'une flèche : emprunterLivre(ISBN).", m: biblio, st: `B,b,m1 : Le même message qu'en séquence système. Mais il arrive à un vrai objet : la bibliothèque.
k,m2 : La bibliothèque ne connaît pas les livres. Elle demande au catalogue.
m,m3 : Le catalogue cherche dans sa collection. Le résultat est écrit dans l'appel : livre = get(ISBN).
p,m4 : Postcondition 1 : un prêt est <b>créé</b>, déjà lié au livre et à l'adhérent.
m5,m6 : Postconditions 2 et 3 : la date du jour, puis la date de retour, quatorze jours plus tard.
l,m7 : Dernière postcondition : le prêt est lié à la bibliothèque, par sa liste.` }],
  html: `<section class="sec"><h2>Du diagramme au code</h2><p class="read">Chaque flèche devient une ligne. Lis le diagramme du dessus, puis retrouve les numéros dans le code du cours (p. 20).</p><div class="g" style="margin-top:14px"><div class="c w s6">${code(JT)}</div><div class="c w s6"><h3>Les classes nécessaires</h3><div class="cv" data-m="ch4m.traiterC"></div><p>Chaque méthode est dans la classe qui <b>reçoit</b> le message.</p></div></div></section>
<section class="sec"><h2>Le jeu de dés</h2><p class="read">Deuxième exemple du cours, p. 21. Cache le code, écris-le toi-même à partir du diagramme, puis compare.</p><div class="g" style="margin-top:14px"><div class="c w s7"><div class="cv" data-m="ch4m.des"></div></div><details class="c w s5"><summary><b>Voir le code</b></summary>${code(JD)}</details></div></section>
<section class="sec"><h2>La même demande, deux regards</h2><div class="g"><div class="c w s6"><h3>Analyse : le système est fermé</h3><div class="cv" data-m="ch4m.biblioD"></div><p>Trois opérations système (p. 26).</p></div><div class="c w s6"><h3>Conception : le système est ouvert</h3><p>Pour <b>une seule</b> de ces opérations, emprunterLivre(ISBN), six participants collaborent. C'est le grand diagramme plus haut.</p><p>En examen, on te demande rarement toutes les opérations. Choisis celle de la question.</p></div></div></section>
<section class="sec"><h2>Quatre flèches à ne pas confondre</h2><div class="tw c w"><table><tr><th></th><th>Trait</th><th>Pointe</th><th>L'émetteur attend ?</th><th>Test</th></tr><tr><td><b>Synchrone</b></td><td>plein</td><td>pleine</td><td>oui</td><td>Il a besoin de la réponse</td></tr><tr><td><b>Asynchrone</b></td><td>plein</td><td>ouverte</td><td>non</td><td>Il continue tout de suite</td></tr><tr><td><b>Retour</b></td><td>pointillés</td><td>ouverte</td><td>sans objet</td><td>C'est une réponse</td></tr><tr><td><b>Création</b></td><td>plein, «create»</td><td>pleine</td><td>oui</td><td>L'objet n'existait pas</td></tr></table></div></section>`,
  cases: ["panier", "chambre", "validation", "biblio"]
});
