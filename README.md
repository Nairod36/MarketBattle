# MarketBattle

Jeu de bourse fictive en français et en anglais, conçu pour le téléphone. Une partie dure cinq séances. Le budget par défaut est de 100 $ en partie rapide et en duel, et de 40 $ pour commencer une campagne. Les nouvelles de Mia influencent la séance suivante. Les quêtes rapportent de l’expérience.

- **Carrière** — trois campagnes indépendantes avec une progression de la loge au penthouse. Chaque bâtiment a six pièces à débloquer, un pouvoir et un contrat spécial.
- **Partie rapide** — gagner au moins 10 % et dépasser Nox, puis Iris et Kyo. Chaque victoire débloque le rival suivant. Les parties commencées avant la version 1.3 conservent leur ancien objectif.
- **Duel** — affronter un ami par code ou à tour de rôle sur le même écran. Le portefeuille le mieux valorisé remporte les 200 $ fictifs du pot. En cas d’égalité, chacun récupère 100 $.

Aucun cours réel, achat intégré ou retrait d’argent.

## Retrouver sa progression

Dans la version HTTPS, ouvre **Mon profil → Invité → Créer un compte**. Choisis un pseudo et un mot de passe d’au moins 12 caractères. Tiens-le à l’abri, la bêta ne propose pas de récupération par e-mail. La création copie la partie invitée. Les modifications suivantes sont enregistrées dans le compte. La partie invitée reste accessible après déconnexion sur cet appareil.

Sur un autre téléphone, ouvre **Mon profil → Invité → Connexion** avec les mêmes identifiants. Le point vert du profil confirme la sauvegarde. Un point orange indique une mise à jour en cours. Si le point devient rouge, ouvre le compte pour vérifier la connexion ou choisir entre deux sauvegardes. Ce choix concerne toute la progression du compte. Les trois campagnes et le mode Partie rapide ont chacun leur inventaire. Les accès aux duels en direct restent dans l’onglet d’origine.

En cas de coupure pendant le jeu, une copie des modifications en attente est conservée sur cet appareil si son navigateur l’autorise. Attends la confirmation de sauvegarde avant de changer d’appareil. Le fichier autonome et la version Wi-Fi HTTP se jouent en invité.

## Français / English

Touche le globe **EN** ou **FR** en haut à droite du bureau pour changer de langue pendant une partie. Le choix est aussi disponible dans **Paramètres → Langue** et sur l’écran de passage du téléphone. Au premier lancement, le jeu utilise l’anglais si la langue du navigateur est l’anglais et le français dans les autres cas. Le navigateur mémorise le choix sur cet appareil si le stockage local est autorisé. Chaque joueur en ligne choisit sa langue indépendamment. Les chronomètres continuent de tourner.

Tap the **EN** globe on the trading floor or choose **Paramètres → Langue → English**. You can switch at any time without restarting your game. Your choice is saved on this device and does not affect your opponent.

## Jouer immédiatement

Après extraction, ouvre **Jouer.html** dans un navigateur récent. Garde le dossier web à côté du lanceur. Pour obtenir une version en un seul fichier à partager, lance `node standalone.mjs` avec Node.js 24. Le fichier **MarketBattle-hors-ligne.html** regroupe le jeu, les images et les polices. Les parties rapides, les campagnes et le duel sur un seul écran fonctionnent sans serveur. Certains aperçus de fichiers mobiles bloquent les scripts. Dans ce cas, utilise la version servie par ordinateur.

## Les trois campagnes

Dans **Carrière**, touche **Londres 90**, **Cyberpunk** ou **Sakura**. Le changement de campagne conserve les contrats et les inventaires dans ce navigateur. Les urgences restent en temps réel. Les ordres, les cartes et les pouvoirs de carrière ne modifient jamais le duel.

