# ATHLETIX PRO — guide simple pour préparer Google Play

Ce guide explique les formalités officielles à faire avec le titulaire adulte du compte. Il ne faut pas créer un compte avec un âge inexact ni utiliser l'identité d'une autre personne sans son accord.

## 1. Comprendre qui peut être titulaire

Google exige que le titulaire d'un compte Play Console ait au moins 18 ans. Le titulaire vérifie son identité, accepte les conditions, assume les éventuels frais et reste responsable du compte et des publications.

- Guide officiel : https://support.google.com/googleplay/android-developer/answer/6112435
- Vérification d'identité et âge minimum : https://support.google.com/googleplay/android-developer/answer/13634888

Si aucun adulte autorisé n'est disponible, ne pas créer de compte développeur maintenant. Le développement peut continuer et la publication attendra.

## 2. Comprendre les formalités du compte

Google demande des coordonnées et des informations d'identité différentes selon le type de compte. Le titulaire adulte doit lire ces exigences avant de s'inscrire.

- Informations demandées : https://support.google.com/googleplay/android-developer/answer/13628312
- Choix entre compte personnel et organisation : https://support.google.com/googleplay/android-developer/answer/13634885

## 3. Comprendre la confidentialité

Avant la soumission, le responsable doit valider une politique de confidentialité exacte, disponible sur une page web publique et accessible depuis l'application. La déclaration « Sécurité des données » doit correspondre aux pratiques réelles et aux services tiers utilisés.

- Politique sur les données utilisateur : https://support.google.com/googleplay/android-developer/answer/10144311
- Comprendre la section Sécurité des données : https://support.google.com/googleplay/answer/11416267

Le document `docs/privacy-data-inventory.md` est un inventaire technique interne, pas une politique prête à publier. Les durées de conservation, les sous-traitants, les contacts et les copies locales sur d'autres appareils doivent encore être confirmés.

## 4. Comprendre la suppression de compte

Comme ATHLETIX PRO permet de créer un compte, Google exige un moyen de demander la suppression depuis l'application et depuis une page web externe. Le parcours de suppression a été ajouté dans la branche de développement, mais il doit encore être testé sur un compte de test contrôlé avant de pouvoir être déclaré conforme.

- Exigences de suppression : https://support.google.com/googleplay/android-developer/answer/13327111
- Règles générales sur les données : https://support.google.com/googleplay/android-developer/answer/10144311

## 5. Préparer les tests Google Play

Pour certains nouveaux comptes développeur personnels créés après le 13 novembre 2023, Google demande un test fermé avec au moins 12 testeurs inscrits sans interruption pendant 14 jours, puis une demande d'accès à la production. Le titulaire doit vérifier si cette règle s'applique à son compte.

- Guide officiel des tests : https://support.google.com/googleplay/android-developer/answer/14151465

## 6. Comprendre le fichier Android à envoyer

ATHLETIX PRO doit être préparée sous forme d'un Android App Bundle (AAB) de version release, signé avec une clé de téléversement. Google Play App Signing permet à Google de protéger la clé de signature de distribution. La clé privée ne doit jamais être envoyée dans le dépôt GitHub ni partagée dans une conversation.

- Play App Signing : https://support.google.com/googleplay/android-developer/answer/9842756

## 7. Préparer les images de la fiche

La fiche Play nécessite des visuels adaptés. Google décrit les formats et dimensions des captures d'écran dans son guide.

- Captures d'écran et visuels : https://support.google.com/googleplay/android-developer/answer/9866151

## 8. Ordre conseillé pour ATHLETIX PRO

1. Terminer les corrections et les validations automatiques.
2. Tester le parcours de suppression avec un compte de test contrôlé.
3. Tester l'application sur de vrais appareils Android.
4. Confirmer les informations de confidentialité et publier une politique validée.
5. Préparer les images, la description et les déclarations de la fiche.
6. Lorsque le titulaire adulte est prêt, suivre ses formalités Play Console et gérer la signature.
7. Réaliser le test fermé si Google l'exige, puis demander l'accès à la production.
8. Soumettre l'application à l'examen Google.

**Important :** ce guide est informatif. Il ne remplace pas la lecture des conditions Google par le titulaire du compte. Aucun compte n'a été créé et aucune application n'a été publiée.
