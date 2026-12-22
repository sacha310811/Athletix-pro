# ATHLETIX PRO — préparation Google Play (sans publication)

## État et règle de publication
- Projet concerné : ATHLETIX PRO uniquement.
- Branche de travail : `dev/navigation-unifiee`.
- ATHLETIX 7.20 reste séparée et ne doit pas être modifiée.
- Cette préparation ne publie rien sur Google Play et ne rend pas l'application publique.
- Aucun compte développeur payant, aucune clé de signature et aucun paiement ne sont créés à cette étape.

## Identité Android actuelle
- Nom : ATHLETIX PRO
- Identifiant Android (applicationId) : `com.sacha310811.athletixpro`
- Technologie : Capacitor 8
- Niveau Android cible prévu : API 36 (Android 16)
- Répertoire web natif : `www`
- Projet Android natif : généré temporairement par la CI avec `npx cap add android`.

L'identifiant d'application devient une identité durable sur Google Play. Il faudra le confirmer avant la première publication et ne plus le changer ensuite.

## Préparation automatisée
Le workflow GitHub Actions :
1. valide les sources ;
2. installe Capacitor 8 avec Node.js 22 ;
3. copie dans `www` l'application complète, y compris les pages d'authentification et tous les modules ES locaux ;
4. vérifie la présence des fichiers indispensables ;
5. génère le projet Android ;
6. construit un APK debug pour les essais sur appareil ;
7. construit un Android App Bundle release non signé (`.aab`) comme artefact de préparation.

Les artefacts sont temporaires et privés dans GitHub Actions. Ils ne constituent pas une publication.

## Signature — étape ultérieure
Google Play exige un App Bundle signé pour l'envoi. Le fichier `.aab` produit à ce stade est volontairement non signé.
- Créer une clé de téléversement uniquement au moment opportun, avec l'accord et l'aide d'un adulte responsable.
- Conserver le fichier de clé et ses mots de passe hors du dépôt Git.
- Ne jamais écrire une clé privée, un mot de passe ou un secret dans le code ou les journaux CI.
- Configurer la signature release de manière sécurisée avant toute soumission.

## Compte Google Play et âge
Google exige que le titulaire du compte développeur ait au moins 18 ans. Le compte doit donc, le moment venu, être créé et détenu par un adulte responsable qui accepte d'en assumer la responsabilité. Ne pas créer de compte au nom d'un mineur ni contourner cette règle.

Pour les nouveaux comptes développeur personnels concernés par la règle Google, la mise en production exige un test fermé avec au moins 12 testeurs inscrits sans interruption pendant 14 jours, puis une demande d'accès à la production.

## Éléments à finaliser avant une éventuelle soumission
- Vérifier les exigences Google Play en vigueur au moment de la soumission. Depuis le 31 août 2026, les nouvelles applications Android doivent cibler API 36 ou supérieur.
- Tester connexion, inscription, récupération de compte, navigation, notifications, stockage, reprise hors ligne et comportement après mise à jour sur plusieurs appareils Android.
- Définir les icônes Android adaptatives et l'icône de fiche Play en PNG 512 × 512.
- Préparer captures d'écran réelles, description courte et longue, catégorie et coordonnées de support.
- Publier une politique de confidentialité accessible et vérifier les pratiques de collecte/partage de données.
- Compléter la section Sécurité des données, classification du contenu, public cible et déclaration des annonces.
- Vérifier les règles Google applicables aux abonnements et paiements avant d'activer ATHLETIX PREMIUM.
- Vérifier les droits/licences des images, illustrations et contenus embarqués.

## À ne pas faire à ce stade
- Ne pas créer de release publique.
- Ne pas envoyer l'application à l'examen Google.
- Ne pas fusionner la branche de développement dans `main`.
- Ne pas créer ou téléverser de clé de signature.
- Ne pas activer de paiement réel.
