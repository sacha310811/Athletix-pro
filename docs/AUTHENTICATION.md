# Authentification ATHLETIX PRO

## État vérifié

La page `auth.html` utilise Supabase Auth pour l'inscription par e-mail et mot de passe, la connexion, la confirmation d'adresse e-mail et la demande de réinitialisation du mot de passe.

- Page de compte : `auth.html`
- Logique navigateur : `auth.js`
- SDK : `@supabase/supabase-js@2.120.1`, chargé depuis jsDelivr.
- Le navigateur utilise uniquement la clé publishable du projet. Aucune clé `service_role` ou clé secrète n'est intégrée au dépôt.
- Les mots de passe sont traités par Supabase Auth ; ATHLETIX PRO ne les enregistre pas dans ses propres tables.
- La date de naissance est contrôlée pour appliquer le seuil déclaré de 13 ans, mais le code d'inscription ne l'enregistre pas dans le profil ni dans les métadonnées Auth. Cette déclaration n'est pas une preuve d'âge.
- Le nom affiché est stocké comme métadonnée Auth et dans le profil applicatif ; les métadonnées modifiables par l'utilisateur ne doivent jamais servir à autoriser l'accès aux données.

## Protection de l'application principale

Le module `src/modules/profile/onboarding.js`, chargé par `index.html`, vérifie la session avec `supabase.auth.getUser()`. En l'absence d'un utilisateur connecté, il redirige vers `auth.html`. Les données de profil et de sports sont ensuite chargées avec des requêtes filtrées par l'identifiant de l'utilisateur.

Cette protection côté interface complète les politiques RLS de la base. Elle ne les remplace pas : chaque table exposée doit conserver ses politiques d'accès par propriétaire.

## Configuration Supabase à terminer dans le tableau de bord

Dans **Authentication → URL Configuration** du projet ATHLETIX-PRO, vérifier les URL autorisées correspondant au domaine réellement utilisé pour la version publiée, notamment :

- `https://sacha310811.github.io/Athletix-pro/auth.html`
- `https://sacha310811.github.io/Athletix-pro/auth.html?confirmed=1`
- `https://sacha310811.github.io/Athletix-pro/auth.html?recovery=1`

Conserver la confirmation d'e-mail activée. Ne pas activer la confirmation automatique des comptes sans décision explicite et tests adaptés.

## Limites importantes avant une ouverture publique

- La date de naissance saisie par une personne est une déclaration, pas une preuve d'âge. Il faut définir une méthode d'assurance de l'âge proportionnée et respectueuse de la vie privée, et valider les obligations applicables aux mineurs en Belgique/UE avant d'ouvrir l'inscription au public.
- Le SMTP par défaut de Supabase peut être limité pour des tests. Avant une diffusion réelle, configurer et tester un fournisseur SMTP adapté.
- La suppression de compte n'est pas encore proposée dans les paramètres. Elle doit être construite et testée côté application et via une ressource web externe avant une soumission Google Play.
- L'inventaire des données est documenté séparément dans `docs/privacy-data-inventory.md`. Il doit être complété et validé par le responsable du produit avant de rédiger la politique de confidentialité et la déclaration Data safety.

## Sécurité

- Ne jamais ajouter une clé `service_role` ou une clé secrète au code client.
- La clé publishable est destinée à être visible dans le navigateur ; la sécurité des données repose aussi sur les politiques RLS.
- Les métadonnées modifiables par l'utilisateur ne doivent jamais servir de preuve d'âge, de rôle ou de permission.
- Les politiques RLS doivent continuer à limiter chaque ligne à `auth.uid()`.
- La suppression d'un utilisateur Auth doit être exécutée côté serveur avec une identité vérifiée ; ne jamais confier une clé privilégiée au client.
