/**
 * Reusable option groups. Products pick from these and override what differs.
 * Factors multiply the run price; "add" is a fixed amount per order.
 */
import type { Choice, DeliveryOption, OptionGroup, PrintRun } from './types';

/** Option tile illustration. Real photos are swapped in per product in products.ts make(). */
const img = (name: string) => `/images/options/${name}.svg`;

/* ---------- helpers ---------- */

export function group(id: string, title: string, info: string, kind: OptionGroup['kind'], choices: Choice[], defaultId?: string): OptionGroup {
  return { id, title, info, kind, choices, defaultId };
}

/** Pick choices from a list by id, in the order given. */
export function pick(choices: Choice[], ids: string[]): Choice[] {
  return ids.map((id) => {
    const c = choices.find((x) => x.id === id);
    if (!c) throw new Error(`Unknown choice ${id}`);
    return c;
  });
}

/** Mark one choice as recommended (and clear the rest). */
export function recommend(choices: Choice[], id: string): Choice[] {
  return choices.map((c) => ({ ...c, recommended: c.id === id }));
}

/**
 * Price list for a set of quantities: setup + unit * quantity^exponent.
 * `featured` quantities show before "Show all quantities".
 */
export function runs(quantities: number[], setup: number, unit: number, exponent: number, featured: number[], recommended?: number): PrintRun[] {
  return quantities.map((q) => ({
    quantity: q,
    price: Math.round((setup + unit * Math.pow(q, exponent)) * 100) / 100,
    featured: featured.includes(q) || undefined,
    recommended: q === recommended || undefined,
  }));
}

/* ---------- delivery ---------- */

const delivery = (standard: number, express: number, next: number): DeliveryOption[] => [
  { id: 'standard', label: 'Standard', workingDays: standard, windowDays: 1, surchargeRate: 0, surchargeMin: 0 },
  { id: 'express', label: 'Express', workingDays: express, windowDays: 1, surchargeRate: 0.1, surchargeMin: 3.99 },
  { id: 'priority', label: 'Priority', workingDays: next, windowDays: 0, surchargeRate: 0.18, surchargeMin: 5.99 },
];

export const DELIVERY = {
  fast: delivery(5, 2, 1),
  standard: delivery(6, 3, 2),
  books: delivery(8, 5, 3),
  largeFormat: delivery(6, 3, 2),
  merch: delivery(12, 8, 6),
};

/* ---------- sizes ---------- */

type SizeRow = [id: string, label: string, w: number, h: number, factor: number, recommended?: boolean];
const sizeChoices = (rows: SizeRow[], unit = 'mm'): Choice[] =>
  rows.map(([id, label, w, h, factor, recommended]) => ({
    id,
    label,
    detail: unit === 'cm' ? `${w / 10} x ${h / 10} cm` : `${w} x ${h} mm`,
    widthMm: w,
    heightMm: h,
    factor,
    recommended,
  }));

export const PAPER_SIZES = sizeChoices([
  ['a6', 'A6', 105, 148, 0.8],
  ['a5', 'A5', 148, 210, 1, true],
  ['a4', 'A4', 210, 297, 1.6],
  ['dl', 'DL', 99, 210, 0.9],
  ['a7', 'A7', 74, 105, 0.65],
  ['a3', 'A3', 297, 420, 2.8],
  ['us-letter', 'US Letter', 216, 279, 1.65],
  ['sq-120', 'Square', 120, 120, 0.85],
  ['sq-148', 'Square', 148, 148, 1],
  ['sq-210', 'Square', 210, 210, 1.5],
  ['slim', 'Slim', 74, 210, 0.75],
]);

export const BOOKLET_SIZES = sizeChoices([
  ['a4', 'A4', 210, 297, 1.5, true],
  ['a5', 'A5', 148, 210, 1],
  ['a6', 'A6', 105, 148, 0.75],
  ['sq-210', 'Large square', 210, 210, 1.35],
  ['sq-148', 'Medium square', 148, 148, 0.95],
  ['a4-l', 'A4 landscape', 297, 210, 1.55],
  ['a5-l', 'A5 landscape', 210, 148, 1.05],
  ['dl', 'DL', 99, 210, 0.85],
]);

