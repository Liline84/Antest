# PAULYON Lab Hub

![Status](https://img.shields.io/badge/status-active-success)
![Version](https://img.shields.io/badge/version-1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

Site web officiel de **PAULYON Lab Hub**, une plateforme moderne pour présenter des **produits digitaux, services technologiques et solutions IT** avec commande rapide via WhatsApp.

Le site est conçu pour être **rapide, modulaire et facilement configurable** grâce à l'utilisation de fichiers JSON.

---

# Aperçu

Site en ligne :

paulyon.vercel.app

Le site permet de :

• présenter des produits digitaux
• présenter des services technologiques
• ajouter des articles dans un panier
• envoyer une commande via WhatsApp
• gérer les contenus sans modifier le code

---

# Fonctionnalités

* Interface **Dark UI moderne**
* Architecture **JavaScript modulaire**
* **Panier dynamique**
* Commande **WhatsApp automatique**
* Données configurables via **JSON**
* Système de **traduction (i18n)**
* **Responsive design**
* Compatible **mobile / tablette / desktop**

---

# Technologies

Frontend :

* HTML5
* CSS3 (architecture modulaire)
* JavaScript ES6 Modules

Données :

* JSON

Icônes :

* Font Awesome

Déploiement :

* Vercel

---

# Structure du projet

```text
PAULYON/
├── index.html          Accueil (hero, stats, aperçus produits/services)
├── products.html       Catalogue + recherche + filtre catégorie + panier
├── services.html       3 services (cartes rédigées en HTML statique)
├── contact.html        Formulaire -> WhatsApp / email
├── settings.html       Espace de gestion (thème, langue) — noindex
├── sidebar.html        Modèle de barre latérale (référence, non chargé)
├── app.js              Données -> rendu -> filtres -> panier -> i18n
├── base.css            Design tokens + composants (+ bloc v2)
├── data.json           Produits, services, tarifs, langues, réseaux sociaux
├── traduction.json     FR / HT / EN / ES (+ ZH / AR / RU non exposés)
├── robots.txt          Sitemap + blocage /settings.html
├── sitemap.xml         4 URL indexables
├── vercel.json         Cache statique + cleanUrls désactivés
└── images/             logo.png, favicon, photos, og-cover.jpg (1200x630)
```

---

# Installation

1 Cloner le projet

```bash
git clone https://github.com/ton-username/paulyon-site.git
```

2 Entrer dans le dossier

```bash
cd paulyon-site
```

3 Lancer un serveur local
(exemple avec **Live Server** dans VS Code)

---

# Configuration

## Modifier les produits

Dans :

data.json

Exemple :

```json
{
 "name": "Produit Exemple",
 "price": 2500,
 "iconClass": "fa-solid fa-box",
 "colorClass": "icon-blue",
 "imagePath": "images/product.jpg"
}
```

---

## Modifier les services

Dans :

data.json

```json
{
 "title": "Développement Web",
 "details": "Création de sites web modernes",
 "price": 5000
}
```

---

## Modifier le numéro WhatsApp

Dans :

data.json → generalSettings

```json
{
 "whatsappNumber": "+509XXXXXXXX"
}
```

---

# Internationalisation

Les traductions sont gérées dans :

traduction.json

Exemple :

```json
{
 "fr": {
  "home": "Accueil",
  "products": "Produits"
 },
 "en": {
  "home": "Home",
  "products": "Products"
 }
}
```

---

# Fonctionnement du panier

Le panier permet :

* d'ajouter des produits
* de calculer un total
* d'envoyer automatiquement une commande via WhatsApp

Le message est généré automatiquement avec :

* la liste des articles
* les prix
* le total

---

# Déploiement

Le projet peut être déployé facilement sur :

* Vercel
* Netlify
* GitHub Pages

Déploiement recommandé :

Vercel

https://vercel.com

---

# Roadmap

Améliorations prévues :

* sauvegarde du panier (localStorage)
* système de navigation SPA
* panneau d'administration
* animations UI avancées
* optimisation SEO

---

# Contribution

Les contributions sont les bienvenues.

Pour contribuer :

1 Fork le projet
2 Créer une branche

```bash
git checkout -b feature/nouvelle-fonction
```

3 Commit les modifications

```bash
git commit -m "Ajout nouvelle fonctionnalité"
```

4 Push

```bash
git push origin feature/nouvelle-fonction
```

5 Ouvrir une Pull Request

---

# Auteur

PAULYON

Projet développé pour **PAULYON Lab Hub**

---

# Licence

MIT License

Vous êtes libre d'utiliser, modifier et distribuer ce projet.

---

# Version 2 — correctifs appliqués (décembre 2026)

## Bloquants corrigés

1. **`data.json` était du JSON invalide** (virgule en trop après le 4e produit) → `fetch().json()`
   échouait silencieusement : **la boutique n'affichait aucun produit** et aucun service.
2. **`services.html` et `contact.html` nechargeaient jamais `app.js`** → ni traduction, ni panier,
   ni réseaux sociaux sur ces deux pages.
3. **`header.html` / `footer.html` renvoyaient 404** (fetch silencieux) → page Produits sans pied de page.
4. **`products.html` pointait `/logo.jpg` (404)** → logo masqué par `onerror`.
5. **`index.html` : balise cassée `<img ...>`** + un `</div>` en trop qui fermait `page-content` trop tôt.
6. **i18n 100 % inopérante** : `data-i18n="h1-accueil"` etc. ne correspondait à **aucune clé** de
   `traduction.json`, et aucun sélecteur de langue n'existait. Ajouté : sélecteur FR/HT/EN/ES dans la
   barre supérieure, clés complétées (44/langue), libellés JS traduits, placeholders du formulaire.
7. Les **aperçus produits/services de l'accueil étaient vides** : `app.js` visait
   `#products-section .cards-container`, absent de la page d'accueil (`#home-products`).

## Poids et vitesse

| Page | v1 | v2 | Écart |
|---|---|---|---|
| Accueil | 2 230 Ko | 632 Ko | **−72 %** |
| Produits | 1 926 Ko | 548 Ko | **−72 %** |
| Services | 2 112 Ko | 541 Ko | **−74 %** |

* `images/logo.png` : 1 293 Ko → **61 Ko** (1024 px → 256 px)
* `favicon.png` : 31 Ko → **6 Ko** ; `graphisme.png` → `graphisme.webp` (342 → 22 Ko),
  `prof.jpg` −59 %, `services.webp` −86 %, `usb-drive.webp` −76 %
* Font Awesome et Google Fonts en **chargement non bloquant** (`media="print"` + `onload`),
  Inter réduit à 4 graisses, `preconnect` cdnjs, images en `width`/`height`/`loading="lazy"`
* Cache longue durée pour `images/` via `vercel.json`

## SEO et partage social (WhatsApp est le canal n°1)

* Titles, descriptions et **canonical** distincts par page
* **Open Graph + Twitter cards** sur 5 pages → l'image `images/og-cover.jpg` (1200×630, générée)
  s'affiche désormais dans les partages
* **JSON-LD `Store`** (adresse, téléphone, zone desservie) sur l'accueil
* `robots.txt` + `sitemap.xml` ; `settings.html` en `noindex`

## Conversion

* Recherche + filtre catégorie **activés** (le code existait, les champs HTML manquaient)
* Prix formatés (`45 000 HTG`) et bouton **Devis** par produit → message WhatsApp pré-rempli
* **Badge panier visible** + total dans la barre de commande
* Bandeau de réassurance (livraison / paiement / support) et mention sur les prix indicatifs
* Statistiques d'accueil **calculées depuis `data.json`** (fini « 7 langues », « 3 services »)
* Liens sociaux vides masqués ; **à compléter dans `data.json` → `socialLinks`**

---

# À faire de ton côté

1. **Renseigner les vrais profils** dans `data.json` (`socialLinks` : Facebook, Instagram, TikTok),
   ils sont actuellement vides et donc masqués.
2. **Photos manquantes** : aucun visuel pour « Bijoux Personnalisés » → `images/bijoux.webp`.
3. **Prix des services contradictoires** : `services.html` annonce 750 / 1 200 / 900 HTG, l'ancien
   `data.json` 75 000 / 15 000 HTG. J'ai aligné `data.json` sur la page — **confirme les vrais tarifs**.
4. **Vérifier le kreyòl** écrit (traduction automatique à relire par un locuteur).
5. Optionnel : Font Awesome pèse encore **267 Ko de polices** — un sous-ensemble auto-hébergé
   (~10 Ko) ferait passer l'accueil sous 400 Ko.

# Démarrer en local

```bash
python3 -m http.server 3000     # fetch('/data.json') exige un serveur, pas file://
```
