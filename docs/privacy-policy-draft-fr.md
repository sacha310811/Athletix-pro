# ATHLETIX PRO — projet de politique de confidentialité (à valider)

> **BROUILLON INTERNE — NE PAS PUBLIER TEL QUEL.** Ce texte est préparé à partir de l'inventaire technique du 24 décembre 2026. Le responsable du produit doit compléter les champs entre crochets, confirmer les pratiques réelles et faire valider le texte avant toute mise en ligne.

## 1. Responsable du traitement et contact

ATHLETIX PRO est exploité par **[nom légal du responsable / organisation]**, joignable à **[adresse e-mail de contact confidentialité]**.

Adresse postale ou coordonnées professionnelles : **[à compléter si requis]**.

## 2. Données traitées

Selon les fonctionnalités utilisées, ATHLETIX PRO peut traiter :

- les données de compte : adresse e-mail, identifiants gérés par Supabase Auth et nom affiché ;
- les préférences sportives : sports choisis, discipline, position, expérience, objectifs, équipement et disponibilités ;
- les données d'entraînement : programmes, séances planifiées, séances enregistrées, durée, notes et détails saisis ;
- les préférences et rappels : paramètres de notification, préférences de course et informations stockées localement dans l'application ;
- les données techniques nécessaires au fonctionnement et à la sécurité des services.

Les champs de notes et les données détaillées saisies librement peuvent contenir des informations personnelles. Il est conseillé de ne pas y inscrire d'informations sensibles qui ne sont pas nécessaires à l'entraînement.

## 3. Finalités

Les données sont utilisées pour :

- créer et gérer le compte ;
- enregistrer les sports, programmes et séances ;
- afficher le calendrier et la progression ;
- programmer les rappels locaux demandés par l'utilisateur ;
- maintenir la sécurité, diagnostiquer les erreurs et assurer le fonctionnement du service.

Toute autre finalité éventuelle doit être ajoutée ici après vérification : **[à confirmer]**.

## 4. Services tiers et destinataires

L'inventaire technique a identifié les services suivants. Le responsable doit confirmer les rôles exacts, les contrats et les paramètres avant publication :

- **Supabase** : authentification et base de données hébergée ;
- **jsDelivr** : distribution du module JavaScript Supabase chargé par les pages web ;
- **Capacitor Local Notifications** : programmation de rappels locaux sur l'appareil ;
- **Anatome API** : service externe appelé par la fonctionnalité de carte anatomique ;
- **GitHub Pages / hébergement web** : hébergement statique prévu pour certaines pages du projet.

Les éventuels journaux, sous-traitants ultérieurs, transferts hors Espace économique européen et garanties associées doivent être précisés après examen des conditions des fournisseurs : **[à compléter]**.

## 5. Conservation

Les durées exactes de conservation ne sont pas établies par le seul code. Le responsable doit définir et renseigner :

- données de compte et données applicatives : **[durée / critère]** ;
- journaux techniques et sécurité : **[durée fournisseur à confirmer]** ;
- sauvegardes des fournisseurs : **[durée fournisseur à confirmer]** ;
- données locales sur l'appareil : **jusqu'à leur effacement par l'utilisateur ou la désinstallation / réinitialisation de l'application, à confirmer selon le comportement réel**.

Ne pas publier cette section sans confirmation des durées et paramètres fournisseurs.

## 6. Stockage local

Certaines données d'entraînement et préférences sont stockées localement dans le navigateur ou la WebView Android. La suppression du compte sur le serveur ne permet pas nécessairement d'effacer automatiquement les copies locales conservées sur d'autres appareils. Le responsable doit définir les instructions de suppression de ces copies et les expliquer clairement.

## 7. Sécurité

ATHLETIX PRO utilise Supabase Auth et des règles d'accès aux données associées au compte. Des mesures techniques et organisationnelles complémentaires, ainsi que les paramètres de sécurité des fournisseurs, doivent être documentés par le responsable : **[à compléter]**.

## 8. Suppression du compte et droits

L'utilisateur peut demander la suppression de son compte depuis les paramètres de l'application ou via la page externe **[URL publique définitive de la page de suppression]**.

La suppression du compte déclenche la suppression du compte d'authentification et des données applicatives liées dans la base, sous réserve de vérification du comportement réel et des délais de purge des sauvegardes fournisseurs. Les copies locales sur d'autres appareils peuvent nécessiter une action séparée.

Pour toute demande concernant les données personnelles ou l'exercice des droits applicables, contacter : **[adresse e-mail de contact]**.

Le responsable doit confirmer le processus de traitement des demandes, les délais de réponse et les éventuelles exceptions légales de conservation.

## 9. Public concerné et âge

Le responsable doit confirmer l'âge minimum prévu, les règles de consentement applicables en Belgique et dans les autres pays ciblés, ainsi que le parcours adapté aux mineurs. Le champ d'âge utilisé lors de l'inscription ne constitue pas, à lui seul, une vérification d'identité ou d'âge.

## 10. Modifications

La date d'entrée en vigueur et la date de dernière mise à jour seront indiquées lors de la publication : **[à compléter]**.

---

## Liste de validation avant publication

- [ ] Identifier le responsable légal et l'adresse de contact.
- [ ] Confirmer l'ensemble des données réellement collectées, y compris les journaux et SDK.
- [ ] Confirmer les rôles, contrats, régions et transferts des fournisseurs.
- [ ] Définir les durées de conservation et de sauvegarde.
- [ ] Tester la suppression du compte sur un compte de test contrôlé.
- [ ] Confirmer le traitement des copies locales sur plusieurs appareils.
- [ ] Publier la page de suppression à une URL publique stable.
- [ ] Faire relire et valider le texte par le responsable du produit et, si nécessaire, un professionnel compétent.
- [ ] Aligner la déclaration Google Play « Sécurité des données » sur les pratiques effectivement vérifiées.