export const CARD_SIZES = sizeChoices([
  ['std', 'Standard', 85, 55, 1, true],
  ['portrait', 'Portrait', 55, 85, 1],
  ['square', 'Square', 55, 55, 0.95],
  ['us', 'American', 90, 50, 1],
  ['folded-p', 'Folded portrait', 110, 85, 1.8],
  ['folded-l', 'Folded landscape', 170, 55, 1.8],
]);

export const POSTER_SIZES = sizeChoices([
  ['a2', 'A2', 420, 594, 1, true],
  ['a1', 'A1', 594, 841, 1.8],
  ['a3', 'A3', 297, 420, 0.6],
  ['a0', 'A0', 841, 1189, 3.4],
  ['a4', 'A4', 210, 297, 0.4],
  ['b1', 'B1', 700, 1000, 2.6],
  ['b2', 'B2', 500, 700, 1.4],
  ['50x70', '50 x 70', 500, 700, 1.4],
  ['60x80', '60 x 80', 600, 800, 1.9],
  ['80x120', '80 x 120', 800, 1200, 3.3],
  ['120x160', '120 x 160', 1200, 1600, 5.6],
]);

export const BANNER_SIZES = sizeChoices(
  [
    ['s', 'Small', 1200, 600, 0.55],
    ['m', 'Medium', 1800, 900, 1, true],
    ['l', 'Large', 2000, 1000, 1.2],
    ['xl', 'Extra large', 2400, 1200, 1.65],
    ['wide', 'Super wide', 3000, 1000, 1.7],
    ['fence', 'Fence panel', 3380, 1740, 3.1],
    ['crowd', 'Crowd barrier', 2150, 730, 0.9],
  ],
  'cm',
);

export const SIGN_SIZES = sizeChoices([
  ['a4', 'A4', 210, 297, 0.45],
  ['a3', 'A3', 297, 420, 0.7],
  ['a2', 'A2', 420, 594, 1, true],
  ['a1', 'A1', 594, 841, 1.75],
  ['a0', 'A0', 841, 1189, 3.2],
  ['600x400', '60 x 40 cm', 600, 400, 1.05],
  ['1000x500', '100 x 50 cm', 1000, 500, 1.9],
  ['1200x800', '120 x 80 cm', 1200, 800, 3.4],
  ['2440x1220', 'Full sheet', 2440, 1220, 8.5],
]);

export const FLAG_SIZES = sizeChoices(
  [
    ['60x90', 'Small', 600, 900, 0.6],
    ['100x150', 'Medium', 1000, 1500, 1, true],
    ['150x225', 'Large', 1500, 2250, 1.8],
    ['200x300', 'Extra large', 2000, 3000, 2.9],
    ['100x300', 'Tall', 1000, 3000, 2],
  ],
  'cm',
);

export const BEACH_FLAG_SIZES = sizeChoices(
  [
    ['s', 'S', 600, 2000, 0.75],
    ['m', 'M', 800, 2700, 1, true],
    ['l', 'L', 900, 3500, 1.3],
    ['xl', 'XL', 1000, 4500, 1.65],
  ],
  'cm',
);

export const STICKER_SIZES = sizeChoices([
  ['20', '20 mm', 20, 20, 0.55],
  ['30', '30 mm', 30, 30, 0.65],
  ['40', '40 mm', 40, 40, 0.8],
  ['50', '50 mm', 50, 50, 1, true],
  ['60', '60 mm', 60, 60, 1.15],
  ['70', '70 mm', 70, 70, 1.3],
  ['80', '80 mm', 80, 80, 1.5],
  ['95', '95 mm', 95, 95, 1.8],
  ['148', '148 mm', 148, 148, 3],
]);

export const LARGE_STICKER_SIZES = sizeChoices([
  ['a4', 'A4', 210, 297, 0.5],
  ['a3', 'A3', 297, 420, 0.8],
  ['a2', 'A2', 420, 594, 1, true],
  ['a1', 'A1', 594, 841, 1.8],
  ['1000x1000', '100 x 100 cm', 1000, 1000, 3.6],
  ['1500x1000', '150 x 100 cm', 1500, 1000, 5],
]);