| Campagne | Spécialité | Pouvoir de campagne | Condition du contrat spécial |
| --- | --- | --- | --- |
| Londres 90 · Tour Horizon | Avec 25 % en espèces, la moitié des pertes du jour est couverte dans la limite de 2 $. | Garantie couvre jusqu’à 5 $ ce jour-là, même sans réserve. | Détenir des titres et garder au moins 25 % du capital de la veille en espèces pendant trois clôtures. |
| Cyberpunk · Tour Néon | Un ordre manuel sur le bon pronostic rapporte 1,50 $. Chaque urgence rapporte 2 $. | Overclock ajoute trois ordres ce jour-là. | Réussir trois pronostics. |
| Sakura · Résidence Sakura | À partir de deux clôtures, chaque titre conservé rapporte 0,75 $ par jour, dans la limite de deux titres. | Floraison rapporte 1,50 $ par jour de détention de la plus ancienne position ouverte, jusqu’à 6 $. | Garder un titre pendant trois clôtures consécutives. |

Commence avec 40 $ fictifs et signe un contrat de cinq jours. Choisis un talent au début des jours 2 et 4. Les talents disparaissent au terme du contrat. Les gains et pertes sont reportés sur le suivant, avec une réserve minimale de 20 $. La prime exige d’atteindre la cible et les conditions du contrat.

Le **Bilan** montre les 30 derniers contrats. La **Boutique** propose des tenues, pelages, objets de bureau, cartes et bonus. Les achats se font entre les contrats. Chaque tranche de 25 XP de contrat rapporte un point, avec deux points supplémentaires en cas de victoire. La boutique affiche un gros plan et une vue du bureau avant achat, y compris pour les objets verrouillés. Chaque achat et chaque équipement restent propres à la campagne choisie. Les anciennes sauvegardes conservent leurs achats. En partie rapide, touche le personnage pour ouvrir le vestiaire indépendant. Chaque trophée du circuit y débloque une tenue à équiper sans achat. Le Duel utilise uniquement l’apparence de départ.

L’**Ascenseur** permet de revisiter les pièces débloquées aux seuils de 0, 150, 800, 1 500, 2 300 et 3 300 XP. Le deuxième palier ouvre les ordres automatiques à la clôture. Le troisième affiche la pression à l’ouverture. Le quatrième ajoute les achats sur repli et les stops de vente. Le cinquième ajoute un ordre quotidien et la prise de gains automatique. Le sixième donne accès à la vente à découvert. Au dernier palier, réunis 200 $ pour acheter le bâtiment pour 180 $, conserver 20 $ et toucher 6 $ de loyers par contrat avec au moins un ordre.

### Améliorer son ordinateur

Ouvre **Carrière → PC** ou **Boutique → Bureau → Améliorer mon PC**. Touche un numéro pour voir la machine sur le bureau. Le rang correspondant débloque chaque achat. Installe les modèles dans l’ordre entre deux contrats en gardant 20 $ de réserve. Les bonus se cumulent dans cette campagne, même si tu redescends dans une autre pièce. Les sauvegardes antérieures commencent avec le PC 1 et conservent leurs rangs, achats et contrats.

| PC | Prix fictif | Nouveauté |
| --- | --- | --- |
| 1 · PC de récup’ | Inclus | Touche le moniteur pour changer de titre. |
| 2 · Écran plat | 5 $ | Seuils de 1 % et 2 % pour les ordres automatiques. |
| 3 · Station compacte | 9 $ et 3 pts | La courbe dorée suit la moyenne des cinq derniers cours. |
| 4 · Station de calcul | 15 $ et 6 pts | Quatre talents proposés au lieu de trois à chaque tirage. |
| 5 · Station panoramique | 24 $ et 10 pts | Un ordre manuel supplémentaire par jour. |
| 6 · Station sur mesure | 36 $ et 15 pts | Deux activations du pouvoir par contrat, sur deux jours différents. |

## Le bureau animé

Le trader surveille son écran, tape sur le clavier, manipule la souris et se tourne vers son carnet. Touche l’un de ces trois objets pour lui proposer un geste. Un ordre déclenche une saisie au clavier et un pronostic un mouvement de souris. Le chat s’étire, quitte la table et revient quelques secondes plus tard. Une caresse retarde son départ.

Touche le moniteur pour passer au titre suivant. La vue agrandie affiche le cours et la variation sous la scène. Touche le personnage pour accéder à la boutique en Carrière ou au vestiaire en partie rapide. Les ordres manuels affichent le symbole, le sens et la quantité. Le personnage réagit aux résultats lors de la réouverture du marché.

