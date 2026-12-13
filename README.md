# MarketBattle

Jeu de bourse fictive en français, conçu pour le téléphone. Chaque joueur commence avec 100 $ virtuels et gère son portefeuille pendant cinq journées. Les nouvelles de Mia influencent la séance suivante. Les quêtes rapportent de l’expérience.

- **Solo** — terminer avec au moins 110 $ de patrimoine.
- **Duel** — affronter un ami par code ou à tour de rôle sur le même écran. Le portefeuille le mieux valorisé remporte les 200 $ fictifs du pot. En cas d’égalité, chacun récupère 100 $.

Aucun cours réel, achat intégré ou retrait d’argent.

## Jouer immédiatement

Après extraction, ouvre **Jouer.html** dans un navigateur récent. Garde le dossier web à côté du lanceur. Pour obtenir une version en un seul fichier à partager, lance `node standalone.mjs` avec Node.js 24. Le fichier **MarketBattle-hors-ligne.html** regroupe le jeu, les images et les polices. Le mode solo et le duel sur un seul écran fonctionnent sans serveur. Certains aperçus de fichiers mobiles bloquent les scripts. Dans ce cas, utilise la version servie par ordinateur.

## Le bureau animé

Le trader surveille son écran, tape sur le clavier, manipule la souris et se tourne vers son carnet. Touche l’un de ces trois objets pour lui proposer un geste. Un ordre déclenche une saisie au clavier et un pronostic un mouvement de souris. Le chat s’étire, quitte la table et revient quelques secondes plus tard. Une caresse retarde son départ.

La vue agrandie conserve la même animation. Celle-ci s’interrompt quand le bureau sort de l’écran ou que l’onglet est masqué. Les chronomètres des duels et des urgences continuent. Pour figer les personnages, choisis les animations réduites dans les paramètres ou sur ton appareil.

## À deux sur le même Wi-Fi

1. Utilise un ordinateur équipé de Node.js 24 ou plus récent. Aucune installation de paquets n’est nécessaire pour jouer.
2. Dans le répertoire du projet, lance `node wifi.mjs` sur un réseau de confiance. Ce mode écoute sur toutes les interfaces réseau.
3. Ouvre sur les deux téléphones l’adresse Wi-Fi affichée par le terminal. Si plusieurs adresses apparaissent, choisis celle du réseau commun.
4. Sur le premier appareil, touche **Duel** puis **Créer un salon**. Sur le second, saisis le code de six caractères dans **Duel** et touche **Rejoindre**.
5. Laisse tourner le serveur jusqu’à la fin. Pour l’arrêter, utilise Ctrl+C.

La commande `node server.mjs` réserve le serveur à l’ordinateur. L’adresse par défaut est `http://localhost:3000`. Les variables HOST, PORT et DB_PATH règlent le service. Pour une installation sur l’écran d’accueil, héberge le serveur derrière HTTPS puis utilise le menu du navigateur. Un simple hébergement de fichiers statiques ne fournit pas l’API des duels.

## Faire ses premiers pas

Mia entre dans le bureau pour te présenter les nouvelles. Touche le bouton de rediffusion pour revoir son arrivée. À chaque séance, choisis **Hausse** ou **Baisse** pour le titre annoncé. Le premier pronostic juste rapporte 15 XP, le deuxième de suite 30 XP et les suivants 45 XP. Un pronostic est gratuit, définitif et indépendant des ordres.

Touche une entreprise. Choisis une quantité puis confirme l’ordre. Les actions détenues sont visibles sous **Positions**. La valeur totale comprend les titres encore en portefeuille. Le cours évolue à la clôture de chaque journée, avec un effet lié à la nouvelle et une variation aléatoire.

Tu disposes de trois ordres par jour. Un ordre peut inclure plusieurs actions de la même entreprise. La barre en bas de l’écran garde l’objectif à portée du pouce. La clôture décompose les gains, les pertes et les séries. Les réglages permettent de réduire les animations et de couper les sons ou les vibrations disponibles.

Les quêtes valent 50 XP et les défis des jours 2 et 4 rapportent 30 XP en cas de réussite dans les 30 secondes. L’expérience fait progresser le niveau sans modifier le classement.

En duel sur un seul écran, chacun joue à tour de rôle derrière un écran de transition. Pour une stratégie confidentielle, privilégie les deux appareils. Les journées en ligne durent au maximum 90 secondes et se terminent dès la validation des deux joueurs. Un joueur déconnecté conserve ses titres jusqu’à la clôture. Réouvre le même onglet pour reprendre la session. Les salons expirent après 30 minutes sans écriture.

## Modifier le projet

Le dossier contient les sources et une version compilée prête à servir. Pour mettre le projet dans un dépôt vide, place son contenu à la racine, en conservant le fichier `.gitignore`. Les bases locales restent hors du dépôt.

- `game/engine.ts` calcule les cours et les soldes en centimes.
- `game/rooms.ts` valide les ordres et les transitions. La version du salon protège les écritures simultanées.
- `local/db.mjs` et `drizzle/0000_rooms.sql` initialisent la base SQLite locale au premier lancement.
- `game/Battle.tsx`, `game/Panels.tsx`, `game/Art.tsx`, `game/Studio.tsx` et `game/style.css` composent l’interface React.
- `game/ambience.ts` orchestre les gestes et les déplacements. `game/paintDesk.ts` dessine les personnages et les accessoires. `game/DeskActors.tsx` relie la scène aux commandes tactiles.
- `game/useBattle.ts` relie les modes de jeu, la progression locale et l’API.
- `public/` contient les ressources originales, le manifeste et les polices. Les licences sont incluses dans `licenses/` et `public/fonts/`.

Lance `node --test tests/*.test.mjs` pour vérifier le jeu et le serveur. Après une modification de l’interface, lance `npm install` puis `npm run build` pour régénérer `web/` et `Jouer.html`.

Cette version vise les parties privées entre amis. Les profils sont locaux. Le serveur ne fournit ni comptes permanents, ni classement public, ni protection contre les abus d’un service ouvert au public.

