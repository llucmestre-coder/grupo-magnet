# Reformas Grupo Magnet — Web (maqueta)

Web estàtica multipàgina en **castellà** per a Reformas Grupo Magnet.
Funciona obrint `index.html` directament al navegador, sense servidor ni build step.

> **Estat:** maqueta de presentació amb fotos placeholder d'Unsplash.
> Abans de publicar cal substituir les fotos i omplir els camps pendents
> (vegeu `REUNION-CLIENTE.md` per a la llista completa).

---

## Estructura

```
grupo-magnet/
├── index.html                  ← Home (hero, stats, abans/després, serveis, 360°, testimonis, FAQ)
├── galeria.html                ← Comparador abans/després + graella de fotos
├── nosotros.html               ← Història, valors, procés de 6 passos, oficines amb mapes
├── contacto.html               ← Formulari + telèfons + oficines
├── servicios/
│   ├── reformas-integrales.html  (+ cronologia tipus)
│   ├── banos.html                (+ materials)
│   ├── cocinas.html              (+ distribucions)
│   └── oficinas.html             (+ sectors)
├── aviso-legal.html            ← Esquelet legal (camps [PENDENTS])
├── politica-privacidad.html    ← Esquelet legal (camps [PENDENTS])
├── politica-cookies.html       ← Esquelet legal (camps [PENDENTS])
├── css/
│   ├── styles.css              ← Tokens, components i responsive
│   └── animations.css          ← Keyframes, reveals i prefers-reduced-motion
├── js/
│   ├── main.js                 ← Nav, menú mòbil, comptadors, formulari, Swiper
│   ├── gallery.js              ← Comparador abans/després, lightbox (amb teclat)
│   └── scroll-animations.js    ← Lenis + GSAP (es desactiva amb reduced motion)
├── assets/
│   ├── logo-grupo-magnet.png   ← Logo real (badge GM, fons transparent)
│   └── favicon.png
├── data/
│   └── reviews.json            ← Valoració de Google (la llegeix la home)
├── .github/workflows/
│   └── update-reviews.yml      ← Actualització automàtica de la valoració (2×/dia)
├── README.md                   ← Aquest fitxer
└── REUNION-CLIENTE.md          ← Checklist per a la reunió amb el negoci
```

---

## Valoració de Google (5★ · 36 reseñas)

Els números de la home es llegeixen de `data/reviews.json` en carregar la pàgina
(amb els valors de l'HTML com a fallback si el fetch falla o s'obre en local).

- **Actualització manual**: edita `data/reviews.json` (i, per coherència SEO,
  els valors `ratingValue`/`reviewCount` del JSON-LD de `index.html`).
- **Actualització automàtica** (2 cops/dia): ja preparada a
  `.github/workflows/update-reviews.yml`. Per activar-la cal que la web visqui
  en un repositori de GitHub, posar-hi el `PLACE_ID` del negoci i crear el
  secret `GOOGLE_API_KEY` (instruccions completes als comentaris del workflow).
  El workflow actualitza el JSON i el JSON-LD i fa commit només si hi ha canvis.

---

## Substituir les fotos placeholder

Cada imatge d'Unsplash té un comentari just a sobre al codi:

```html
<!-- FOTO REAL PENDENT: Baño moderno reformado -->
<img src="https://images.unsplash.com/..." ...>
```

**Cerca `FOTO REAL PENDENT` a tot el projecte** i substitueix el `src` per la foto
real (desa-les a `assets/`). Mantén els atributs `width`/`height` actualitzats amb
les mides reals de cada foto.

### Inventari de fotos a demanar al client (~22 fotos)

| Grup | Quantitat | Format | Ús |
|---|---|---|---|
| **Equip** | 2-3 | Horitzontal, 1920px | Hero i secció "Nosotros" (els 3 socis treballant o retrat de grup) |
| **Banys acabats** | 4-5 | Horitzontal, mín. 1600px | Hero de banys + galeries |
| **Cuines acabades** | 4-5 | Horitzontal, mín. 1600px | Hero de cuines + galeries |
| **Salons / pisos integrals** | 4-5 | Horitzontal, mín. 1600px | Hero home (la millor de totes!) + galeries |
| **Oficines / locals** | 3-4 | Horitzontal, mín. 1600px | Hero d'oficines + galeria |
| **Parells abans/després** | 3 parells (6 fotos) | Mateixa estança i mateix angle | Comparadors de la home i la galeria |

Consells per a la tria: llum natural, habitacions endreçades, sense persones
identificables (o amb permís), i **els parells abans/després fets des del mateix
punt de vista** — és el que fa creïble el comparador.

---

## Camps pendents abans de publicar

Cerca aquests marcadors al codi:

- `FOTO REAL PENDENT` — totes les imatges (vegeu inventari).
- Botó flotant de contacte: PROVISIONAL amb trucada (`tel:+34936940382`) perquè
  el client encara no ha confirmat el seu número de WhatsApp. Quan el doni,
  restaurar l'enllaç `wa.me` i la icona de WhatsApp originals (historial de git)
  a les 8 pàgines.
- `[RAZÓN SOCIAL...]`, `[NIF]`, `[EMAIL...]`, `[FECHA]` — camps de les 3 pàgines legals.
- `formspree.io/f/XXXXXXXX` — activació del formulari (instruccions al comentari
  de `contacto.html` i a `js/main.js`).
- Link de ressenyes de la home: ara apunta a una cerca de Maps del negoci;
  substituir per l'URL exacta del perfil de Google Business quan es tingui.
- `og:image` de la home: posar-hi una foto real (1200×630).
- Titulars "Trabajos reales" / "Transformaciones reales": correctes quan hi hagi
  fotos reals; si es publica abans, suavitzar-los ("Ejemplos de acabados").

---

## Personalització

**Colors** — tots a `:root` de `css/styles.css`. La paleta surt de la identitat
real del negoci: negre càlid del logo (`#15140F` / `#100F0D`) + **groc llima
`#E5E619`**, el color dels botons de la seva web original. El llima només s'usa
en CTAs, interactius i fons foscos; com a text sobre fons clar sempre la variant
oliva `--color-accent-text` (`#6B6C0F`), que passa contrast AA.

**Tipografia** — les fonts de la seva web original: **Figtree** (títols, el seu
H1) i **Cabin** (cos). Botons en píndola i majúscules, com els seus CTAs.

**Telèfons** — cerca i substitueix: `936 940 382` (Barcelona), `936 940 872` (Gavà),
`960 730 253` (València).

**Mapes** — els iframes de `nosotros.html` usen el format `output=embed` amb les
adreces reals; si el client vol el pin exacte del seu perfil, generar l'embed des
de Google Maps → Compartir → Insereix un mapa.

---

## Publicar

1. **Netlify** (recomanat): arrossega la carpeta a netlify.com — en línia en 1 minut.
2. **GitHub Pages**: repositori + Settings → Pages.
3. **FTP**: puja-ho tot a l'arrel del domini.

### Checklist de llançament

- [ ] Fotos reals substituïdes (cerca `FOTO REAL PENDENT` → 0 resultats)
- [ ] Número de WhatsApp real
- [ ] Formulari connectat (Formspree) i provat amb un enviament real
- [ ] Pàgines legals omplertes (cerca `[` als tres fitxers legals)
- [ ] URL real del perfil de Google a la secció de ressenyes
- [ ] `og:image` amb foto real
- [ ] Prova en mòbil real (iPhone i Android) i Lighthouse > 90
