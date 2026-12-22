# Architecture ATHLETIX PRO

## Objectif
Faire évoluer ATHLETIX PRO vers une application multi-utilisateur et multi-sport sans réécrire brutalement l'application actuelle.

## Règles de séparation
- Le dépôt `sacha310811/Athletix-pro` est le seul dépôt concerné par les changements PRO.
- Le dépôt personnel `sacha310811/Athletix` ne doit jamais être modifié par les développements PRO.
- Les données de chaque utilisateur seront isolées par identifiant utilisateur côté serveur (RLS Supabase), jamais uniquement par un identifiant fourni par le navigateur.
- Les données locales restent un cache hors ligne ; la base distante deviendra la source de synchronisation après mise en place de l'authentification.

## Découpage cible
1. `core` : configuration, événements, stockage, synchronisation et gestion des erreurs.
2. `auth` : inscription, connexion, vérification e-mail, récupération et session.
3. `profile` : âge, préférences, objectifs et consentements.
4. `sports` : catalogue et modules indépendants par sport.
5. `training` : séances, exercices, calendrier et charge d'entraînement.
6. `records` : records personnels, mesures et progression.
7. `coach` : conseils adaptés au profil et aux activités déclarées.
8. `subscriptions` : droits Free / ATHLETIX+ et facturation.
9. `privacy` : export, suppression, rétention et préférences de confidentialité.

## Stratégie de migration
- Conserver l'interface actuelle fonctionnelle pendant la transition.
- Ajouter des fondations indépendantes et testées.
- Migrer une fonctionnalité à la fois vers les modules.
- Ne supprimer l'ancien code qu'après vérification fonctionnelle de son remplacement.
- Ne jamais faire dépendre la sécurité des contrôles de l'interface : les autorisations sont vérifiées côté serveur.

## Première fondation
- `src/core/storage.mjs` : adaptateur de stockage isolé par espace de noms.
- `src/core/module-registry.mjs` : registre qui valide et référence les modules.
- `src/modules/sports/catalog.mjs` : catalogue initial hockey, course et renforcement, avec ajout possible de sports personnalisés.


## Planification et historique des séances
- `training_programs` contient les modèles de programme actifs par sport.
- `planned_training_sessions` contient les occurrences datées générées à partir d'un programme. Elles restent séparées des séances réellement terminées.
- La fonction Postgres `complete_planned_training_session` réalise dans une transaction la création de l'entrée `training_sessions` et le passage de la séance planifiée à l'état terminée.
- Les séances prévues peuvent être reportées ou annulées sans effacer l'historique.
- Les durées de `training_sessions` sont stockées dans `duration_seconds`; l'interface les convertit en minutes.
- Toutes les tables exposées restent protégées par RLS et les politiques vérifient l'appartenance du compte.