/* ---------- papers ---------- */

export const PAPER_MATERIALS: Choice[] = [
  { id: 'glossy', label: 'Glossy', image: img('material-glossy'), recommended: true },
  { id: 'matte', label: 'Matte', image: img('material-matte') },
  { id: 'uncoated', label: 'Uncoated', image: img('material-uncoated') },
  { id: 'recycled', label: 'Recycled', image: img('material-recycled'), factor: 1.08 },
  { id: 'silk', label: 'Silk', image: img('material-silk'), factor: 1.03 },
  { id: 'soft-touch', label: 'Soft-touch', image: img('material-soft-touch'), factor: 1.35 },
  { id: 'kraft', label: 'Kraft', image: img('material-kraft'), factor: 1.2 },
  { id: 'metallic-gold', label: 'Metallic gold', image: img('material-metallic-gold'), factor: 1.6 },
  { id: 'metallic-silver', label: 'Metallic silver', image: img('material-metallic-silver'), factor: 1.6 },
  { id: 'pearl', label: 'Pearl', image: img('material-pearl'), factor: 1.5 },
  { id: 'synthetic', label: 'Synthetic', image: img('material-synthetic'), factor: 1.7 },
  { id: 'seed', label: 'Seed paper', image: img('material-seed'), factor: 2.2 },
];

const gsm = (g: number, label: string, factor: number, recommended?: boolean): Choice => ({
  id: String(g),
  label,
  detail: `${g} gsm`,
  image: img(`thickness-${g}`),
  factor,
  recommended,
});

export const FLYER_THICKNESS = [
  gsm(130, 'Budget', 1),
  gsm(170, 'Standard', 1.1, true),
  gsm(250, 'Premium', 1.3),
  gsm(300, 'Premium Plus', 1.45),
  gsm(115, 'Light', 0.95),
  gsm(150, 'Everyday', 1.05),
  gsm(350, 'Card', 1.6),
  gsm(400, 'Heavy card', 1.8),
];

export const LEAFLET_THICKNESS = [gsm(115, 'Light', 0.95), gsm(135, 'Budget', 1), gsm(170, 'Standard', 1.1, true), gsm(250, 'Premium', 1.3)];

export const INNER_PAPER = [gsm(90, 'Super budget', 0.85), gsm(135, 'Budget', 1), gsm(170, 'Standard', 1.15, true), gsm(250, 'Premium', 1.4)];

export const COVER_PAPER: Choice[] = [
  { id: 'self', label: 'Self cover', detail: 'Same as inside', image: img('thickness-135'), factor: 0.95 },
  { id: '170', label: 'Medium', detail: '170 gsm', image: img('thickness-170'), factor: 1 },
  { id: '250', label: 'Thick', detail: '250 gsm', image: img('thickness-250'), factor: 1.08, recommended: true },
  { id: '300', label: 'Extra thick', detail: '300 gsm', image: img('thickness-300'), factor: 1.12 },
];

export const CARD_THICKNESS = [gsm(300, 'Standard', 0.95), gsm(350, 'Thick', 1), gsm(400, 'Premium', 1.08, true), gsm(450, 'Luxury', 1.2)];

export const POSTER_WEIGHT = [gsm(135, 'Standard', 1, true), gsm(170, 'Heavy', 1.08), gsm(250, 'Card', 1.2)];

/* ---------- print and finish ---------- */

export const SIDES: Choice[] = [
  { id: 'single', label: 'Single-sided printing', image: img('sides-single'), factor: 0.85 },
  { id: 'double', label: 'Double-sided printing', image: img('sides-double'), factor: 1 },
];

export const BUNDLING: Choice[] = [
  { id: 'none', label: 'Not bundled', image: img('bundle-none') },
  { id: '250', label: 'Bundled per 250', image: img('bundle-250'), add: 1.5 },
  { id: '100', label: 'Bundled per 100', image: img('bundle-100'), add: 3 },
  { id: '50', label: 'Bundled per 50', image: img('bundle-50'), add: 5 },
  { id: '25', label: 'Bundled per 25', image: img('bundle-25'), add: 8 },
];