La vue agrandie conserve la même animation. Celle-ci s’interrompt quand le bureau sort de l’écran ou que l’onglet est masqué. Les chronomètres des duels et des urgences continuent. Pour figer les personnages, choisis les animations réduites dans les paramètres ou sur ton appareil.

Le bouton **Jour** et **Comment jouer ?** ouvrent le parcours guidé de Mia. Tu peux fermer la fiche sans passer d’ordre ou confirmer un véritable achat avec ta monnaie de jeu. En Carrière, le **Guide de carrière** permet d’essayer un objet sans le payer.

À la clôture du jour en partie rapide, en Carrière et en duel local, le personnage rejoint le lit. À chaque changement de pièce dans la tour, la cabine affiche les étages traversés. Touche **Passer** ou utilise les animations réduites. Les duels en ligne restent jouables sans interruption pendant le chronomètre.

## Le circuit et les cartes

Ouvre **Partie rapide** pour examiner les rivaux et choisir un défi débloqué. Le rival reçoit la même mise et joue avant la clôture. Nox garde une réserve, Iris répartit ses achats et Kyo concentre son capital. Le bilan révèle la principale position de ton rival. Les trophées sont inclus dans la sauvegarde.

En partie rapide comme en duel, touche **Cartes** puis sélectionne et confirme ton choix. La carte est engagée jusqu’à la clôture. Tu peux jouer une seule carte par jour, une seule fois chacune sur les cinq journées. Les cartes sont gratuites et ne consomment aucun ordre.

| Carte | Effet sur le portefeuille |
| --- | --- |
| Bouclier | Rembourse la perte nette de la séance dans la limite de 5 $. |
| Turbo | Avec un bon pronostic, ajoute le gain net du jour dans la limite de 5 $. |
| Trio | Ajoute 4 $ si tu possèdes au moins trois titres différents et qu’au moins deux progressent. |

## Lire le marché

L’onglet **News** suit les cinq entreprises. Touche une ligne pour consulter les annonces et les clôtures de ce titre, puis passer un ordre. Mia et l’écho ont un effet initial de ±8,2 et ±6,2 points. La conjoncture et la tendance récente modifient la première réaction. Les ventes sont comparées aux prévisions aux jours 3 et 5 en Débutant et dès le deuxième jour en Avancé. La distance à la moyenne des cinq derniers cours et les suites de l’annonce précédente interviennent à la clôture. Un titre qui s’est emballé peut ainsi repartir dans l’autre sens. Le scénario, les nouvelles et les cours précédents déterminent les prix. Les deux participants à un duel partagent ce calcul.

En **Débutant**, trois ordres manuels sont gratuits chaque jour. En **Avancé**, les secteurs réagissent plus fortement et chaque ordre exécuté coûte 0,5 % arrondi au centime supérieur. L’hôte choisit la difficulté du duel. L’ordre de stratégie est privé et supplémentaire, à raison d’un par séance. Les achats sur repli et les stops s’exécutent à −3 %, les prises de gains à +5 %, si le prix franchit ce seuil pendant la séance. Une vente à découvert simule la variation inverse entre ouverture et clôture, dans la limite du montant disponible. Un ordre sans provision suffisante à l’exécution expire.

Dans **Boutique → Stock**, chaque campagne peut conserver neuf exemplaires de chaque consommable. Pendant un contrat, ouvre **Cartes** pour en utiliser un par jour en plus de ta carte. Le bon d’ordre ajoute une opération manuelle. L’assurance rembourse la perte nette à hauteur de 5 % du capital initial du contrat. La dépêche révèle le flash du lendemain jusqu’au quatrième jour.

## Bêta sur une seconde IPv4 avec Docker

Pour un VPS Linux dont le site principal utilise déjà les ports 80 et 443, `deploy/ipvlan.sh` place le jeu dans un réseau IPvlan L2 dédié. Le serveur de jeu et son proxy HTTPS partagent ce réseau. Aucun port n’est publié sur l’IP principale. Le script laisse les autres conteneurs, les routes de l’hôte, le pare-feu et la configuration réseau du serveur en place.

