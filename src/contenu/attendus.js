/* Idées attendues dans les réponses rédigées. Clé : cas:question.
   Les expressions portent sur un texte en minuscules, sans accents, sans guillemets ni apostrophes.
   Pour accepter une nouvelle formulation, ajoute-la dans l'expression, séparée par |. */
import { C } from "../coo.js";

const V = "(vers|jusqu a|pointe|->|→|inclut|etend)"; // sens d'une flèche
const fl = (a, b) => new RegExp(`(${a})[^.]{0,70}${V}[^.]{0,60}(${b})`);

C.attendus = {
  /* ---- Réponses rédigées ---- */
  "club:q3": {
    i: { idees: [["la phrase de l'énoncé : toute inscription exige l'authentification", /exige|toute inscription|soit authentifie|doit etre authentifie/], ["le caractère obligatoire", /obligat|toujours|systematique|imperati|indispensable|necessaire|a chaque fois|ne peut pas|impossible|sans s authentifier/], ["le nom de la relation : include", /inclu/]] },
    e: { idees: [["la phrase de l'énoncé : s'il le souhaite", /souhait|s il veut/], ["le caractère optionnel", /option|facultati|parfois|pas obligat|pas toujours|execute seul|sans l ajout|sans ajouter/], ["le nom de la relation : extend", /exten/]] },
    s: { idees: [["include part de S'inscrire et va vers S'authentifier", fl("inscri", "authentifi")], ["extend part d'Ajouter à l'agenda et va vers S'inscrire", fl("ajout|agenda", "inscri|cas de base")]] }
  },
  "colloque:q3": {
    c: { idees: [["le comité n'est pas en relation directe avec le système", /(pas|jamais|aucune?)[^.]{0,40}(direct|interag|utilise|touche|relation|contact)|(touche|interagit|utilise|communique|agit)[^.]{0,12} pas |indirect|en dehors|reuni/], ["c'est la secrétaire qui saisit les décisions", /secretaire/]], faux: [["Tu gardes le comité comme acteur.", /comite (scientifique )?est (bien |un |donc un )+acteur/, "Il se réunit hors du système. La secrétaire saisit ses décisions."]] },
    h: { idees: [["entre acteurs, seul l'héritage est possible", /herit|generalis|speciali/], ["l'auteur a tous les droits du participant", /tout(es|s)?( ce que| les)?[^.]{0,40}(possib|droit|cas|fait|participant)|en plus|est un participant/], ["la flèche va d'Auteur vers Participant", fl("auteur", "participant|general")]], faux: [["Ta flèche va de Participant vers Auteur.", /(de|du|part de|part du) participant (vers|et va vers|jusqu a) l? ?auteur/, "La flèche va du plus spécialisé vers le plus général."]] }
  },
  "td1-1:q1": {
    a: { idees: [["Patient", /patient/], ["Secrétaire", /secretaire/], ["Médecin généraliste", /generaliste/], ["Médecin spécialiste", /specialiste/]] },
    c: { idees: [["Patient : consulter le planning", /patient[^]*?(consult|voir)[^.]{0,40}(planning|disponib)/], ["Patient : réserver un rendez-vous", /reserv|prendre (un )?(rendez|rdv)/], ["Patient : annuler un rendez-vous", /annul/], ["Secrétaire : enregistrer l'arrivée", /arrivee/], ["Secrétaire : éditer la facture", /factur/], ["Médecin : saisir le compte-rendu", /compte[ -]?rendu/], ["Médecin : émettre une ordonnance", /ordonnance/], ["Spécialiste : prescrire des examens", /examen/]] }
  },
  "virement:q3": {
    a: { idees: [["deux cas exclusifs", /deux (cas|suites|chemins|possib|situations|scenarios|alternatives)|soit[^.]*soit|l un ou l autre|une seule|exclusi|sinon/], ["la preuve : solde suffisant, solde insuffisant", /suffisant[^]*insuffisant|insuffisant[^]*suffisant/]], faux: [["Tu utilises opt pour le solde.", /opt pour le solde|solde[^.]{0,20}(c est|donc) (un )?opt/, "L'énoncé décrit deux suites différentes. Il faut deux opérandes, donc alt."]] },
    o: { idees: [["la preuve : s'il le souhaite", /souhait|s il veut/], ["un seul cas, facultatif", /facultati|option|un seul cas|une seule condition|rien (a faire|ne se passe)|pas de sinon|pas obligat/]] }
  },
  "livraison:q2": {
    u: { idees: [["une barre d'union", /union|synchronis|barre/], ["les deux branches doivent être terminées", /(deux|toutes|les) (les )?(branches|conditions|actions|flux|activites)?[^.]{0,40}(termin|fini|pret|attend|ensemble)|attend/], ["la phrase de l'énoncé : plats prêts et livreur sur place", /pret[^]*(place|arrive|la)|place[^]*pret/]], faux: [["Tu choisis le losange de fusion.", /(il faut|j utilise|on utilise|on met|c est) (un |une |le |la )?(losange|fusion)/, "La fusion n'attend personne. Ici, les deux branches sont obligatoires."]] },
    f: { idees: [["la fusion laisse passer dès la première branche", /des (qu une|que l une|la premiere)|premiere branche|une seule branche|sans attendre|n attend pas/], ["une conséquence concrète", /sans (les |le |ses )?(plat|livreur|repas|commande)|deux fois|avant que|trop tot|pas encore/]] }
  },
  "notes:q3": {
    e: { idees: [["deux notes différentes du même étudiant", /\d[^]*\d|plusieurs notes|une note (par|pour chaque) matiere|deux notes/], ["une seule valeur possible avec l'attribut", /une seule|qu une|ecras|perd|on ne sait pas|quelle matiere|laquelle|remplac/]] },
    c: { idees: [["la note dépend de l'étudiant et de la matière", /(couple|depend|lien|entre|association)[^]*(matiere|etudiant)/], ["une classe d'association", /classe (d )?association|classe[ -]association|classe intermediaire|classe note/]] }
  },
  "crm:q2": {
    h: { idees: [["une donnée propre à chaque sorte : durée, lieu", /duree[^]*lieu|lieu[^]*duree|(attribut|donnee|information)s?[^.]{0,30}(propre|specifique|differen|particuli)/], ["une sorte d'activité ne change pas", /ne (devient|change|peut pas)|est (un|une) (sorte|type|activite)|sorte d|commun/]] },
    e: { idees: [["une simple valeur dans une liste fixe", /valeur|liste|fixe|limite/], ["le statut change avec le temps", /chang|evolue|passe de|au cours du temps|devient/], ["aucune donnée propre à chaque statut", /memes (donnees|attributs)|pas d attribut|aucun attribut|aucune donnee|pas de donnee|sans attribut|rien de plus|suffit/]] }
  },
  "panier:q3": {
    o: { idees: [["le test du stock sur le produit", /stocksuffisant|stock suffisant|verifi\w* (le )?stock/], ["l'ajout de la ligne", /add|ajout\w* [^.]{0,20}ligne|lignes/], ["le calcul du total", /calculertotal|calcul\w* (le )?total/]] },
    s: { idees: [["la condition", /\bif\b|\bsi\b/], ["la création de la ligne", /new |cre(e|er|ation)|nouvelle ligne/], ["l'autre cas", /else|sinon|insuffisant/]] }
  },
  "chambre:q3": {
    i: { idees: [["le même acteur", /acteur|client/], ["la même opération de départ", /operation|premier message|reserver|demande/], ["les mêmes cas possibles", /deux cas|memes cas|alt|disponib|scenario/]] },
    c: { idees: [["la boîte noire « Système » disparaît", /systeme|boite noire/], ["des objets collaborent", /objet|controleur|classe/], ["analyse : quoi, conception : comment", /analyse[^]*conception|conception[^]*analyse|comment|qui fait/]] }
  },
  "forma:q3": {
    s: { idees: [["include veut dire : à chaque réservation", /(chaque|toute|toujours|obligat|systematique|a chaque fois)[^]*(reserv|liste|inscri)/], ["la liste d'attente ne sert que si la séance est complète", /complet|plus de place|pas de place|souhait|optionnel|facultati|parfois/]] },
    c: { idees: [["une relation extend", /exten/], ["la flèche va de la liste d'attente vers Réserver", fl("liste d attente|attente|inscri", "reserv|cas de base")]], faux: [["Ta flèche extend va de Réserver vers la liste d'attente.", /(de|part de) reserver( une seance)?[^.]{0,20}vers (s inscrire|la liste)/, "La flèche extend part du bonus et arrive au cas de base."]] }
  },
  "forma:q4": {
    a: { idees: [["du matériel externe à l'application", /extern|exterieur|hors du systeme|materiel|en dehors/], ["en relation directe avec elle", /direct|communiqu|interagi|transmet|envoie|echange/]], faux: [["Tu réponds que le tourniquet n'est pas un acteur.", /n est pas (un )?acteur|(^|\. ?)non\b/, "Le cours accepte le matériel comme acteur s'il est externe et en relation directe."]] },
    p: { idees: [["principal", /principal/], ["il déclenche le cas", /declench|initie|lance|demarre|commence|a l origine/]], faux: [["Tu le classes comme acteur secondaire.", /(est|donc|comme) (un )?(acteur )?secondaire/, "Un acteur secondaire est sollicité par le cas. Ici, le tourniquet le déclenche."]] }
  },
  "festival:q5": {
    a: { idees: [["un élément commun nommé", /validerentree|operation|methode|message|acteur|portique/], ["le diagramme où on le retrouve", /sequence systeme|diagramme de (classe|cas|sequence)|dcu|dss|cas d utilisation/], ["la conséquence d'une différence", /sinon|autrement|on ne saurait|incoheren|ne (saurait|pourrait|correspond|sait|peut)|erreur|different|impossible|confus/]] },
    b: { idees: [["un second élément nommé", /pass\b|classe|estvalide|marquerutilise|objet|attribut/], ["le diagramme de classes ou un autre diagramme", /diagramme de classe|classes|sequence systeme|cas d utilisation/], ["sa conséquence", /sinon[^]*(sinon|ne |impossible)|autrement|recevrait|ne (sait|saurait|possede|peut|pourrait|connait)|n existe|impossible|incoheren/]] }
  },

  /* ---- Descriptions textuelles ---- */
  "banque:q2": {
    acteurs: [["Client", /client/], ["Système interbancaire", /interbancaire/], ["Conseiller", /conseill/]],
    post: /enregistr|debit|effectu|transfer|realis/, postN: "compte débité et virement enregistré",
    etapes: [["saisir le bénéficiaire et le montant", /montant|beneficiaire/], ["vérifier le solde", /solde/], ["comparer au plafond", /plafond/], ["enregistrer le virement", /enregistr|debit|effectue le virement|execute/], ["confirmer au client", /confirm|inform|notifi|affiche[^.]*(succes|confirmation)/]],
    alternatives: [["solde insuffisant", /insuffisant|solde/, /solde/], ["montant au-dessus du plafond", /plafond|conseill/, /plafond/], ["bénéficiaire dans une autre banque", /autre banque|interbancaire|externe/], ["reçu demandé", /recu/]],
    regles: [["validation du conseiller au-dessus du plafond", /conseill/], ["passage par le système interbancaire", /interbancaire/], ["reçu si le client le souhaite", /recu/], ["refus si le solde est insuffisant", /insuffisant/]]
  },
  "colloque:q2": {
    acteurs: [["Participant", /participant|auteur/], ["Prestataire de paiement", /prestataire|paiement/]],
    post: /inscri|enregistr/, postN: "inscription enregistrée",
    etapes: [["choisir un colloque", /(choisi|selectionn)[^.]*colloque|colloque/], ["indiquer l'établissement et les journées", /etablissement|journee|jours/], ["choisir le mode de paiement", /carte|mode de paiement|paiement/], ["demander l'autorisation au prestataire", /prestataire|autoris/], ["enregistrer l'inscription", /enregistr/], ["confirmer", /confirm|notifi|inform/]],
    alternatives: [["hébergement demandé", /heberg|hotel|loge/], ["bon de commande", /bon de commande|bon\b/, /carte|paiement/], ["paiement refusé", /refus|echou|rejet/, /prestataire|accept|autoris|paiement/]],
    regles: [["deux modes de paiement : carte ou bon de commande", /bon de commande/], ["hébergement facultatif", /heberg/], ["pas d'inscription si le paiement est refusé", /refus|echou|rejet/]]
  },
  "td1-2:q2": {
    acteurs: [["Membre", /membre/], ["Administrateur", /admin/]],
    post: /publi/, postN: "contenu publié",
    etapes: [["choisir le contenu", /(choisi|selectionn|ajout|redige|saisi)/], ["demander la validation à l'administrateur", /admin/], ["l'administrateur accepte", /admin[^.]*(accept|valid|approuv)|accept|approuv/], ["rendre la publication disponible", /disponible|publie|affiche|met en ligne|visible/]],
    alternatives: [["publication refusée par l'administrateur", /refus|rejet|non conforme|pas conforme/, /admin|accept|valid/], ["identification d'un ami", /ami/]],
    regles: [["validation obligatoire par l'administrateur", /admin/], ["identifier un ami est facultatif", /ami/], ["authentification du membre", /authentifi|connect/]]
  },
  "td1-3:q2": {
    acteurs: [["Électeur", /electeur/], ["Système de validation externe", /validation|externe/]],
    post: /vote[^.]*(enregistr|pris en compte|comptabilis)|enregistr/, postN: "vote enregistré",
    etapes: [["introduire la carte", /(insere|introdui|presente|glisse|passe)[^.]*carte|carte/], ["transmettre la carte au système externe", /(transmet|envoie|demande|sollicite)[^.]*(externe|validation|carte)/], ["vérifier la validité de la carte", /verifi|valide|validite/], ["déverrouiller l'appareil", /deverrouill|debloqu|autorise/], ["remplir ou insérer le bulletin", /bulletin|choisit[^.]*(parti|candidat)/], ["enregistrer le vote", /enregistr/]],
    alternatives: [["carte invalide ou déjà utilisée", /invalide|deja|non valide|pas valide|rejet|refus/, /carte|valid|verifi/]],
    regles: [["une carte ne sert qu'une fois", /deja|une seule fois|pas ete utilisee/], ["contrôle par le système externe", /externe|validation/], ["appareil déverrouillé après le contrôle", /deverrouill|debloqu/]]
  },
  "forma:q2": {
    acteurs: [["Adhérent", /adherent/]],
    post: /reserv|enregistr/, postN: "réservation enregistrée",
    etapes: [["afficher les séances", /affich|propos|montre/], ["choisir une séance", /(choisi|selectionn)/], ["vérifier l'abonnement", /abonnement/], ["vérifier les places", /place|disponib/], ["enregistrer la réservation", /enregistr/]],
    alternatives: [["abonnement non valide", /abonnement|expir/, /abonnement/], ["séance complète", /complet|plus de place|aucune place|pas de place/, /place|disponib/]],
    regles: [["abonnement valide obligatoire", /abonnement/], ["liste d'attente quand la séance est complète", /attente/]]
  },
  "formation:q2": {
    acteurs: [["Participant", /participant/], ["Banque", /banque/]],
    post: /inscri|enregistr|convocation/, postN: "inscription enregistrée et convocation envoyée",
    etapes: [["choisir une session", /(choisi|selectionn)|session/], ["vérifier les places", /place|disponib/], ["payer par carte", /carte|paie|paye/], ["demander l'accord de la banque", /banque/], ["enregistrer l'inscription", /enregistr/], ["envoyer la convocation", /convocation/]],
    alternatives: [["session complète", /complet|plus de place|aucune place|pas de place/, /place|disponib/], ["paiement refusé", /refus|echou|rejet/, /banque|paie|carte/]],
    regles: [["paiement accepté par la banque", /banque/], ["liste d'attente facultative", /attente/], ["convocation envoyée", /convocation/]]
  },
  "assurance:q2": {
    acteurs: [["Assuré", /assure/], ["Fichier national", /fichier/]],
    post: /dossier|enregistr|declar/, postN: "dossier ouvert",
    etapes: [["indiquer le contrat, la date et les circonstances", /contrat|circonstance|date/], ["vérifier que le contrat est valide", /(verifi|control)[^.]*(contrat|valid)/], ["ouvrir le dossier", /dossier/], ["consulter le fichier national", /fichier/], ["communiquer le numéro", /numero/]],
    alternatives: [["contrat non valide à la date du sinistre", /contrat|valide|refus/, /contrat|valid/], ["photos jointes", /photo/]],
    regles: [["contrat valide à la date du sinistre", /valid/], ["photos facultatives, une par une", /photo/], ["antécédents demandés au fichier national", /fichier|antecedent/]]
  },
  "digiloc5:q2": {
    acteurs: [["Client", /client/]],
    post: /reserv|contrat|enregistr/, postN: "réservation enregistrée et contrat transmis",
    etapes: [["saisir les coordonnées et les dates", /coordonnee|date|formulaire|informations/], ["choisir la marque et le modèle", /marque|modele|voiture/], ["vérifier la disponibilité", /disponib/], ["enregistrer la réservation", /enregistr/], ["établir et transmettre le contrat", /contrat|pdf/]],
    alternatives: [["nouveau client", /nouveau|pas (encore )?(enregistre|connu|inscrit)|n existe pas|inconnu/], ["aucune voiture disponible", /aucune|indisponib|pas disponible|non disponible/, /disponib/]],
    regles: [["nouveau client enregistré", /nouveau|n existe pas|inconnu|pas (encore )?(enregistre|connu)/], ["contrat transmis en PDF", /pdf|contrat/], ["disponibilité vérifiée", /disponib/]]
  }
};
// Chaque question rédigée connaît sa clé
C.cases.concat(C.exams).forEach(c => c.qs.forEach(q => { if (q.type === "text" || q.type === "desc") q.key = c.id + ":" + q.id; }));
