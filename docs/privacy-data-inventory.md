# ATHLETIX PRO — inventaire technique des données

> Document d'audit technique, pas une politique de confidentialité et pas un avis juridique. Inventaire établi à partir du code et du schéma Supabase inspectés le 24 décembre 2026. À revalider avant toute publication.

## 1. Compte et authentification

Le code utilise Supabase Auth pour :
- adresse e-mail du compte ;
- mot de passe, géré par Supabase Auth ;
- confirmation d'adresse e-mail et récupération du mot de passe ;
- métadonnée de nom affiché (`display_name`).

Le formulaire demande aussi une date de naissance pour appliquer un seuil déclaré de 13 ans. Le code d'inscription vérifié ne l'enregistre pas dans les métadonnées ni dans la table de profil. Cette saisie ne constitue pas une vérification d'âge.

## 2. Données applicatives présentes dans Supabase

Schéma `public` inspecté : les tables suivantes contiennent des données associées à un identifiant utilisateur.

| Table | Données observées dans le schéma |
|---|---|
| `profiles` | nom affiché, état de configuration initiale, préférences JSON, dates de création/modification |
| `user_sports` | sports choisis, sport principal, discipline, position, niveau d'expérience, objectifs, équipement, disponibilités |
| `training_programs` | sport, titre, objectif, niveau, calendrier, données détaillées du programme, statut |
| `planned_training_sessions` | sport, programme lié, date prévue, titre, objectif de séance, durée, statut, dates |
| `training_sessions` | sport, type, titre, date de séance, durée, notes libres, données détaillées JSON |
| `training_session_entries` | éléments d'une séance, type, nom, ordre et données détaillées JSON |

Les données JSON et les champs de notes libres peuvent contenir des informations que l'utilisateur choisit d'ajouter. Leur contenu réel dépend de l'usage de l'application.

Les politiques RLS inspectées sur ces tables limitent les opérations aux lignes appartenant à l'utilisateur authentifié. Les clés étrangères vers `auth.users(id)` utilisent `ON DELETE CASCADE` sur les tables de profil, sports, programmes, séances et séances planifiées ; les entrées de séance sont également liées en cascade à leur séance. La suppression Auth devrait donc supprimer les lignes applicatives liées, sous réserve d'un test contrôlé. Cela doit être revérifié après toute modification de schéma.

## 3. Données conservées localement dans le navigateur / WebView

Des clés localStorage ont été repérées dans le code principal :
- `athletix_pro_v2_sets`
- `athletix_pro_entries_v1`
- `athletix_pro_v2_sessions`
- `athletix_pro_v2_well`
- `athletix_pro_run_preferences_v1`
- `athletix_pro_session_reminders_v1`
- `athletix_pro_run_data_v1`

Elles correspondent à des données locales d'entraînement, d'entrées et de séances, de bien-être, de préférences de course, de rappels et de suivi de course. Leur contenu exact doit être confirmé par des tests de l'application avant de finaliser les déclarations de confidentialité.

## 4. Services et composants tiers identifiés dans le code

- **Supabase** : authentification et base de données hébergée.
- **jsDelivr** : distribution du module JavaScript Supabase utilisé par les pages d'authentification et de profil.
- **Capacitor Local Notifications** : programmation de notifications locales sur Android ; les notifications sont planifiées sur l'appareil.
- **Anatome API** : le code de carte anatomique appelle un service externe de génération d'images avec des paramètres de vue/couches anatomiques. Confirmer les conditions du fournisseur, la journalisation et les données de requête avant déclaration.
- **GitHub Pages** : hébergement statique prévu pour la version web liée au projet.

Aucun outil d'analyse publicitaire ou SDK publicitaire n'a été identifié dans les fichiers inspectés. Cela ne suffit pas à garantir l'absence de télémétrie indirecte dans tous les services tiers : à confirmer avec leurs paramètres et contrats.

## 5. Conservation, suppression et transferts — informations à obtenir

Les points suivants ne sont pas établis par le seul code et doivent être confirmés par le responsable du produit :
- durées de conservation appliquées par Supabase, l'hébergeur et le fournisseur d'images ;
- région et conditions de traitement des sous-traitants, y compris les transferts éventuels hors EEE ;
- journaux techniques et sauvegardes conservés par les fournisseurs ;
- adresse de contact pour les demandes de confidentialité ;
- traitement des copies locales sur d'autres appareils après suppression du compte ;
- durées de conservation exactes des sauvegardes fournisseur.

## 6. Blocages avant une politique de confidentialité et la déclaration Google Play

1. Finaliser l'inventaire des champs réellement remplis et des données libres/JSON.
2. Confirmer les sous-traitants, leurs conditions et les durées de conservation.
3. Le parcours de suppression est implémenté dans les paramètres de l'application et sur `delete-account.html`, avec une Edge Function Supabase authentifiée ; effectuer encore un test complet sur un compte de test contrôlé.
4. Définir et documenter le traitement des copies locales sur d'autres appareils et des sauvegardes gérées par les fournisseurs.
5. Confirmer les durées de conservation, les sous-traitants et leurs conditions.
6. Faire valider les mentions par le responsable du produit et, si nécessaire, un professionnel compétent en protection des données.
7. Remplir Google Play Data safety seulement après cette validation.

Ne pas publier ce document comme politique de confidentialité : il contient des notes d'audit et des éléments encore à confirmer.
