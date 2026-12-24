# Notes de suivi

Où on en est, jeu par jeu. Mis à jour à la fin de chaque séance.

## Général

- Site : https://kyllox57300-web.github.io/Teste-de-jeux-/ (page d'accueil `index.html` qui liste les jeux).
- Dépôt public, GitHub Pages activé sur `main` / racine.
- Accès réseau pour les installations activé dans les réglages Claude (outils de test possibles).
- Les jeux viennent d'anciens artefacts Claude (importés le 17/11/2026). Ceux qui utilisaient la
  sauvegarde cloud des artefacts (`window.claude`) retombent sur la sauvegarde locale du navigateur
  sur GitHub Pages : ça marche, mais la partie reste sur l'appareil.
- Quand on ajoute un jeu : créer son dossier et ajouter un lien dans `index.html`.

## Jeux

- `pulls-moches/` : **Pulls Moches**, jeu de soirée de Noël (créé le 24/12/2026), 2 à 12 joueurs sur un seul téléphone. Chaque mini-jeu gagné
  tricote le pull du joueur ; à la fin, Pull d'Or pour le premier et gage pour le dernier. Tout est dessiné en mailles.
  - Code dans `source/` : `tricot.js` (dessin en mailles, pulls, alphabet), `audio.js`, `textes.js` (quiz, mimes, thèmes, gages : faciles à compléter),
    `base.js` (outils), `jeux.js` (12 mini-jeux), `main.js` (déroulé). Après une modif : `node pulls-moches/source/build.mjs`.
  - 4 mini-jeux chacun son tour (pile, mites, chrono, traîneau), 3 duels (hockey, laine, ho ho ho), 5 tous ensemble (quiz, tricot mystère, dinde, mime, qui de nous).
  - Rien dans les textes ne casse la magie du Père Noël pour les enfants : garder cette règle.
  - Testé avec un robot (2, 5 et 12 joueurs). Reste : essai sur un vrai téléphone (son, plusieurs doigts, difficulté). Pas de mode hors ligne.
- `tintamare/` : **Tintamare**, jeu incrémental musical en portrait (créé le 24/12/2026). Un nuage pleut, les gouttes rebondissent sur des
  plantes-instruments (glisser = déplacer, toucher une feuille = incliner, poser sur une jumelle = fusion). Prompt de départ : `PROMPT.md`.
  - Code dans `source/` : `core.js` (règles, sans affichage), `art.js` (dessins), `audio.js`, `main.js` (doigt, menus), `style.css`, `page.html`.
    Après une modif : `node tintamare/source/build.mjs` → réécrit `index.html` (fichier unique). PWA hors ligne (`sw.js`).
  - Équilibrage : `node tintamare/source/sim.js 5 1` (vallées, parties, heures max). Robot : ~1 h pour les 5 vallées (5, 6, 9, 15-23, 16 min),
    sans doute 2 à 3 h pour un humain, puis cycles plus durs.
  - Fait : 5 vallées × 8 pousses, 7 plantes, 7 améliorations, 8 bonus de perles, 24 exploits, martin-pêcheur, gains hors ligne, code de sauvegarde.
  - Reste : essai sur un vrai téléphone (son, fluidité, rythme de progression).
