# MORNING — le minimum pour publier (mis à jour le 2026-12-13)

**Objectif de la nuit** : les trois jeux sont au point où il ne reste que des gestes de console et de compte. Tout ce qui se
vérifie sans compte l'est : `node tools/preflight-release.mjs` → aujourd'hui **160 vert, 2 rouge** (les deux rouges = ton nom et ton
e-mail dans `apps/publisher.json`), le reste est « à vérifier côté console ». Rien n'a été poussé : relis `git log origin/main..HEAD`, puis pousse.

Ordre pensé pour **les délais longs d'abord** (test fermé 14 j, Steam 30 j). Les cases 1 à 3 se font dans la première heure ;
ensuite tu attends, et tout le reste se fait pendant l'attente.

## 0. Décisions à trancher en 2 minutes (recommandation en gras)
- [ ] **Prix** — garde ceux de `apps/PRICING.md` : Block Quarry gratuit + « Supprimer les pubs » 2,99 € · Nova Foundry gratuit + « Eternal Engine » 3,99 € ·
      Synth Horde **payant 2,99 € mobile / 4,99 US$ Steam** · Steam BQ 2,99 / NF 3,99 US$. Pourquoi : Synth Horde a le plus de contenu (3 mondes, 15 armes, 9 héros) donc le haut de la
      fourchette sur Steam ; 2,99 € sur mobile est le prix courant des survivors premium ; les achats des deux gratuits restent au niveau « sans pub » habituel. Les prix se changent à tout moment
      sans nouvelle version : ne perds pas de temps ici. Option : remise de lancement Steam de 10 % (Steamworks → Prix), à décider le jour J.
- [ ] **Démo web de Synth Horde** — **laisse éteinte aujourd'hui, allume le jour où la page Steam ou Play de Synth Horde est publique.** Pourquoi : une démo sans lien d'achat ne convertit rien, alors qu'un
      site gratuit qui offre le jeu entier concurrence la version payante. Le jour J : dans `js/web-config.js`, mets `synthHordeDemo: true` et `fullGameUrl: 'https://store.steampowered.com/app/<SH_STEAM_APPID>/'`
      (une seule ligne chacune ; les 2 positions sont testées : `node tools/demo-smoke.mjs`). Les apps ne sont pas touchées.