Ce mode suppose une IP supplémentaire réservée par l’hébergeur, disponible sur la même interface Ethernet et avec la même adresse MAC que l’IP principale. Il attend `eth0`, un réseau /24 et la passerelle en .1. L’adresse supplémentaire doit être inactive sur l’hôte. N’active pas un alias pour cette adresse tant que le conteneur tourne. Si l’hébergeur impose une MAC distincte, un autre routage ou du NAT, cette procédure ne convient pas.

Dans DuckDNS, règle l’enregistrement A sur l’IP supplémentaire uniquement, sans adresse IPv6. Le domaine doit être accessible de l’extérieur sur les ports TCP 80 et 443 de cette IP. Caddy demande un certificat public pour le nom fourni. Le jeu devient accessible aux personnes connaissant son adresse. Pour une bêta restreinte, prévois un contrôle d’accès adapté.

Depuis une copie du dépôt, remplace les exemples ci-dessous. La première ligne contrôle la configuration en lecture seule. La seconde installe la bêta et vérifie le jeu, un salon et le certificat. Utilise Docker en local avec les autorisations nécessaires.

```bash
bash deploy/ipvlan.sh --check 192.0.2.22 exemple.duckdns.org
bash deploy/ipvlan.sh 192.0.2.22 exemple.duckdns.org
```

Teste ensuite sur un téléphone en données mobiles. Le mode IPvlan isole l’hôte. Un test depuis le VPS vers l’adresse du jeu peut donc échouer. En cas de problème de certificat, examine `docker logs --tail 25 marketbattle-https`. Sans argument de domaine, le script effectue un essai HTTP sur l’IP seule.

Les conteneurs restent lancés quand tu quittes SSH. Aucun redémarrage automatique n’est activé, car un alias configuré sur l’hôte peut reprendre l’adresse lors d’un redémarrage. Dans cette installation temporaire, les comptes et les salons disparaissent au retrait du conteneur. Active les mises à jour automatiques ci-dessous pour utiliser le volume persistant avant de créer des comptes. Pour retirer cette bêta, vérifie les noms avec `docker ps -a`, puis retire exclusivement ses ressources. Omettre la première ligne pour une installation HTTP.

```bash
docker container rm -f marketbattle-https
docker container rm -f marketbattle-beta
docker network rm marketbattle-edge
```

Le volume `marketbattle-caddy-data` conserve les certificats pour une nouvelle installation du même domaine.

## Mises à jour automatiques de la bêta HTTPS

Sur le VPS où la bêta IPvlan HTTPS fonctionne déjà, exécute une seule fois `sudo /usr/bin/python3 -I deploy/auto.py install` depuis une copie vérifiée du projet. Cette commande installe un service et un minuteur systemd locaux. Elle requiert Python 3.8 ou plus récent, Docker, curl et systemd. Elle vérifie le certificat, l’adresse dédiée, le volume TLS et le rattachement du proxy au conteneur initial. La première migration peut interrompre brièvement MarketBattle pendant la copie des salons et le remplacement du proxy. Elle ne modifie ni les interfaces, ni les ports de l’hôte, ni les services d’un autre site.

Le VPS suit uniquement la branche publique `main` de `Nairod36/MarketBattle`. Il vérifie son identifiant toutes les 30 secondes avec Git ou toutes les deux minutes via l’API publique si Git est absent. Aucun secret SSH, jeton GitHub ou port de gestion supplémentaire n’est nécessaire. Des pushs rapprochés sont regroupés pour déployer le dernier état. Une compilation déjà dépassée est écartée avant la bascule.

À chaque changement, le service télécharge le commit précis, reconstruit le client avec `npm ci` et `npm run build`, lance les tests et essaie l’image hors réseau. Il ouvre la nouvelle version sur un deuxième port interne et vérifie son identifiant ainsi que la création d’un salon. Caddy change de destination après ces contrôles. Le service vérifie ensuite la version derrière HTTPS et rétablit la précédente si ce contrôle échoue. Un commit en échec est réessayé après dix minutes. Un nouveau commit est traité dès la vérification suivante. Les onglets de jeu déjà ouverts ne sont pas rechargés de force.