- `brumeterre/` : **Brumeterre**, roguelite d'action en portrait à un pouce (créé le 23/11/2026). PWA : installable, plein écran,
  marche hors ligne (`sw.js`, `manifest.webmanifest`, `icons/`). Tout est dessiné et composé en code (Canvas 2D + Web Audio).
  - Code dans `brumeterre/js/` : `data_*.js` (contenu), `engine.js` + `weapons.js` (combat, sans DOM), `run.js` (expédition),
    `meta.js` (sauvegarde, village, économie), `gfx.js` / `render.js` / `village.js` (dessin), `audio.js`, `ui.js`, `screens*.js`, `main.js`.
  - Plan : `brumeterre/CONCEPTION.md`. Simulation d'équilibrage : `node brumeterre/tools/sim.js 1 200 1` (joueurs, expéditions max, habileté).
  - Fait : 5 biomes, 43 monstres + 10 boss, 8 héros, 84 pouvoirs (28 armes, 38 passifs, 18 évolutions) + synergies d'éléments,
    équipement 5 raretés + 16 uniques, 8 compagnons, 18 événements, 16 survivants avec quêtes, 8 bâtiments, 65 talents,
    Brume Profonde 1-20, mode Infini, défis du jour/semaine, 66 succès, encyclopédie, tutoriel, réglages complets, lanternes cosmétiques.
  - Réglages de difficulté : `B.CFG` en haut de `engine.js`. Dernières simulations (robot, 6 parties) : 1er biome battu
    en 1 à 7 expéditions, victoire finale entre la 38e et la 163e (médiane ~95), soit 4 à 11 h « robot » (~15 h estimées
    pour un humain). Dégâts des armes niveau 5 ramenés entre ~0,7× et ~1,5× de la moyenne (outil : boucle de mesure dans la session).
  - Captures : `brumeterre/captures/` (`avant/`, `apres/`, `avant-apres.jpg`).
  - Révision du 24/11 (voir `brumeterre/AUDIT.md`) : copie v1.0 dans `brumeterre/versions/brumeterre-v1.0.zip`.
    Corrigé : reprise en plein combat (l'état d'avant le combat est restauré), choix de pouvoir perdu si l'appli se ferme,
    révélation des salles mystère, boss rééquilibrés (Yéti, Crapaud-Roi, Chevalier, boss final) + « Fureur » après 2 min 30.
    Ajouté : 8 particularités de salle (pastille sur la carte + légende « ? »), impact des coups (hitstop, éclatement),
    annonces Carnage/Massacre/Apocalypse, cadeau du jour (série de 7), maîtrise des héros (niv. 3/6/10), 6 événements (24),
    3 succès (69), ambiances sonores par biome, 2 mélodies par musique, confettis, décompte des gains, Rejouer direct,
    comparaison d'objets à la forge, jardin plus clair, titre et carte illustrés, fond animé ralenti derrière les menus.
    Les anciennes sauvegardes restent compatibles (testé).
  - Reste / idées : traduction anglaise partielle (menus seulement), tester sur un vrai téléphone (fluidité, taille des boutons),
    affiner l'équilibrage avec les retours réels.

