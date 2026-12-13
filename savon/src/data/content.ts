import type { PaletteName } from './palettes';

export type Ingredient = {
  id: 'olive' | 'lavande' | 'karite';
  name: string;
  figure: number;
  unit: string;
  figureLabel: string;
  text: string;
  facts: string[];
  tint: string;
  /** transform-origin of the slow zoom: the detail we travel toward */
  origin: string;
};

export const ingredients: Ingredient[] = [
  {
    id: 'olive',
    name: 'Olive',
    figure: 72,
    unit: '%',
    figureLabel: "d'huile d'olive dans chaque pain",
    text: "Vierge extra, pressée à froid au moulin de Nyons, à 14 km de l'atelier. Elle donne une mousse fine et un pain qui dure.",
    facts: ['Récolte de novembre', 'Première pression'],
    tint: '#C9CCA6',
    origin: '63% 36%',
  },
  {
    id: 'lavande',
    name: 'Lavande',
    figure: 1200,
    unit: 'm',
    figureLabel: "d'altitude, là où pousse la lavande fine",
    text: "Cueillie en juillet sur le plateau d'Albion, distillée sur place. Seule l'huile essentielle entre dans le savon, jamais un parfum de synthèse.",
    facts: ['AOP Haute-Provence', 'Distillée à la vapeur'],
    tint: '#CCC3DF',
    origin: '50% 24%',
  },
  {
    id: 'karite',
    name: 'Karité',
    figure: 8,
    unit: '%',
    figureLabel: "de surgras : une part de beurre laissée intacte pour la peau",
    text: 'Brut et non raffiné, acheté à une coopérative de femmes près de Bobo-Dioulasso. Il nourrit sans laisser de film gras.',
    facts: ['Commerce équitable', 'Non désodorisé'],
    tint: '#E9DDB6',
    origin: '38% 58%',
  },
];

export type Step = { day: number; title: string; text: string };

export const steps: Step[] = [
  {
    day: 0,
    title: 'Pesée',
    text: 'Huiles et beurres pesés au gramme près, puis tiédis à 35 °C. Cinq grammes de trop et le pain entier change.',
  },
  {
    day: 0,
    title: 'Cuisson à froid',
    text: "La soude rencontre les huiles sans jamais chauffer. On mélange jusqu'à la trace, quand la pâte nappe la cuillère. La glycérine reste dedans.",
  },
  {
    day: 1,
    title: 'Moulage',
    text: 'Coulée dans des moules en hêtre, puis 48 heures sous une couverture de laine, le temps que la saponification se termine.',
  },
  {
    day: 2,
    title: 'Découpe',
    text: "Démoulage, découpe au fil d'acier en pains de 100 g, tampon frappé à la main sur chacun.",
  },
  {
    day: 42,
    title: 'Cure',
    text: "Six semaines sur des claies de bois, retournés chaque semaine. L'eau s'évapore, le savon durcit et devient doux.",
  },
];

export type Product = {
  id: string;
  name: string;
  notes: string;
  skin: string;
  price: number;
  weight: number;
  color: string;
  ink: string;
  speckle?: string;
};

export const products: Product[] = [
  {
    id: 'olive-pure',
    name: 'Olive pure',
    notes: "Huile d'olive, rien d'autre. Sans parfum.",
    skin: 'Bébés, peaux très sensibles',
    price: 7.5,
    weight: 100,
    color: '#D6D3AC',
    ink: '#8F8C5E',
  },
  {
    id: 'lavande-fine',
    name: 'Lavande fine',
    notes: 'Huile essentielle de lavande, fleurs séchées broyées.',
    skin: 'Toutes peaux, le soir',
    price: 8.5,
    weight: 100,
    color: '#C6BCDA',
    ink: '#7D7099',
    speckle: '#6E5F93',
  },
  {
    id: 'karite-avoine',
    name: 'Karité & avoine',
    notes: "Flocons d'avoine moulus, karité brut.",
    skin: 'Peaux sèches',
    price: 8.5,
    weight: 100,
    color: '#EADFC1',
    ink: '#A8976A',
    speckle: '#B9A274',
  },
  {
    id: 'argile-verte',
    name: 'Argile verte',
    notes: 'Argile du Velay, menthe poivrée.',
    skin: 'Peaux mixtes à grasses',
    price: 9,
    weight: 100,
    color: '#A9B798',
    ink: '#68785A',
  },
  {
    id: 'charbon-cedre',
    name: 'Charbon & cèdre',
    notes: "Charbon végétal, cèdre de l'Atlas, tea tree.",
    skin: 'Peaux à imperfections',
    price: 9,
    weight: 100,
    color: '#4B4D46',
    ink: '#2C2E28',
  },
  {
    id: 'rose-kaolin',
    name: 'Rose & kaolin',
    notes: 'Argile blanche, géranium rosat.',
    skin: 'Peaux matures',
    price: 9.5,
    weight: 100,
    color: '#E6CBC1',
    ink: '#AD8578',
  },
];

export const coffret: Product = {
  id: 'coffret-saisons',
  name: 'Coffret quatre saisons',
  notes: 'Olive pure, Lavande fine, Argile verte, Karité & avoine, dans une boîte en carton brut.',
  skin: 'Pour essayer, ou pour offrir',
  price: 32,
  weight: 400,
  color: '#D6D3AC',
  ink: '#8F8C5E',
};

export type Material = {
  palette: PaletteName;
  name: string;
  touch: string;
  scent: string;
  forWho: string;
  swatch: [string, string];
};

export const materials: Material[] = [
  {
    palette: 'argileVerte',
    name: 'Argile verte',
    touch: 'Mat, légèrement poudré',
    scent: 'Menthe poivrée, romarin',
    forWho: 'Peaux mixtes à grasses',
    swatch: ['#B9C6A9', '#7E8F6E'],
  },
  {
    palette: 'lavande',
    name: 'Lavande fine',
    touch: 'Crémeux, mousse serrée',
    scent: 'Lavande, une pointe de bois',
    forWho: 'Toutes peaux, le soir',
    swatch: ['#D6CDE6', '#8E80B0'],
  },
  {
    palette: 'charbon',
    name: 'Charbon végétal',
    touch: 'Dense, glisse longtemps',
    scent: 'Tea tree, cèdre',
    forWho: 'Peaux à imperfections',
    swatch: ['#5C5F57', '#22231F'],
  },
  {
    palette: 'miel',
    name: 'Miel & avoine',
    touch: 'Fondant, presque beurré',
    scent: 'Miel de châtaignier, rien ajouté',
    forWho: 'Peaux sèches et réactives',
    swatch: ['#F1E2B6', '#C7A75D'],
  },
];

export type Testimonial = { quote: string; name: string; place: string };

export const testimonials: Testimonial[] = [
  {
    quote:
      "J'ai arrêté le gel douche il y a deux ans. Un pain d'olive pure me fait trois mois, et ma fille n'a plus de plaques sur les bras.",
    name: 'Claire M.',
    place: 'Valence',
  },
  {
    quote:
      "On sent que le savon a eu le temps de sécher. Il ne tourne pas en bouillie dans le porte-savon, il s'use doucement, comme un galet.",
    name: 'Thomas R.',
    place: 'Lyon',
  },
  {
    quote:
      "Je suis passée à l'atelier un samedi. On m'a fait sentir la lavande avant et après la cure. Ce n'est pas le même savon.",
    name: 'Inès B.',
    place: 'Montélimar',
  },
];

export const euro = (n: number) =>
  n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
