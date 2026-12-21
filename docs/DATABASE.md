# Base de données ATHLETIX PRO

## Projet Supabase
- Projet : ATHLETIX-PRO
- Région : `eu-central-1` (Francfort, Union européenne)
- Offre à la création : Free
- Identifiant du projet : `hvwrclmmytxhgasypncx`

Aucun secret Supabase n'est stocké dans ce dépôt. La clé `service_role` ne doit jamais être intégrée au navigateur ou à l'application.

## Tables initiales

### `profiles`
Profil général associé à un compte Supabase Auth.
- `user_id` : identifiant du compte, clé primaire.
- `display_name` : nom d'affichage facultatif.
- `onboarding_completed` : état de l'accueil initial.
- `preferences` : préférences non sensibles au format JSON.

La date de naissance n'est pas stockée dans cette table.

### `user_sports`
Un enregistrement par sport choisi par l'utilisateur.
- Sport principal, discipline, poste et niveau d'expérience.
- Objectifs, équipement et disponibilités.
- Un seul sport principal autorisé par compte.

### `training_sessions`
Historique des séances de l'utilisateur, avec les informations générales et un champ JSON pour les données propres au sport.

### `training_session_entries`
Éléments d'une séance (exercices, ateliers ou autres entrées propres au sport). La relation composite garantit que l'entrée appartient à une séance du même utilisateur.

## Sécurité appliquée
- RLS activée sur les quatre tables.
- Quatre politiques par table : lecture, création, modification et suppression des propres lignes.
- Les politiques utilisent `auth.uid()` côté base de données.
- Aucun accès accordé au rôle `anon`.
- Les clés publiques ne remplacent jamais les politiques RLS.
- Les mots de passe restent gérés par Supabase Auth ; ils ne sont pas stockés dans ces tables.

## Vérification initiale
Le 21 décembre 2026 :
- Les quatre tables ont été retrouvées dans le schéma `public`.
- RLS est activée sur chacune.
- Quatre politiques existent sur chacune.
- Le contrôle Supabase des problèmes de sécurité, performance et santé n'a retourné aucun problème de niveau avertissement ou critique.

## Étape suivante
Connecter l'application ATHLETIX PRO à Supabase avec une clé publishable, puis mettre en place l'inscription, la connexion, la confirmation d'adresse e-mail et la récupération de compte. Les règles d'âge et les obligations applicables aux mineurs devront être correctement traitées avant toute ouverture publique de l'inscription.
