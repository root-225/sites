# Maison Sève — savonnerie à froid (scrollytelling)

Site vitrine + boutique de démonstration pour une savonnerie artisanale fictive.
Tout le récit est piloté par le scroll (scrub) : rien ne s'anime tout seul.

## Lancer (1 commande)

```bash
cd savon && npm start
```

`npm start` installe les dépendances puis ouvre le serveur de dev sur http://localhost:5173.

Autres scripts : `npm run dev`, `npm run build` (typecheck + build), `npm run preview`.

## Stack

React 19 · Vite · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger (`@gsap/react`) · Lenis.
Polices auto-hébergées (Fontsource) : Newsreader (serif, axe optique) et Familjen Grotesk (sans).
Aucune image externe : savon en particules (canvas 2D), planches botaniques en SVG, pains de savon en CSS.

## Sections

| # | Section | Mouvement (scrub) |
|---|---------|-------------------|
| 1 | Hero | Pain de savon en nuage de points 3D (canvas) : il pivote face visible, puis se dissout en mousse, bords d'abord. Les lettres du titre s'envolent une à une. Inclinaison au pointeur. |
| 2 | Ingrédients | Section épinglée : rideau qui découvre la planche, zoom progressif vers un détail (olive, lavande, karité), chiffres qui comptent. |
| 3 | Atelier | Timeline horizontale épinglée pilotée par le scroll vertical, compteur « Jour 0 → 42 », dessins au trait animés par `containerAnimation`. |
| 4 | Savons | Six cartes dispersées qui s'assemblent en grille (épinglé sur desktop, carte par carte sur mobile), parallax interne. Ajout au panier. |
| 5 | Matières | Section épinglée : quatre matières, changement de palette du site à chaque matière, mots qui glissent ligne par ligne. |
| 6 | Avis | Texte révélé mot par mot au scrub. |
| 7 | Coffret | Les quatre pains se rangent dans la boîte, CTA, panier latéral, commande simulée. |

## Architecture

```
src/
  App.tsx                 moteur de palette (une seule source de vérité, résolue depuis la position de scroll)
  lib/motion.ts           GSAP/ScrollTrigger/Lenis, media queries partagées, registre des transitions de palette
  lib/soapParticles.ts    projection 3D maison + dissolution en bulles, rendu à la demande
  lib/cart.tsx            panier (contexte React, données mock)
  data/                   contenu et palettes
  components/             une section = un composant
```

## Choix motion

- Tout est en `scrub: true` ; Lenis fournit l'inertie, donc pas de double lissage.
- Uniquement `transform` / `opacity` sur les éléments animés (les couleurs de palette changent via variables CSS).
- Le canvas ne redessine que si le scroll ou le pointeur a changé.
- `prefers-reduced-motion: reduce` : pas de Lenis, pas d'épinglage, pas de scrub ; contenus présentés en liste statique, palette toujours lisible.
- Responsive de 360 px à 4K ; les sections épinglées se recomposent sur mobile.

Site de démonstration : aucune commande réelle n'est passée.
