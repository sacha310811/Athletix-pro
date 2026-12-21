# Authentification ATHLETIX PRO — règles de base

Ce dossier prépare l'intégration future d'une authentification gérée par Supabase Auth.

## Règles à respecter

- L'inscription est refusée si la personne a moins de 13 ans selon la date de naissance déclarée.
- Les profils 13–17 ans et 18+ sont distingués afin de pouvoir appliquer des parcours et protections adaptés.
- La date de naissance ne doit pas être copiée dans le profil sportif ni conservée par ce module de décision.
- La vérification de date déclarée n'est pas, à elle seule, une preuve d'âge. Une méthode proportionnée et respectueuse de la vie privée devra être étudiée avant la mise en production.
- Supabase Auth doit gérer les mots de passe, les sessions, la confirmation d'adresse e-mail et la réinitialisation. ATHLETIX PRO ne doit jamais enregistrer un mot de passe en clair.
- La clé Supabase `service_role` ne doit jamais être intégrée à l'application ou au navigateur.
- Les données privées devront être protégées par des politiques RLS, avec un accès limité au compte concerné.
- Ne pas supposer qu'un utilisateur mineur est dispensé de toute autorisation ou obligation légale : les règles applicables devront être vérifiées avant publication.

## Limite actuelle

Le module `registration-policy.mjs` vérifie uniquement la cohérence de la date déclarée et le seuil de 13 ans. Il ne crée pas de compte, ne contacte aucun serveur et ne constitue pas un contrôle d'identité ou d'âge.