export const LAMINATION: Choice[] = [
  { id: 'none', label: 'No finishing', image: img('finish-none') },
  { id: 'matte-lam', label: 'Matte lamination', image: img('finish-matte-lam'), factor: 1.15, recommended: true },
  { id: 'gloss-lam', label: 'Gloss lamination', image: img('finish-gloss-lam'), factor: 1.15 },
  { id: 'velvet', label: 'Velvet lamination', image: img('finish-velvet'), factor: 1.3 },
  { id: 'spot-uv', label: 'Spot UV gloss', image: img('finish-spot-uv'), factor: 1.4 },
];

export const FOIL: Choice[] = [
  { id: 'gold', label: 'Gold foil', image: img('finish-foil-gold'), factor: 1.55, recommended: true },
  { id: 'silver', label: 'Silver foil', image: img('finish-foil-silver'), factor: 1.55 },
  { id: 'rose', label: 'Rose gold foil', image: img('finish-foil-rose'), factor: 1.6 },
  { id: 'spot-uv', label: 'Spot UV gloss', image: img('finish-spot-uv'), factor: 1.35 },
];

export const CORNERS: Choice[] = [
  { id: 'straight', label: 'Straight corners', image: img('corners-straight') },
  { id: 'rounded', label: 'Rounded corners', image: img('corners-rounded'), add: 9.99 },
];

export const ORIENTATION: Choice[] = [
  { id: 'portrait', label: 'Portrait', image: img('orientation-portrait') },
  { id: 'landscape', label: 'Landscape', image: img('orientation-landscape') },
];

export const PAGES: Choice[] = [8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 80, 96].map((n, i) => ({
  id: String(n),
  label: `${n} pages`,
  factor: 1 + i * 0.22,
}));

export const BOOK_PAGES: Choice[] = [32, 48, 64, 80, 96, 128, 160, 200, 240, 300].map((n, i) => ({
  id: String(n),
  label: `${n} pages`,
  factor: 1 + i * 0.3,
}));

/* ---------- large format ---------- */

export const BANNER_MATERIALS: Choice[] = [
  { id: 'budget-pvc', label: 'Budget PVC', detail: '440 gsm', image: img('banner-pvc'), factor: 0.85 },
  { id: 'premium-pvc', label: 'Premium PVC', detail: '510 gsm', image: img('banner-pvc'), factor: 1, recommended: true },
  { id: 'blockout', label: 'Blockout PVC', detail: 'Double-sided', image: img('banner-blockout'), factor: 1.7 },
  { id: 'mesh', label: 'Mesh', detail: 'Lets wind through', image: img('banner-mesh'), factor: 1.1 },
  { id: 'fabric', label: 'Fabric', detail: 'Polyester', image: img('banner-fabric'), factor: 1.3 },
  { id: 'eco', label: 'PVC-free', detail: 'Recyclable', image: img('banner-eco'), factor: 1.25 },
];

export const BANNER_FINISH: Choice[] = [
  { id: 'eyelets-50', label: 'Eyelets every 50 cm', image: img('banner-eyelets') },
  { id: 'eyelets-30', label: 'Eyelets every 30 cm', image: img('banner-eyelets'), add: 4, recommended: true },
  { id: 'hem', label: 'Hemmed edges only', image: img('banner-hem'), factor: 0.95 },
  { id: 'pole-pockets', label: 'Pole pockets', image: img('banner-pockets'), add: 12 },
  { id: 'cut', label: 'Cut to size', image: img('banner-cut'), factor: 0.9 },
];

export const CABLE_TIES: Choice[] = [
  { id: 'none', label: 'No ties', image: img('ties-none') },
  { id: 'ties', label: 'Include cable ties', image: img('ties-included'), add: 2.5 },
  { id: 'bungees', label: 'Include bungee ties', image: img('ties-bungee'), add: 5 },
];