Les salons et les sauvegardes de compte passent du stockage temporaire à un volume Docker nommé `marketbattle-rooms`. Les deux versions utilisent les mêmes données. Conserve les changements de schéma SQLite compatibles avec la version précédente. Le retour arrière s’applique au code, sans restaurer une ancienne base. L’accès en écriture à `main` permet de publier du code sur le jeu. Le programme de déploiement privilégié reste fixé dans `/opt/marketbattle-auto` et ne se remplace pas lui-même au fil des pushs.

Pour vérifier la version, ouvre `/version.txt` sur le domaine du jeu. Pour contrôler le déploiement sur le VPS, utilise les commandes suivantes.

```bash
systemctl status marketbattle-update.timer --no-pager
journalctl -u marketbattle-update.service -n 40 --no-pager
systemctl start marketbattle-update.service
```

Pour suspendre les déploiements en conservant la partie en ligne, utilise `sudo systemctl disable --now marketbattle-update.timer`. Pour les reprendre, utilise `sudo systemctl enable --now marketbattle-update.timer`. Une opération déjà engagée se termine normalement.

**Après migration**, conserve les conteneurs d’origine. `marketbattle-beta` détient toujours le réseau IPvlan. `marketbattle-https` reste arrêté et conserve la configuration initiale. Le nouveau proxy est `marketbattle-router`. Les conteneurs `marketbattle-blue` et `marketbattle-green` alternent. Le minuteur ne réactive pas l’adresse après un redémarrage de l’hôte. Si un alias reprend l’IP, le service s’arrête avant d’agir. Le lancement automatique du réseau au démarrage du VPS reste une opération distincte.

## Sur un VPS Linux avec systemd

Le script de première installation utilise uniquement une IPv4 locale explicite. Vérifie d’abord la disponibilité du port sur l’IP réservée au jeu. Exécute ces commandes à la racine du dépôt en remplaçant l’adresse d’exemple. Le deuxième appel nécessite les droits root.

```bash
bash deploy/install.sh --check 192.0.2.1 80
sudo bash deploy/install.sh 192.0.2.1 80
```

Le script s’arrête si l’adresse est absente, si le port est occupé sur cette IP ou en écoute globale, ou si MarketBattle existe déjà. Dans ce cas, choisis un port libre comme 8088 et ajoute ce port à l’adresse de test. N’arrête pas le service existant. Les hôtes qui utilisent du NAT doivent disposer d’une adresse locale dédiée.

Les fichiers résident dans `/opt/marketbattle`, le service est `marketbattle.service` et sa base SQLite est dans `/var/lib/marketbattle`. Le script utilise Node.js 24 ou supérieur dans `/usr/bin` si disponible. Sinon, il télécharge une archive Linux x64 ou ARM64 de Node 24, vérifie sa somme SHA-256 avec le manifeste de la distribution et en extrait une copie privée. Aucun changement de pare-feu, proxy, DNS ou gestionnaire de paquets. Le service fonctionne sous un compte dynamique avec des limites de mémoire et de processeur. L’installation teste les fichiers statiques et la création d’un salon sur l’adresse locale avant d’activer le démarrage automatique.

Pour arrêter uniquement ce jeu, exécute `sudo systemctl disable --now marketbattle.service`. Pour le diagnostic, utilise `sudo journalctl -u marketbattle.service -n 40`. Le point d’entrée initial utilise HTTP. L’accès extérieur et HTTPS restent à configurer sur l’hôte en fonction du domaine et du réseau. Un nom DuckDNS seul ne fournit pas HTTPS. Pour une bêta privée, limite l’accès aux testeurs.

## À deux sur le même Wi-Fi

1. Utilise un ordinateur équipé de Node.js 24 ou plus récent. Aucune installation de paquets n’est nécessaire pour jouer.
2. Dans le répertoire du projet, lance `node wifi.mjs` sur un réseau de confiance. Ce mode écoute sur toutes les interfaces réseau.
3. Ouvre sur les deux téléphones l’adresse Wi-Fi affichée par le terminal. Si plusieurs adresses apparaissent, choisis celle du réseau commun.
4. Sur le premier appareil, touche **Duel** puis **Créer un salon**. Sur le second, saisis le code de six caractères dans **Duel** et touche **Rejoindre**.
5. Laisse tourner le serveur jusqu’à la fin. Pour l’arrêter, utilise Ctrl+C.

