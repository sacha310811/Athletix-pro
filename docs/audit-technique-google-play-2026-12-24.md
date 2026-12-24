# ATHLETIX PRO — audit technique de préparation Google Play

Date : 24 décembre 2026  
Branche auditée : dev/navigation-unifiee  
Commit de départ : 534e3b2d7d115123256e2759cae00614ae9885fe

## Résumé

Audit effectué sur la branche de développement uniquement. Aucun changement appliqué à main, aucune publication ni aucun déploiement de production lancé, et ATHLETIX 7.20 n'a pas été modifiée.

## Contrôles vérifiés

### GitHub et compilation
- Le workflow ATHLETIX PRO validation and Android preparation a réussi sur le commit audité : run [51618628108](https://github.com/sacha310811/Athletix-pro/actions/runs/51618628108).
- Les validations du dépôt et la compilation Android ont réussi pour ce commit.
- Le workflow produit un APK debug de test et un AAB release non signé.
- Le succès CI ne remplace pas un essai sur appareil Android réel.

### Base de données et sécurité Supabase
- Les six tables applicatives du schéma public ont RLS activé : profiles, user_sports, training_programs, planned_training_sessions, training_sessions et training_session_entries.
- Les politiques consultées ciblent le rôle authenticated et vérifient la propriété par auth.uid(). Les insertions et mises à jour des séances planifiées et des entrées vérifient aussi la propriété de la ressource liée.
- La fonction complete_planned_training_session est SECURITY INVOKER, utilise un search_path vide, vérifie l'utilisateur authentifié et le propriétaire, verrouille la séance planifiée et évite de créer une seconde séance si elle est déjà terminée.
- Avertissement restant : la protection contre les mots de passe compromis est désactivée. Supabase indique que son activation nécessite une offre supérieure. Aucun changement d'offre ni frais n'a été engagé.
- Deux index sont signalés comme inutilisés. Ils ne sont pas supprimés : sans historique de trafic suffisant, ce serait une optimisation prématurée.

### Notifications
- Le pont Capacitor Local Notifications est présent et inclus dans le bundle Android.
- La programmation native couvre les événements du calendrier et les rappels hebdomadaires / conseils, avec un horizon de 90 jours et une vérification des notifications en attente.
- Si l'accès Android aux alarmes exactes est refusé, l'application prévoit un mode approximatif ; Android peut alors retarder les rappels.
- Dans un navigateur, les rappels de secours ne sont pas garantis lorsque le navigateur ou l'application est complètement fermé.
- Le code est contrôlé automatiquement, mais la réception réelle après fermeture, redémarrage et restrictions batterie doit encore être testée sur téléphone.

### Suppression de compte
- La fonction Edge delete-account est active avec vérification JWT obligatoire.
- Elle vérifie le jeton avec Supabase Auth et supprime uniquement l'utilisateur correspondant au jeton validé ; l'identifiant de compte n'est pas accepté depuis le corps de la requête.
- La page demande une connexion et une confirmation explicite, puis efface les clés locales ATHLETIX PRO sur l'appareil courant.
- La suppression n'a pas été exécutée sur un compte réel de test contrôlé. Il reste à vérifier le résultat de bout en bout, notamment les suppressions en cascade.
- La page externe n'a pas encore d'URL publique stable. Le lien dans l'application ne suffit pas à lui seul pour satisfaire l'exigence d'une ressource web externe.

## Points restant bloquants avant Google Play

1. Tester l'inscription, la connexion, la récupération du compte et la suppression complète sur un compte de test contrôlé.
2. Héberger publiquement delete-account.html à une URL stable et tester cette URL sans connexion préalable à l'application.
3. Compléter, faire valider et publier la politique de confidentialité : responsable légal, contact, conservation, fournisseurs, transferts et copies locales doivent être confirmés.
4. Remplir la déclaration Sécurité des données à partir des pratiques vérifiées, et non par supposition.
5. Vérifier la cible Android effective et les permissions dans le build final ; cette valeur n'est pas déclarée confirmée par le présent audit.
6. Installer et tester l'APK sur un appareil Android réel, notamment les notifications après fermeture et redémarrage.
7. Produire un AAB release signé avec une clé conservée de manière sécurisée par le responsable adulte.
8. Préparer les captures d'écran réelles, les coordonnées de support et les autres éléments de fiche Play.
9. Le titulaire du compte Play Console et les démarches de publication doivent être gérés par un adulte autorisé.

## Conclusion

Le code et la compilation sont en bon état au regard des contrôles automatisés disponibles. ATHLETIX PRO n'est toutefois pas encore prête à être soumise à Google Play : les validations sur appareil, le test réel de suppression, l'hébergement web public, les mentions de confidentialité et la signature du AAB restent indispensables.