export const BOARD_MATERIALS: Choice[] = [
  { id: 'foamex', label: 'Foamex', detail: 'PVC foam board', image: img('board-foamex'), factor: 1, recommended: true },
  { id: 'aluminium', label: 'Aluminium', detail: 'Composite', image: img('board-aluminium'), factor: 1.6 },
  { id: 'correx', label: 'Correx', detail: 'Fluted plastic', image: img('board-correx'), factor: 0.75 },
  { id: 'acrylic', label: 'Acrylic', detail: 'Clear, back-printed', image: img('board-acrylic'), factor: 2.1 },
  { id: 'hpl', label: 'HPL', detail: 'High-pressure laminate', image: img('board-hpl'), factor: 2.4 },
  { id: 'card', label: 'Card', detail: 'Honeycomb board', image: img('board-card'), factor: 0.6 },
  { id: 'magnetic', label: 'Magnetic', detail: 'Flexible sheet', image: img('board-magnetic'), factor: 1.3 },
  { id: 'pvc-free', label: 'PVC-free board', detail: 'Recyclable', image: img('board-pvc-free'), factor: 1.15 },
];

export const BOARD_THICKNESS: Choice[] = [
  { id: '3', label: '3 mm', detail: 'Indoor', factor: 1, recommended: true },
  { id: '5', label: '5 mm', detail: 'Stiffer', factor: 1.2 },
  { id: '10', label: '10 mm', detail: 'Rigid', factor: 1.6 },
];

export const SIGN_FINISH: Choice[] = [
  { id: 'none', label: 'No lamination', image: img('finish-none') },
  { id: 'matte-lam', label: 'Matte lamination', image: img('finish-matte-lam'), factor: 1.12, recommended: true },
  { id: 'gloss-lam', label: 'Gloss lamination', image: img('finish-gloss-lam'), factor: 1.12 },
  { id: 'anti-graffiti', label: 'Anti-graffiti', image: img('finish-gloss-lam'), factor: 1.3 },
];

export const MOUNTING: Choice[] = [
  { id: 'none', label: 'No fixings', image: img('mount-none') },
  { id: 'holes', label: 'Drilled holes', image: img('mount-holes'), add: 3 },
  { id: 'tape', label: 'Double-sided tape', image: img('mount-tape'), add: 4 },
  { id: 'standoffs', label: 'Stand-offs', image: img('mount-standoffs'), add: 18 },
];

export const FLAG_MATERIALS: Choice[] = [
  { id: 'knitted', label: 'Knitted polyester', detail: '115 gsm', image: img('flag-knitted'), recommended: true },
  { id: 'spun', label: 'Spun polyester', detail: 'Hard-wearing', image: img('flag-spun'), factor: 1.2 },
  { id: 'mesh', label: 'Mesh', detail: 'For windy spots', image: img('flag-mesh'), factor: 1.15 },
];

export const FLAG_PRINT: Choice[] = [
  { id: 'single', label: 'Single-sided', detail: 'Mirror on back', image: img('flag-single'), recommended: true },
  { id: 'double', label: 'Double-sided', detail: 'Readable both sides', image: img('flag-double'), factor: 1.8 },
];

export const FLAG_FINISH: Choice[] = [
  { id: 'sleeve', label: 'Pole sleeve', image: img('flag-sleeve') },
  { id: 'rope', label: 'Rope and toggle', image: img('flag-rope'), add: 4, recommended: true },
  { id: 'eyelets', label: 'Eyelets', image: img('flag-eyelets'), add: 2 },
];

export const BEACH_FLAG_BASE: Choice[] = [
  { id: 'none', label: 'Flag only', image: img('base-none') },
  { id: 'cross', label: 'Cross foot', image: img('base-cross'), add: 19, recommended: true },
  { id: 'water', label: 'Water base', image: img('base-water'), add: 25 },
  { id: 'spike', label: 'Ground spike', image: img('base-spike'), add: 12 },
];

/* ---------- stickers ---------- */

export const STICKER_SHAPES: Choice[] = [
  { id: 'round', label: 'Round', image: img('shape-round'), recommended: true },
  { id: 'square', label: 'Square', image: img('shape-square') },
  { id: 'rectangle', label: 'Rectangle', image: img('shape-rectangle') },
  { id: 'oval', label: 'Oval', image: img('shape-oval') },
  { id: 'custom', label: 'Custom shape', image: img('shape-custom'), factor: 1.2 },
];