La commande `node server.mjs` réserve le serveur à l’ordinateur. L’adresse par défaut est `http://localhost:3000`. Les variables HOST, PORT et DB_PATH règlent le service. Pour une installation sur l’écran d’accueil, héberge le serveur derrière HTTPS puis utilise le menu du navigateur. L’API des duels et des comptes requiert le serveur Node. Les comptes nécessitent HTTPS ou localhost. Le serveur reconnaît le proxy HTTPS local de la bêta.

## Faire ses premiers pas

Mia entre dans le bureau pour te présenter les nouvelles. Touche le bouton de rediffusion pour revoir son arrivée. À chaque séance, choisis **Hausse** ou **Baisse** pour le titre annoncé. Le premier pronostic juste rapporte 15 XP, le deuxième de suite 30 XP et les suivants 45 XP. Un pronostic est gratuit, définitif et indépendant des ordres.

Touche une entreprise. Choisis une quantité puis confirme l’ordre. Les actions détenues sont visibles sous **Positions**. La valeur totale comprend les titres encore en portefeuille. Le cours évolue à la clôture de chaque journée, selon les nouvelles, la conjoncture et les cours précédents.

Tu disposes de trois ordres par jour. Un ordre peut inclure plusieurs actions de la même entreprise. L’éclair au-dessus des titres indique tes ordres restants. La barre en bas de l’écran garde les cartes et les quêtes à portée du pouce. La clôture décompose les gains, les pertes et les séries. Les réglages permettent de réduire les animations et de couper les sons ou les vibrations disponibles.

Les quêtes valent 50 XP et les défis des jours 2 et 4 rapportent 30 XP en cas de réussite dans les 30 secondes. L’expérience fait progresser le niveau sans modifier le classement.

En duel sur un seul écran, chacun joue à tour de rôle derrière un écran de transition. Pour une stratégie confidentielle, privilégie les deux appareils. Les journées en ligne durent au maximum 90 secondes et se terminent dès la validation des deux joueurs. Un joueur déconnecté conserve ses titres jusqu’à la clôture. Réouvre le même onglet pour reprendre la session. Les salons expirent après 30 minutes sans écriture.

## Modifier le projet

Le dossier contient les sources et une version compilée prête à servir. Pour mettre le projet dans un dépôt vide, place son contenu à la racine, en conservant le fichier `.gitignore`. Les bases locales restent hors du dépôt.

- `game/engine.ts` calcule les cours et les soldes en centimes.
- `game/circuit.ts` gère les rivaux et la progression. `game/CircuitUI.tsx` et `game/Sprites.tsx` affichent le circuit et les cartes.
- `game/rooms.ts` valide les ordres et les transitions. La version du salon protège les écritures simultanées.
- `local/db.mjs` et `drizzle/0000_rooms.sql` initialisent la base SQLite locale au premier lancement.
- `game/Battle.tsx`, `game/Panels.tsx`, `game/Art.tsx`, `game/Studio.tsx` et `game/style.css` composent l’interface React.
- `game/ambience.ts` orchestre les gestes et les déplacements. `game/paintDesk.ts` dessine les personnages et les accessoires. `game/DeskActors.tsx` relie la scène aux commandes tactiles.
- `game/useBattle.ts` relie les modes de jeu, la progression locale et l’API.
- `public/` contient les ressources originales, le manifeste et les polices. Les licences sont incluses dans `licenses/` et `public/fonts/`.

Lance `node --test tests/*.test.mjs` pour vérifier le jeu et le serveur. Après une modification de l’interface, lance `npm install` puis `npm run build` pour régénérer `web/` et `Jouer.html`.

Les comptes sont stockés dans les tables SQLite mb_users et mb_sessions de la base des salons. Le mot de passe est dérivé avec scrypt et un sel aléatoire. La session dure 30 jours. Le serveur ne conserve qu’une empreinte du jeton. Le client fournit sa progression hors ligne, le serveur vérifie sa structure et sa révision. Cette progression ne doit pas servir à établir un classement compétitif public. Les duels en ligne continuent de valider leurs ordres sur le serveur.
