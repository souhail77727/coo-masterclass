# COO Masterclass

Application web autonome pour préparer l'examen de Conception Orientée Objet : module 0, chapitres 1 à 4, UML Masterclass, 26 études de cas, 5 examens chronométrés, révision et progression.

Elle fonctionne sur ton ordinateur, sans compte, sans clé et sans serveur distant. Internet sert seulement à la première installation.

## Démarrer

Il faut [Node.js](https://nodejs.org) 20.19 ou plus récent.

**Le plus simple :** double-clique sur `demarrer.bat`.

**Dans un terminal**, depuis ce dossier :

```powershell
npm install
npm start
```

L'application s'ouvre sur <http://localhost:5190>. Garde la fenêtre noire ouverte : si tu la fermes, l'application s'arrête et la page affiche « connexion refusée ». Relance alors `demarrer.bat`. L'adresse marche seulement sur cet ordinateur, pas sur un téléphone.

| Commande | Effet |
|---|---|
| `npm start` | lance l'application et ouvre le navigateur |
| `npm run dev` | lance l'application sans ouvrir le navigateur |
| `npm test` | vérifie le contenu, la correction et la sauvegarde |
| `npm run build` | construit le site à mettre en ligne dans `dist/` |
| `npm run preview` | essaie le site construit sur le même port |

## Où est ma progression ?

Dans le navigateur (`localStorage`), pour l'adresse `http://localhost:5190`. Un autre navigateur, un autre port ou `127.0.0.1` à la place de `localhost` auront une progression séparée. C'est pour cela que le port est fixe.

Page **Progression**, partie **Tes données** : exporte une copie (fichier JSON) et importe-la sur un autre ordinateur ou après la mise en ligne.

## Comment marche la correction

- **Diagrammes** : chaque critère du barème est une liste de faits à vérifier (acteur présent, sens d'une flèche, multiplicité, ordre des messages). Plusieurs solutions sont prévues, et les noms acceptent des synonymes.
- **Descriptions textuelles** : structure (numéros, alternance acteur et système, alternatives rattachées à la bonne étape), puis idées attendues.
- **Réponses rédigées** : idées attendues, avec plusieurs formulations possibles, et quelques contresens repérés.
- **Variantes** : après la correction, tu peux déclarer un nom équivalent (la correction recommence) ou défendre un choix par écrit et revoir ta note.

**Limite :** le programme ne comprend pas le sens d'une phrase et ne juge pas une justification. Une bonne idée écrite avec des mots imprévus peut être manquée, et des mots-clés placés au hasard peuvent être acceptés. Compare toujours avec la réponse attendue.

## Structure du code

Vite et JavaScript en modules, sans framework.

```text
index.html              page unique
src/main.js             point d'entrée
src/donnees.js          charge moteurs, contenu et correction
src/sauvegarde.js       localStorage, export, import, maîtrise des concepts
src/moteur/             dessin et édition des diagrammes
  cas-utilisation.js    cas d'utilisation
  sequences.js          séquence système et séquence objet
  graphes.js            activités, classes, objets, packages
src/contenu/            cours, études de cas, examens, exercices
  attendus.js           idées attendues dans les réponses rédigées
src/correction/
  faits.js              faits vérifiables sur un diagramme
  textes.js             correction des réponses rédigées
  correction.js         note, équivalences de noms, variantes
src/app/                outils communs, exercice, impression, routeur
src/pages/              une page par fichier
src/styles/app.css      tout le style
tests/                  tests automatiques
```

**Modifier souvent utile**

- Accepter une nouvelle formulation : `src/contenu/attendus.js`.
- Accepter un autre nom dans un diagramme : l'expression du critère dans `src/contenu/cas-*.js` ou `examens.js`.
- Changer les couleurs : les variables en haut de `src/styles/app.css`.

Lance `npm test` après une modification : les solutions de référence doivent toujours obtenir tous les points.

## Mettre en ligne

Le site est publié sur Netlify : <https://coo-masterclass.netlify.app>. `netlify.toml` contient les réglages (`npm run build`, puis le dossier `dist/`).

Le dossier `dist/` marche aussi chez n'importe quel autre hébergeur de sites statiques. Chaque visiteur a sa propre progression, gardée dans son navigateur.

Le site demande aux moteurs de recherche de ne pas l'afficher, car le contenu reprend des supports de cours. Toute personne qui a le lien peut l'ouvrir.
