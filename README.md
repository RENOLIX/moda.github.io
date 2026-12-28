# Moda Afair

Boutique en ligne statique de baskets et vêtements homme : catalogue, fiches produit avec formulaire de commande (paiement à la livraison) et administration.

- `app.js` : pages de la boutique et formulaire de commande.
- `firebase-storefront.js` : lecture du catalogue et envoi des commandes vers Firestore (API REST).
- `couleurs.js` : lecture des couleurs d'un produit, commune à la boutique et à l'administration.
- `admin.html`, `admin.js` : gestion des produits, des commandes et des tarifs de livraison.
- `firestore.rules` : droits d'accès. Déploiement : `firebase deploy --only firestore:rules --project moda-df2da`.

## Lancer localement

Servir le dossier avec un serveur HTTP statique, par exemple `npx serve .`.

## Vérifier

```
npm install --no-save playwright
node scripts/check-order-form.cjs
node scripts/check-product-photos.cjs
```

Les deux scripts utilisent Google Chrome et une base simulée : aucune commande ni aucun produit n'est écrit dans la vraie boutique.