export const STICKER_MATERIALS: Choice[] = [
  { id: 'white', label: 'White film', image: img('sticker-white'), recommended: true },
  { id: 'clear', label: 'Transparent', image: img('sticker-clear'), factor: 1.1 },
  { id: 'paper', label: 'Paper', image: img('sticker-paper'), factor: 0.9 },
  { id: 'kraft', label: 'Kraft paper', image: img('sticker-kraft'), factor: 1.1 },
  { id: 'silver', label: 'Silver', image: img('sticker-silver'), factor: 1.35 },
  { id: 'holo', label: 'Holographic', image: img('sticker-holo'), factor: 1.6 },
  { id: 'neon', label: 'Neon', image: img('sticker-neon'), factor: 1.4 },
];

export const STICKER_FINISH: Choice[] = [
  { id: 'none', label: 'No finishing', image: img('finish-none') },
  { id: 'gloss-lam', label: 'Gloss lamination', image: img('finish-gloss-lam'), factor: 1.15, recommended: true },
  { id: 'matte-lam', label: 'Matte lamination', image: img('finish-matte-lam'), factor: 1.15 },
  { id: 'velvet', label: 'Velvet lamination', image: img('finish-velvet'), factor: 1.3 },
];

export const STICKER_ADHESIVE: Choice[] = [
  { id: 'permanent', label: 'Permanent', detail: 'Stays put', recommended: true },
  { id: 'removable', label: 'Removable', detail: 'Peels off cleanly', factor: 1.1 },
  { id: 'strong', label: 'Extra strong', detail: 'Rough surfaces', factor: 1.15 },
];

/* ---------- clothing and gifts ---------- */

const sw = (id: string, label: string, swatch: string, recommended?: boolean): Choice => ({ id, label, swatch, recommended });

export const GARMENT_COLOURS: Choice[] = [
  sw('black', 'Black', '#16130f', true),
  sw('white', 'White', '#ffffff'),
  sw('navy', 'Navy', '#1f2a44'),
  sw('grey', 'Heather grey', '#9a968f'),
  sw('sand', 'Sand', '#d8c7a5'),
  sw('bottle', 'Bottle green', '#23412f'),
  sw('burgundy', 'Burgundy', '#5c1f28'),
  sw('royal', 'Royal blue', '#2b4fa0'),
];

export const PRINT_POSITION: Choice[] = [
  { id: 'front', label: 'Front', image: img('position-front'), recommended: true },
  { id: 'back', label: 'Back', image: img('position-back') },
  { id: 'both', label: 'Front and back', image: img('position-both'), factor: 1.6 },
  { id: 'chest', label: 'Left chest', image: img('position-chest'), factor: 0.8 },
];

export const PRINT_METHOD: Choice[] = [
  { id: 'dtf', label: 'Full-colour transfer', detail: 'Any design', recommended: true },
  { id: 'screen', label: 'Screen print', detail: 'Up to 3 colours', factor: 0.85 },
  { id: 'embroidery', label: 'Embroidery', detail: 'Stitched logo', factor: 1.35 },
];

export const MERCH_PRINT: Choice[] = [
  { id: '1col', label: '1 colour', detail: 'Logo print', recommended: true },
  { id: '2col', label: '2 colours', factor: 1.2 },
  { id: 'full', label: 'Full colour', factor: 1.45 },
  { id: 'engrave', label: 'Laser engraved', factor: 1.3 },
];

export const MUG_COLOURS: Choice[] = [
  sw('white', 'White', '#ffffff', true),
  sw('black', 'Black', '#16130f'),
  sw('cream', 'Cream', '#efe6d2'),
  sw('sage', 'Sage', '#a7b39a'),
];

export const BAG_COLOURS: Choice[] = [
  sw('natural', 'Natural', '#efe6d2', true),
  sw('black', 'Black', '#16130f'),
  sw('navy', 'Navy', '#1f2a44'),
  sw('olive', 'Olive', '#5b5a3a'),
];

export const PEN_COLOURS: Choice[] = [
  sw('black', 'Black', '#16130f', true),
  sw('navy', 'Navy', '#1f2a44'),
  sw('white', 'White', '#ffffff'),
  sw('gold', 'Champagne', '#c8a45d'),
];
