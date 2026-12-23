# ATHLETIX PREMIUM — préparation de la facturation

## État actuel

- Les tarifs affichés sont des tarifs envisagés : 5,99 € par mois ou 49,99 € par an.
- La page Premium est informative et sa simulation locale est uniquement visuelle.
- Aucun paiement, abonnement, prélèvement ou droit Premium réel n'est activé.
- Le bouton de simulation ne doit jamais être utilisé comme preuve d'achat ou comme autorisation d'accès payant.

## Avant toute activation

1. Faire valider le modèle commercial, les prix, les conditions, la politique de remboursement et les obligations légales par un parent ou un adulte légalement autorisé.
2. Pour l'application Android, préparer les produits d'abonnement dans Google Play Console et utiliser Google Play Billing pour les fonctionnalités numériques distribuées via Play.
3. Définir des identifiants de produits stables, par exemple un abonnement mensuel et un abonnement annuel, puis confirmer les prix et les périodes dans la console.
4. Mettre en place un endpoint serveur sécurisé qui vérifie les jetons d'achat auprès de Google Play. Ne jamais faire confiance à un simple booléen `isPremium` envoyé par l'application.
5. Enregistrer côté serveur l'état d'accès, l'identifiant du compte, le produit, les dates de validité et les événements de renouvellement/résiliation, sans stocker les données de carte bancaire.
6. Gérer les achats en attente, les achats restaurés, les annulations, les remboursements, les expirations et les périodes de grâce.
7. Ajouter les conditions d'abonnement, la politique de confidentialité, les coordonnées d'assistance et les informations de renouvellement avant de proposer l'achat.
8. Tester les achats avec les comptes de test Google Play et vérifier les changements d'état côté serveur avant toute publication.

## Sécurité et limites

- Aucune clé privée, clé de service ou secret de facturation ne doit être embarqué dans le client Android ou le dépôt public.
- Le client affiche l'état d'abonnement retourné par le serveur après vérification; il ne décide pas lui-même qu'un achat est valide.
- Les paiements web, s'ils sont ajoutés un jour, doivent avoir leur propre parcours sécurisé et respecter les règles applicables.
- Ne pas activer de paiement ni engager de frais de service sans autorisation explicite et sans responsable adulte pour les comptes et obligations concernés.

## Critères d'acceptation

- Un achat non vérifié ne donne jamais accès aux fonctions Premium.
- Un achat vérifié donne accès au bon compte et au bon produit.
- Une résiliation, expiration ou révocation met à jour l'accès.
- La restauration d'achat fonctionne après réinstallation ou changement d'appareil.
- Les tarifs et la périodicité affichés correspondent exactement à ceux de la boutique.