- [ ] **Statut** — **inscris-toi en micro-entrepreneur avant le premier paiement** (gratuit, en ligne : https://formalites.entreprises.gouv.fr/ ). Vendre des applis te rend « professionnel » au sens du DSA :
      Google, Apple et Steam affichent ton nom, adresse et e-mail aux clients européens. Si tu ne veux pas montrer ton adresse perso : domiciliation commerciale (quelques €/mois). Un comptable ou le SIE
      confirmera le régime (micro-BNC vs micro-BIC) : c'est la seule partie que je ne tranche pas.

## 1. Comptes, dans cet ordre (ils déclenchent les délais) — ~1 h de formulaires
- [ ] **Steamworks** (~30 min + attente) — https://partner.steamgames.com/ → agreement, **W-8BEN** (traité France–US : retenue 0 %), banque, identité. Puis **crée les 3 applis et paie 3 × 100 US$ le même jour** :
      l'horloge de **30 jours** démarre au premier paiement, la page « Bientôt disponible » doit rester **≥ 2 semaines**. Note les 3 App ID.
- [ ] **Google Play Console** (~30 min + vérification) — https://play.google.com/console/signup → compte **Personnel**, 25 US$, identité + appareil Android réel. **Test fermé obligatoire : 12 testeurs, 14 jours, par appli**
      (les mêmes 12 personnes peuvent tester les trois ; confirme le chiffre dans la console, la règle a déjà bougé). Crée le profil de paiement (banque).
- [ ] **AdMob** (~20 min) — https://admob.google.com/ → deux applis Android « Block Quarry » et « Nova Foundry » (pas Synth Horde : sans pub), unités **Rewarded** (les deux) + **Interstitial** (Block Quarry seulement),
      message RGPD publié (*Privacy & messaging*).
- [ ] **E-mail et nom d'éditeur** : écris-les dans `apps/publisher.json` (seul endroit « À FOURNIR ») ; ajoute l'e-mail dans la section *Contact* de `privacy.html` (EN + FR). Le contrôle repasse au vert.
- [ ] Apple (**plus tard**, ~48 h d'inscription) — https://developer.apple.com/programs/enroll (99 US$/an), puis *Small Business Program* (15 %). Guide : `apps/IOS.md`.

## 2. GitHub — secrets et variables (~10 min) — https://github.com/flocautank/playtoon/settings/secrets/actions
Secrets : `UPLOAD_KEYSTORE_BASE64`, `UPLOAD_KEYSTORE_PASSWORD`, `UPLOAD_KEY_ALIAS`, `UPLOAD_KEY_PASSWORD` (la clé d'envoi déjà générée pour toi : `block-quarry-upload.jks` + `SECRETS-a-copier.txt`, une clé pour les 3 applis) ;
plus tard `STEAM_USERNAME`, `STEAM_CONFIG_VDF` (`apps/desktop/STEAM.md` §6), `APPSTORE_API_KEY_ID`, `APPSTORE_API_ISSUER_ID`, `APPSTORE_API_KEY_P8_BASE64`.
Variables (onglet *Variables*, valeur = l'identifiant copié, sans espace) :
| Variable | Valeur |
|---|---|
| `BQ_ADMOB_APP_ID` · `BQ_ADMOB_REWARDED_ID` · `BQ_ADMOB_INTERSTITIAL_ID` | AdMob, Block Quarry (`ca-app-pub-…~…` puis `…/…`) |
| `NF_ADMOB_APP_ID` · `NF_ADMOB_REWARDED_ID` · `NF_ADMOB_INTERSTITIAL_ID` | AdMob, Nova Foundry (l'interstitiel : répète la valeur Rewarded, il est inutilisé) |
| `BQ_STEAM_APPID` · `NF_STEAM_APPID` · `SH_STEAM_APPID` | les 3 App ID Steam |
Tant qu'elles manquent, les builds utilisent les pubs de **test** de Google (sans danger, ne rapportent rien). Les variables de classements viennent à l'étape 5.

## 3. Lancer les tests fermés Play (le plus long : 14 jours) — ~1 h par appli, à faire en parallèle
- [ ] Actions → **Android** → *Run workflow*. Télécharge les 3 artefacts `…-release-aab` (AAB signés).
- [ ] Console → *Créer l'application* (une par jeu, **Jeu**, langue par défaut anglais US) :
      | | Block Quarry | Nova Foundry | Synth Horde |
      |---|---|---|---|
      | Nom (≤ 30) | `Block Quarry: Gem Block Puzzle` | `Nova Foundry: Idle Clicker` | `Synth Horde: Neon Survivor` |
      | Paquet | `io.github.flocautank.blockquarry` | `io.github.flocautank.novafoundry` | `io.github.flocautank.synthhorde` |
      | Modèle | gratuit, avec pubs | gratuit, avec pubs | **payant 2,99 €** + *Protection automatique* |
      | Produit intégré | `remove_ads` (2,99 €) | `eternal_boost` (3,99 €) | aucun |
      | Catégorie | Jeux → Puzzle | Jeux → Simulation | Jeux → Action |
      | Public cible | 13+ (pas moins : évite le programme Familles) | 13+ | 13+ |
- [ ] Textes à coller : `apps/<jeu>/store/listing.md` (EN puis *Ajouter une traduction* FR ; titres, descriptions courte et longue, déjà dans les limites : contrôlé). Visuels : `apps/<jeu>/assets/play-icon-512.png`,
      `feature-graphic.png`, captures `apps/<jeu>/store/screenshots/en/` et `fr/`. Formulaires *Contenu de l'appli* : réponses prêtes dans `apps/<jeu>/store/data-safety.md` (annonces : oui/oui/**non**).
- [ ] **Test interne** puis **test fermé** : envoie l'AAB, ajoute **12 testeurs** (groupe Google ou e-mails), envoie-leur le lien d'adhésion. Ils doivent rester inscrits **14 jours** : note la date de fin de chacun.
- [ ] **Licence de test** (Paramètres → Tests de licence) : ton e-mail, pour acheter `remove_ads` / `eternal_boost` gratuitement.

## 4. Steam — dès les App ID (~1 h 30 par jeu)
- [ ] Depots **App ID +1 Windows, +2 Linux, +3 macOS**, options de lancement, Steam Cloud : tableaux à recopier dans `apps/desktop/STEAM.md` §3 à §5.
- [ ] **Succès** (nouveau, ~30 min par jeu) : Steamworks → *Statistiques et succès* → crée les lignes de `apps/desktop/steam/<jeu>/achievements.md` (29 / 30 / 29 succès ; **API Name exact**, textes EN + FR) avec les icônes
      `art/achievement-unlocked-256.png` et `achievement-locked-256.png`, puis *Publier*. Les jeux les débloquent seuls (aucun achat, aucune pub requise).
- [ ] Page boutique : `apps/desktop/steam/<jeu>/store.md` (textes EN + FR, tags, configuration requise) + `art/` (tailles Steamworks 2025 : header 920×430, petite 462×174, principale 1232×706, verticale 748×896) + `screenshots/`.
      Prix : BQ 2,99 / NF 3,99 / **SH 4,99 US$**. Cocher *Cloud*, *Classements* (BQ, SH) et *Succès* (les trois). Entrée *Steam Deck* : Synth Horde → modèle *Gamepad*, BQ et NF → *Souris seule*.
- [ ] Actions → **Desktop** → *steam_upload* (branche `beta`) ; essaie le jeu depuis Steam, mets le build sur `default`, **soumets la page puis le build** (3 à 5 jours ouvrés chacun), publie *Bientôt disponible*.
- [ ] Date de sortie : **≥ 30 jours après le premier paiement** et **≥ 2 semaines** de page publique.

## 5. Classements Play Jeux (BQ, SH) — après la création de l'appli Play (~20 min par jeu)
Console → appli → *Services de jeux Play* → configuration → crée les classements (détails pas à pas : `apps/RELEASE-GUIDE.md` → *Classements*). Valeurs exactes :
| Jeu | Nom EN / FR | Variable GitHub | Format | Min – Max | Période |
|---|---|---|---|---|---|
| BQ | Daily challenge / Défi du jour | `BQ_PLAY_LB_DAILY` | numérique | 1 – 1 000 000 | quotidien |
| BQ | Classic record / Record Classique | `BQ_PLAY_LB_CLASSIC` | numérique | 1 – 10 000 000 | permanent |
| BQ | Time Attack record / Record Chrono | `BQ_PLAY_LB_CHRONO` | numérique | 1 – 1 000 000 | permanent |
| SH | Daily challenge / Défi du jour | `SH_PLAY_LB_DAILY` | numérique | 1 – 200 000 | quotidien |
| SH | Best survival / Meilleure survie | `SH_PLAY_LB_SURVIVAL` | **durée** | 1 s – 24 h (Play : 1 000 – 86 400 000 ms) | permanent |
+ `BQ_PLAY_GAMES_APP_ID` et `SH_PLAY_GAMES_APP_ID` (≈ 12 chiffres, en haut de la page de configuration). Valeur de chaque variable = l'ID `CgkI…` copié. Puis relance *Android*.
Après activation : mets à jour la fiche *Sécurité des données* (section *Leaderboards* de `data-safety.md`) et garde les lignes « classements » des fiches.

## 6. Pendant les 14 jours d'attente (aucun délai ne dépend de ça)
- [ ] Teste sur ton téléphone l'APK `…-debug-apk` : pubs de test, consentement RGPD, achat test ; sur PC le build `desktop-windows` (manette pour Synth Horde). Si tu as un Steam Deck : Synth Horde.
- [ ] Génère des clips de boutique : `node tools/store-clip.mjs` → `tools/clips/<jeu>.mp4` / `.gif` (à relire avant de publier ; à mettre sur YouTube pour le lien Play).
- [ ] Jour 14 : Console → *Demander l'accès à la production* (réponds aux questions sur le test), puis déploie à 20 % → 100 %.
- [ ] Avant chaque envoi : `node tools/preflight-release.mjs` (doit finir sans rouge) ; `--strict` fait aussi échouer sur l'orange.

## Ce qui a été fait cette nuit (pour mémoire)
Succès Steam (3 jeux) · démo web derrière un interrupteur (éteinte) · partage du défi du jour de Synth Horde et retrait du lien du site dans l'appli Block Quarry · fiches de boutique remises à jour (150 niveaux, 126 succès, 73 quêtes…) ·
contrôle avant publication · outil de clips · `docs/NEXT-LEVEL.md` (axes suivants). Détail des commandes lancées : rapport de la session.
