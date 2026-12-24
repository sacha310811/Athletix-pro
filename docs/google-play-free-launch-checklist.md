# ATHLETIX PRO — lancement Google Play gratuit (sans Premium)

## Périmètre de cette première version

- Produit : ATHLETIX PRO uniquement.
- Première publication envisagée : application gratuite, sans achats intégrés.
- ATHLETIX PREMIUM est reporté à une mise à jour ultérieure.
- Aucun paiement, abonnement, écran d'offre, bouton d'achat ou simulation Premium ne doit être visible dans la version gratuite.
- Le code de préparation Premium peut rester dans le dépôt, mais il ne doit pas être chargé ni accessible depuis l'interface gratuite.
- Ne pas modifier ATHLETIX 7.20.
- Ne pas publier, signer ni téléverser une version sans autorisation explicite.

## Modifications de lancement déjà préparées

- Retrait de l'entrée ATHLETIX PREMIUM du menu principal.
- Retrait de l'écran Premium du HTML livré à l'application.
- Retrait du chargement du module de simulation Premium.
- Conservation du code de préparation Premium dans le dépôt pour une future version.
- Ajout d'une validation automatique qui vérifie que l'écran, le lien et le module Premium restent absents de l'interface de lancement gratuite.

## État technique connu

- Application Android : Capacitor 8.
- Identifiant d'application prévu : `com.sacha310811.athletixpro` (à conserver après création de la fiche Play).
- Cible Android préparée : API 36 ; confirmer la valeur réelle dans l'AAB final.
- Le workflow construit un APK debug et un AAB release non signé.
- Un AAB non signé n'est pas prêt à être envoyé sur Google Play.
- Aucun test complet sur appareil physique n'a été confirmé.
- Aucun lancement public ni déploiement de production n'est autorisé par cette préparation.

## Bloqueurs obligatoires avant une soumission

### 1. Compte et responsabilité

- Le compte Play Console doit être détenu et géré par une personne adulte autorisée. Google exige que le titulaire ait au moins 18 ans.
- Les vérifications d'identité, les conditions développeur et les éventuels frais doivent être assumés par cet adulte.
- Pour un nouveau compte développeur personnel soumis aux règles de test, Google exige actuellement un test fermé avec au moins 12 testeurs inscrits sans interruption pendant 14 jours, puis une demande d'accès à la production.
- Ne pas créer de compte au nom d'un mineur ni contourner les règles d'âge.

### 2. Confidentialité et comptes — BLOQUANT

- Aucune politique de confidentialité publique dédiée à ATHLETIX PRO n'a été repérée dans le dépôt lors de cette préparation.
- Il faut rédiger et publier une politique exacte, qui décrit réellement les données collectées, leur usage, les services tiers (dont Supabase et les SDK), leur conservation, leur suppression et un contact de confidentialité.
- L'application permet de créer un compte. Le code actuel comporte une déconnexion, mais aucun parcours de suppression de compte n'a été identifié dans l'interface ni dans le client.
- Google Play exige une suppression de compte et des données accessible dans l'application et via une ressource web externe. Il faut construire et tester cette fonctionnalité avant soumission.
- Ne pas remplir la déclaration Data safety par supposition : elle doit correspondre au comportement réel de l'application et de tous ses SDK.

### 3. Fiche Play et conformité

- Créer la fiche de l'application et confirmer nom, description, catégorie, coordonnées de support et pays de distribution.
- Préparer l'icône de fiche Play en PNG 512 × 512 et les captures d'écran réelles.
- Déclarer avec exactitude le public cible, la classification du contenu, les annonces (ou leur absence), les permissions et la sécurité des données.
- Ajouter l'URL publique de la politique de confidentialité dans la fiche et dans l'application.
- Vérifier les licences et droits de tous les contenus visuels, audio et textuels.
- Fournir aux examinateurs les instructions d'accès nécessaires si certaines fonctions nécessitent un compte de test.

### 4. Build et tests Android

- Générer un AAB release signé avec une clé de téléversement gérée et conservée par l'adulte responsable ; aucun secret dans le dépôt.
- Vérifier dans l'AAB final l'identifiant d'application, le versionCode/versionName, le targetSdk, les permissions et les plugins.
- Installer et tester l'application sur plusieurs appareils Android : inscription, connexion, récupération de compte, navigation, chaque sport, planification, calendrier, sauvegarde/synchronisation, notifications, reprise après fermeture et suppression de compte.
- Corriger les erreurs et examiner le rapport de pré-lancement Play Console.
- Effectuer le test fermé requis si le compte est soumis à cette exigence.

## Conditions de sortie

La version gratuite pourra être considérée prête à soumettre seulement lorsque :
1. le build AAB release est signé et vérifié ;
2. les tests fonctionnels sur appareils réels sont réussis ;
3. la politique de confidentialité est publique et exacte ;
4. la suppression de compte fonctionne dans l'application et sur le web ;
5. les déclarations Play Console sont complètes et exactes ;
6. les exigences de test du compte développeur sont remplies ;
7. un adulte responsable a validé la fiche, le compte et la soumission.

## Réintégration Premium plus tard

Premium sera ajouté dans une mise à jour distincte, après intégration de Google Play Billing, validation serveur des achats, gestion des renouvellements/résiliations/remboursements et tests du parcours complet. Son absence dans la première version ne doit pas empêcher les fonctions gratuites de fonctionner.


## Build technique du 24 décembre 2026

- Workflow GitHub Actions : [run 51603563373](https://github.com/sacha310811/Athletix-pro/actions/runs/51603563373).
- Commit construit : `956fae4969b3d9977ec16cd362e6bb52be8e264c`.
- Résultat : toutes les étapes du job `validate-and-build` sont passées.
- APK debug : artefact `ATHLETIX-PRO-android-debug-apk` (pour installation et essais).
- AAB release : artefact `ATHLETIX-PRO-android-release-aab-unsigned` (non signé, donc pas prêt à téléverser sur Play Console).
- Vérification d'archive : les deux archives ZIP téléchargées ont passé le contrôle d'intégrité ; les fichiers APK/AAB contiennent la page `delete-account.html`.
- Limite : la réussite CI confirme les validations automatisées et la compilation, pas un test fonctionnel sur téléphone ni le test réel du parcours de suppression.

## Documents préparés

- `docs/google-play-guide-simple-fr.md` : guide simple des formalités et liens officiels.
- `docs/privacy-policy-draft-fr.md` : brouillon interne à compléter et faire valider ; ne pas publier tel quel.
- `supabase/functions/delete-account/index.ts` : source de la fonction de suppression déployée.
