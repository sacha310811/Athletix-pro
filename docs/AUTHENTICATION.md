# Authentification ATHLETIX PRO

## État actuel

La page `auth.html` utilise Supabase Auth pour l'inscription par e-mail et mot de passe, la connexion, la confirmation d'adresse e-mail et la demande de réinitialisation du mot de passe.

- Page de compte : `auth.html`
- Logique navigateur : `auth.js`
- SDK : `@supabase/supabase-js@2.120.1`, version épinglée via CDN.
- Le navigateur utilise uniquement la clé **publishable** du projet. Aucune clé `service_role` ou clé secrète n'est intégrée au dépôt.
- Les mots de passe sont transmis directement à Supabase Auth ; ATHLETIX PRO ne les enregistre pas.
- La date de naissance est contrôlée pour appliquer le seuil déclaré de 13 ans, mais n'est pas enregistrée dans le profil ni dans les métadonnées Auth.
- Le nom affiché est stocké comme métadonnée Auth ; il ne doit jamais être utilisé pour autoriser l'accès aux données.
- La page de compte n'est pas encore reliée à l'entrée de l'application principale. Cette intégration reste à faire.

## Configuration Supabase à terminer dans le tableau de bord

Dans **Authentication → URL Configuration** du projet ATHLETIX-PRO :

1. Site URL : `https://sacha310811.github.io/Athletix-pro/`
2. Ajouter aux Redirect URLs :
   - `https://sacha310811.github.io/Athletix-pro/auth.html`
   - `https://sacha310811.github.io/Athletix-pro/auth.html?confirmed=1`
   - `https://sacha310811.github.io/Athletix-pro/auth.html?recovery=1`

Conserver la confirmation d'e-mail activée. Ne pas activer la confirmation automatique des comptes.

## Limites importantes avant une ouverture publique

La date de naissance saisie par une personne est une déclaration, pas une preuve d'âge. Il faut définir une méthode d'assurance de l'âge proportionnée et respectueuse de la vie privée, et valider les obligations applicables aux mineurs en Belgique/UE avant d'ouvrir l'inscription au public.

Le SMTP par défaut de Supabase peut être limité pour des tests. Avant une diffusion réelle, configurer et tester un fournisseur SMTP adapté.

L'application principale n'est pas encore verrouillée derrière une session. Ne pas considérer cette page comme une mise en production complète : l'étape suivante sera de protéger l'accès à l'app, puis de lier chaque donnée à l'identifiant Auth avec les politiques RLS déjà créées.

## Sécurité

- Ne jamais ajouter une clé `service_role` ou une clé secrète au code client.
- La clé publishable est destinée à être visible dans le navigateur ; la sécurité des données repose aussi sur les politiques RLS.
- Les métadonnées modifiables par l'utilisateur ne doivent jamais servir de preuve d'âge, de rôle ou de permission.
- Les politiques RLS doivent continuer à limiter chaque ligne à `auth.uid()`.