- `dernier-rempart/` : FPS zombies en 3D (Three.js), un seul fichier `index.html` (~6,5 Mo).
  Code source, modèles et outils dans `dernier-rempart/source/` (`npm install` puis `node tools/build.mjs`,
  copier `dist/DernierRempart-local.html` vers `../index.html`).
  - Fait : 7 zones, 17 armes, atouts, courant à rétablir, mode test, commandes tactiles
    (joystick, visée au doigt, aide à la visée, bouton ACTION qui s'allume), attente en vertical.
  - Démarche des zombies refaite en code (pas besoin de Blender) : dos voûté (il penchait en arrière avant),
    boiterie, petits pas traînants pour les lents, bras tendus / un bras / bras ballants selon le zombie,
    tête penchée avec des à-coups, élan quand ils frappent, recul sous les gros tirs.
    Outil pour filmer la démarche : `source/tools/t/gaitsheet.sh walk|jog|run`.
  - Morts variées (18/11) dans `source/src/deaths.js` : s'écroule (tir à la tête), tombe à genoux puis bascule,
    trébuche en avant, projeté en arrière (gros dégâts), tourne sur lui-même, envolé par une explosion,
    se débat en brûlant, s'assoit s'il est contre un mur. Le corps se pose toujours sur le sol.
    Sons : chute du corps, craquement à la tête, râles différents selon la mort.
    Outil pour filmer : `source/tools/t/deathsheet.sh back,knees,...`.
  - Sang projeté sur les murs derrière un zombie touché (il coule un peu). Tir dans les jambes : le zombie
    plonge sur un genou puis repart.
  - Renversé sans mourir (fusil à pompe de près, explosion, coup de crosse) : il tombe en arrière ou en avant,
    reste au sol un instant puis se relève (`knockB` / `knockF` dans `deaths.js`, test `tools/t/knock.js`).
  - Dehors : éclairs visibles dans le ciel, flaques qui reflètent les lumières (cour et cimetière).
    Ambiance sonore : corbeaux, chien qui hurle au loin, cloche du village, cri lointain, bruit de verre.
  - Bug connu de l'outil de test (déjà là avant) : `tools/t/all.js` finit par une attente trop longue
    de l'écran de fin ; tous les contrôles avant passent.
  - Testé sur téléphone par l'utilisateur : jouable mais plus dur. Le jeu vise surtout le PC
    (clavier + souris) ; le téléphone reste un bonus.
  - Idées : améliorer les armes (sensations de tir, recul, nouvelles armes), détailler la crypte et le cimetière.
  - Plus tard : un vrai « mode téléphone » (aide à la visée plus forte, tir automatique sous le viseur,
    zombies un peu plus lents et moins nombreux).
- `bitcoin-a-la-benne/` : passé en **3D** le 18-19/11 (Three.js, low poly). `jeu.html` = version 3D (fichier unique,
  marche hors ligne). Ancienne version 2D gardée : `jeu-2d.html` (lien sur la page d'accueil).
  - Source : `source/` (`npm install`, puis `node tools/build.mjs` → écrit `../jeu.html`). Fichiers : `data.js` (données),
    `core.js` (toute la logique, sans affichage), `render.js` (3D), `models.js` (modèles en code), `ui.js`, `main.js`, `audio.js`.
  - Simulation d'équilibrage : `node tools/sim.mjs 2 3` (robot qui joue avec le vrai moteur) → fin en ~60-80 min.
  - Fait : 7 quartiers (588 tas à couches, qui rétrécissent, déchets 3D qui s'envolent), objets à ramasser (56 + rareté
    qui brille, rayon de lumière pour les légendaires), gros objets à porter / pousser / lancer (télé, frigo, machine, moto,
    statue, coffre-fort), contenants à fouiller (poubelle, valise, armoire, coffre de voiture), coffre-fort avec mini-jeu,
    objets cassés + mini-jeu de réparation, outils (pelle 4 paliers, détecteur + trésors enfouis, aimant, aspirateur,
    grue, pelleteuse, drone), camion, 6 employés animés, arbre de compétences (4 branches × 7, ultimes : Séisme, Hercule,
    Loup de la Benne, MacGyver + robot R0B0), XP/niveaux, album avec bonus de séries, commande de Josiane, combo, bonus de
    nuit, cycle jour/nuit (7 min), lampadaires, mouettes, mouches, fumée, vue 3e / 1re personne, ZQSD + souris,
    qualité basse/moyenne/haute/auto (baisse auto si ça rame), sauvegarde/hors ligne/export/prestige.
  - 19/11 : personnages et accessoires refaits plus détaillés (`source/src/chars.js`) : visages, mains, coudes et genoux
    animés, vêtements (capuche, ceinture, baskets…), outils, brouette, chien, gros objets et contenants arrondis.
    Robot employé = modèle animé CC0 « RobotExpressive » (Quaternius, via le dépôt three.js) dans `source/assets/`.
    Kenney / OpenGameArt / Quaternius restent inaccessibles depuis l'environnement (seul GitHub l'est).
  - 19/11 (suite) : vrais modèles 3D gratuits (CC0) trouvés sur GitHub et intégrés (`source/src/kaykit.js`) :
    personnages animés KayKit (Kévin = capuche bleue, Josiane, Gégé, stagiaire, ferrailleuse ; 12 animations gardées),
    camion et moto de Kenney. Les anciens personnages dessinés en code restent en secours. Jeu ≈ 3,3 Mo.
    Banc d'essai des poses : `npx esbuild tools/bench-entry.js --bundle --loader:.glb=binary`.
  - 19/11 (fin) : décor et déchets avec des objets gratuits KayKit (ville, meubles, restaurant, Halloween ; CC0) :
    cartons, caisses, sacs, frigo, chaises, livres, pots… dans les tas, épaves de voitures, lampadaires, sapins d'automne,
    arbres morts, buissons, bennes, ville au bout de la route. Conversion : `node tools/props.mjs` (liste dans
    `tools/props-list.json`, packs clonés dans /home/user/kaykit-game-assets) → `assets/props.bin`, chargé par `src/props.js`.
    Plus de triangles qu'avant (+5 à +20 % selon la vue) : surveiller la fluidité sur téléphone.
  - Bug corrigé (19/11) : Kévin restait bloqué en mode « pousser » un gros objet si le trajet vers Josiane était
    coupé (autre ordre, tas qui réapparaît) → il ne répondait plus. Maintenant il reprend la route ou Josiane rachète
    l'objet directement. Test : scratchpad push.js (pousse + coupure + chemin bloqué).
  - 19/11 : 5 nouveaux gros objets (micro-ondes, lampadaire, fauteuil, commode, canapé ; modèles KayKit) → 11 dans la
    série « Gros objets ». Josiane applaudit à chaque vente, Kévin fouille les contenants avec les mains et lance (ultime Hercule).
  - 19/11 : météo (core.js `WEATHERS`, render.js `updateWeather`, audio `ambience`) : pluie (chance +30 %, équipe −15 %),
    brouillard (prix +15 %), coups de vent (objets qui s'envolent vers Kévin). Toutes les 2 à 4 min, dure 70 à 120 s.
  - À tester sur un vrai téléphone (fluidité, taille des boutons, facilité à toucher les objets au sol).
  - Idées : sons plus riches, boutique de karma (refusée pour l'instant par l'utilisateur), objets à ramasser en modèles 3D.
- `errant/` : aventure dans le désert (le plus gros, ~310 Ko).
- `errant-3d/` : essai d'Errant avec personnages détaillés.
- `croissant/` : L'Empire du Croissant (clicker). Code de sauvegarde pour transférer une partie.
- `bastion-du-fanal/` : tower defense.
- `eclats/` : tir et esquive, améliorations permanentes.
- `singularite/` : jeu « Singularité ».
- `snake/` : snake simple.
- `roue-noel/` : roue du Père Noël secret (outil, pas un jeu). Depuis le 30/11 : plusieurs tirages (Famille, Amis…),
  barre en haut, stockage `roue-noel-v2` (l'ancien `roue-noel-v1` est repris comme « Tirage 1 »).
- `depenses-noel/` : dépenses de Noël partagées (outil, créé le 26/11/2026). Groupe de personnes, tickets pris en photo
  (réduite < 650 Ko, gardée dans IndexedDB), montant, payé par, partagé entre (tous ou certains), bilan par personne,
  remboursements (le moins de virements possible), envoi du bilan en texte, sauvegarde/import par fichier `.json`.
  - Synchro en ligne (26/11) : Firebase Firestore gratuit, `FIREBASE_CONFIG` en haut du script (projet Firebase
    `depenses-noel`, compte kyllox57300, offre gratuite Spark ; règles publiées le 26/11). Groupe = code `NOEL-XXXXXXXX` (lien `?g=CODE`).
    Données : `groups/<code>/people|tickets|photos/<id>`, la modif la plus récente gagne, même prénom = même personne
    (fusion `mergedInto`). Règles de sécurité : `depenses-noel/firestore.rules`. Test local avec l'émulateur : `?emu=8080`.
  - « Qui es-tu ? » (26/11) : chaque appareil choisit sa famille une fois (gardé sur l'appareil). On ne peut modifier/supprimer
    que ses tickets (payés ou ajoutés, champ `by`) ; les autres sont en lecture seule (🔒). « Tout effacer » visible seulement
    sur l'appareil qui a créé le groupe. Ce n'est pas une vraie sécurité (on peut choisir un autre nom), ça évite les erreurs.
  - Onglet Repas (26/11) : chaque famille note ce qu'elle apporte (apéro, entrée, plat, fromage, dessert, boissons, autre)
    + précision. Synchro dans `groups/<code>/dishes` (règle Firebase mise à jour), chacun ne modifie que ses plats,
    envoi de la liste en texte.
  - Plusieurs Noël (30/11) : bouton « 📍 nom ▾ » sous le titre. Chaque Noël = sa base locale (`depenses-noel` pour le 1er,
    `depenses-noel-<id>` ensuite) et son groupe. Liste dans localStorage `dn-spaces` / `dn-cur`. Un lien d'invitation
    d'un autre groupe crée un nouveau Noël (au lieu de quitter le groupe actuel) ; si le groupe est déjà là, on y va.
  - Onglet 🐷 Budget (30/11) : personnel, jamais envoyé en ligne (localStorage `dn-budget`). Budget total ; cadeaux/achats
    avec nombre (×3) et fourchette min–max par cadeau (l'appli propose combien viser, arrondi à 5 €, pour tenir le budget), « Acheté » = vrai prix ;
    repas de chaque Noël estimé (personnes × €/pers ÷ nb de familles), compté au max(estimation, part réelle) tant que
    « comptes finis » n'est pas coché. Ma part réelle lue dans la base locale de chaque Noël.
    Carte « 📋 Récap » en bas (cadeaux, repas, total prévu, budget, reste) + envoi en texte.
  - Argent reçu (24/12) : dans « Ajouter un ticket », choix « 💶 Argent reçu » (ex. des amis donnent 50 €). Enregistré comme un ticket
    au montant négatif, `payer` = celui qui a encaissé : le total et les parts baissent, et le bilan détaille dépenses − reçu.
  - Calculs vérifiés (24/12) : 60 000 cas au hasard comparés à un calcul séparé, aucune erreur (écart < 1 centime par personne).
    Alerte rouge dans le Bilan si un ticket dépend d'une personne retirée du groupe (`lostTickets`).
  - Virements faits (24/12) : bouton « ✅ C'est fait » (montant modifiable) et « Annuler » dans le Bilan. Enregistré dans `tickets` avec un id
    `vir-<de>-<à>-<n>` (payer = qui donne, split = [qui reçoit]) : hors total et hors parts, seul le solde bouge. Valident : celui qui
    donne, celui qui reçoit, ou l'appareil créateur du groupe. Un ticket ajouté après → le reste dû est recalculé.
  - Idées : lecture auto du montant sur la photo.

## À faire

- Pulls Moches : retours de l'utilisateur après la soirée du 24/12.
- Tintamare : retours de l'utilisateur après essai sur téléphone.
- Brumeterre : retours de l'utilisateur après test sur téléphone.
