/**
 * The PrintBaskets catalogue: categories and every product with its options
 * and prices. Prices are placeholders (GBP, excl. VAT): edit the `runs(...)`
 * calls and option factors to set your own.
 */
import type { Category, Choice, LabelPhoto, OptionGroup, Product } from './types';
import { defaultSelection, priceFor } from './pricing';
import { PHOTOS } from './photos';
import {
  group, pick, recommend, runs, DELIVERY,
  PAPER_SIZES, BOOKLET_SIZES, CARD_SIZES, POSTER_SIZES, BANNER_SIZES, SIGN_SIZES, FLAG_SIZES, BEACH_FLAG_SIZES,
  STICKER_SIZES, LARGE_STICKER_SIZES,
  PAPER_MATERIALS, FLYER_THICKNESS, LEAFLET_THICKNESS, INNER_PAPER, COVER_PAPER, CARD_THICKNESS, POSTER_WEIGHT,
  SIDES, BUNDLING, LAMINATION, FOIL, CORNERS, ORIENTATION, PAGES, BOOK_PAGES,
  BANNER_MATERIALS, BANNER_FINISH, CABLE_TIES, BOARD_MATERIALS, BOARD_THICKNESS, SIGN_FINISH, MOUNTING,
  FLAG_MATERIALS, FLAG_PRINT, FLAG_FINISH, BEACH_FLAG_BASE,
  STICKER_SHAPES, STICKER_MATERIALS, STICKER_FINISH, STICKER_ADHESIVE,
  GARMENT_COLOURS, PRINT_POSITION, PRINT_METHOD, MERCH_PRINT, MUG_COLOURS, BAG_COLOURS, PEN_COLOURS,
} from './options';

const scene = (name: string) => `/images/products/${name}.svg`;
const opt = (name: string) => `/images/options/${name}.svg`;

export const CATEGORIES: Category[] = ([
  { slug: 'flyers-leaflets', name: 'Flyers & Leaflets', description: 'Flyers and folded leaflets in every size and paper', image: scene('classic-flyers') },
  { slug: 'booklets', name: 'Booklets', description: 'Stapled booklets, brochures, books and notebooks', image: scene('stapled-booklets') },
  { slug: 'business-cards', name: 'Business Cards', description: 'Business cards from everyday to luxury', image: scene('classic-business-cards') },
  { slug: 'posters', name: 'Posters', description: 'Posters, frames and poster stands', image: scene('standard-posters') },
  { slug: 'banners', name: 'Banners', description: 'Vinyl, mesh and roller banners', image: scene('pvc-vinyl-banners') },
  { slug: 'signs', name: 'Signs', description: 'Rigid signs and panels for inside and out', image: scene('foamex-signs') },
  { slug: 'flags', name: 'Flags', description: 'Flags, beach flags and accessories', image: scene('beach-flags') },
  { slug: 'stickers', name: 'Stickers', description: 'Stickers, labels and vinyl graphics', image: scene('individual-stickers') },
  { slug: 'gifts', name: 'Gifts', description: 'Branded bags, mugs, pens and bottles', image: scene('tote-bags') },
  { slug: 'clothing', name: 'Clothing', description: 'T-shirts, hoodies, polos and hats', image: scene('t-shirts') },
  { slug: 'eco', name: 'Eco', description: 'Recycled, recyclable and plastic-free products', image: scene('eco-flyers') },
] satisfies Category[]).map((c) => ({ ...c, image: PHOTOS[`category:${c.slug}`] ?? c.image }));

/* ---------------- building blocks ---------------- */

/** Where the "135gsm / paper" label sits on each bundle photo (see LabelPhoto), by bundling choice id. */
const BUNDLE_LABEL_SPOTS: Record<string, Omit<LabelPhoto, 'src'>> = {
  '25': { x: 493, y: 804, angle: -11, dark: true },
  '50': { x: 540, y: 792, angle: -11.5, dark: false },
  '100': { x: 568, y: 731, angle: -10, dark: false },
  '250': { x: 573, y: 763, angle: -11.5, dark: true },
  none: { x: 498, y: 868, angle: -11.5, dark: true },
};

type Draft = Omit<Product, 'slug' | 'name' | 'category' | 'fromPrice' | 'blurb' | 'image' | 'gallery'> & {
  gallery: string[];
};

const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function make(
  category: string,
  name: string,
  blurb: string,
  draft: Draft,
  extra: { slug?: string; image?: string; group?: string; eco?: boolean } = {},
): Product {
  const slug = extra.slug ?? slugify(name);
  const illustration = extra.image ? scene(extra.image) : scene(slug);
  // A real photo (see scripts/sync-photos.mjs) leads; the illustration follows it in the gallery.
  const photo = PHOTOS[slug];
  const image = photo ?? illustration;
  const extraPhoto = PHOTOS[`gallery:${slug}`]; // an extra photo shown second in the gallery
  const gallery = [...(photo ? [photo] : []), ...(extraPhoto ? [extraPhoto] : []), illustration, ...draft.gallery].slice(0, photo ? 5 : 4);
  // Option tile photos replace the illustrations: one linked to just this product ("option:<slug>/<name>")
  // wins over one linked everywhere ("option:<name>").
  const local = (src: string) => {
    const name = /\/images\/options\/([^/]+)\.svg$/.exec(src)?.[1];
    return (name && (PHOTOS[`option:${slug}/${name}`] ?? PHOTOS[`option:${name}`])) || src;
  };
  // Bundling tiles use a photo with a blank label (bundle-<id>-blank) that the page writes the chosen gsm and paper on.
  const labelPhoto = (groupId: string, c: Choice): LabelPhoto | undefined => {
    const src = groupId === 'bundling' ? PHOTOS[`bundle-${c.id}-blank`] : undefined;
    const spot = BUNDLE_LABEL_SPOTS[c.id];
    const paperMask = PHOTOS[`bundle-${c.id}-mask`];
    return src && spot ? { src, ...spot, ...(paperMask ? { paperMask } : {}) } : undefined;
  };
  const options = draft.options.map((g) => ({
    ...g,
    choices: g.choices.map((c) => {
      const lp = labelPhoto(g.id, c);
      return { ...c, ...(c.image ? { image: local(c.image) } : {}), ...(lp ? { labelPhoto: lp } : {}) };
    }),
  }));
  const base = { ...draft, options, image, gallery: gallery.map(local) };
  const selection = defaultSelection(base.options);
  const fromPrice = Math.min(...base.runs.map((r) => priceFor(base, selection, r.quantity)));
  return { ...base, slug, name, category, blurb, group: extra.group, eco: extra.eco, fromPrice };
}

const size = (choices: Choice[], defaultId?: string): OptionGroup =>
  group('size', 'Size', 'The finished, trimmed size.', 'size', choices, defaultId ?? choices.find((c) => c.recommended)?.id);
const material = (ids: string[], rec?: string): OptionGroup => {
  const choices = rec ? recommend(pick(PAPER_MATERIALS, ids), rec) : pick(PAPER_MATERIALS, ids);
  return group('material', 'Material type', 'The paper and its coating. Glossy makes colours pop, matte cuts glare and uncoated is easy to write on.', 'image', choices);
};
const thickness = (choices: Choice[], title = 'Paper thickness'): OptionGroup =>
  group('thickness', title, 'Higher gsm means a heavier, stiffer sheet.', 'image', choices, choices[0].id);
const sides = (defaultId = 'double') => group('sides', 'Printing options', 'Print on the front only, or on both sides.', 'image', SIDES, defaultId);
const bundling = () => group('bundling', 'Bundling', 'We can band your prints into stacks so they are easy to hand out.', 'image', BUNDLING);
const lamination = (choices = LAMINATION, defaultId = 'none') =>
  group('finishing', 'Finishing', 'A thin laminate protects the print and changes how it feels.', 'image', choices, defaultId);

/* ---------------- price lists ---------------- */

const FLYER_QTY = [25, 50, 100, 250, 500, 750, 1000, 1500, 2000, 2500, 3000, 5000, 7500, 10000, 15000, 20000, 25000];
const FLYER_FEATURED = [25, 100, 250, 500, 1000, 2500, 5000, 10000];
const flyerRuns = (scale = 1) => runs(FLYER_QTY, 14 * scale, 0.42 * scale, 0.62, FLYER_FEATURED, 5000);

const BOOK_QTY = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2000, 5000, 10000];
const BOOK_FEATURED = [1, 10, 25, 50, 100, 250, 500, 1000];
const bookRuns = (scale = 1) => runs(BOOK_QTY, 11 * scale, 1.9 * scale, 0.78, BOOK_FEATURED, 250);

const CARD_QTY = [50, 100, 250, 500, 1000, 2000, 2500, 5000, 10000, 25000];
const CARD_FEATURED = [50, 100, 250, 500, 1000, 2500, 5000, 10000];
const cardRuns = (scale = 1) => runs(CARD_QTY, 9.5 * scale, 0.28 * scale, 0.6, CARD_FEATURED, 500);

const POSTER_QTY = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000];
const POSTER_FEATURED = [1, 2, 5, 10, 25, 50, 100, 500];
const posterRuns = (scale = 1) => runs(POSTER_QTY, 12 * scale, 4.4 * scale, 0.66, POSTER_FEATURED, 10);

const LARGE_QTY = [1, 2, 3, 5, 10, 20, 50, 100];
const LARGE_FEATURED = [1, 2, 3, 5, 10, 20, 50, 100];
const largeRuns = (unitPrice: number) => runs(LARGE_QTY, unitPrice * 0.35, unitPrice * 0.65, 0.9, LARGE_FEATURED, 1);

const STICKER_QTY = [25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000];
const STICKER_FEATURED = [25, 50, 100, 250, 500, 1000, 2500, 5000];
const stickerRuns = (scale = 1) => runs(STICKER_QTY, 12 * scale, 0.5 * scale, 0.66, STICKER_FEATURED, 1000);

const MERCH_QTY = [10, 25, 50, 100, 250, 500, 1000, 2500];
const MERCH_FEATURED = MERCH_QTY;
const merchRuns = (unitPrice: number) => runs(MERCH_QTY, 25, unitPrice, 0.95, MERCH_FEATURED, 100);

const GARMENT_QTY = [1, 5, 10, 25, 50, 100, 250, 500];
const garmentRuns = (unitPrice: number) => runs(GARMENT_QTY, 6, unitPrice, 0.94, GARMENT_QTY, 25);

const HARDWARE_QTY = [1, 2, 5, 10, 25, 50];
const hardwareRuns = (unitPrice: number) => runs(HARDWARE_QTY, 0, unitPrice, 0.97, HARDWARE_QTY, 1);

/* ---------------- families ---------------- */

function flyer(opts: { materials?: string[]; rec?: string; thickness?: Choice[]; finishing?: OptionGroup; scale?: number }): Draft {
  const options = [
    size(PAPER_SIZES),
    material(opts.materials ?? ['glossy', 'matte', 'uncoated', 'recycled', 'silk', 'soft-touch', 'kraft'], opts.rec),
    thickness(opts.thickness ?? FLYER_THICKNESS),
    sides(),
    ...(opts.finishing ? [opts.finishing] : []),
    bundling(),
  ];
  return {
    options, runs: flyerRuns(opts.scale), defaultQuantity: 1000, unit: 'flyers', delivery: DELIVERY.fast, guidelines: 'print',
    gallery: [opt(`material-${options[1].choices[0].id}`), opt('sides-double'), opt('bundle-250')],
  };
}

function leaflet(fold: 'half' | 'tri' | 'z' | 'roll', opts: { materials?: string[]; rec?: string; scale?: number } = {}): Draft {
  const options = [
    size(pick(PAPER_SIZES, ['a5', 'a4', 'dl', 'a6', 'a3', 'sq-210']).map((c) => ({ ...c, recommended: c.id === 'a4' })), 'a4'),
    group('fold', 'Fold', 'How the sheet is folded.', 'image', [
      { id: fold, label: { half: 'Half fold', tri: 'Tri-fold', z: 'Z-fold', roll: 'Roll fold' }[fold], image: opt(`fold-${fold}`) },
    ]),
    material(opts.materials ?? ['glossy', 'matte', 'uncoated', 'recycled', 'silk'], opts.rec),
    thickness(LEAFLET_THICKNESS),
    bundling(),
  ];
  return {
    options, runs: flyerRuns((opts.scale ?? 1) * 1.35), defaultQuantity: 1000, unit: 'leaflets', delivery: DELIVERY.standard, guidelines: 'print',
    gallery: [opt(`fold-${fold}`), opt(`material-${options[2].choices[0].id}`), opt('bundle-100')],
  };
}

function booklet(opts: { sizes?: Choice[]; pages?: Choice[]; cover?: boolean; scale?: number; unit?: string; finishing?: boolean } = {}): Draft {
  const options = [
    size(opts.sizes ?? BOOKLET_SIZES),
    material(['glossy', 'silk', 'uncoated', 'recycled'], 'silk'),
    thickness(INNER_PAPER, 'Inner pages'),
    ...(opts.cover === false ? [] : [group('cover', 'Cover', 'The paper used for the front and back cover.', 'image', COVER_PAPER, '250')]),
    group('pages', 'Pages', 'Total pages including the cover.', 'text', opts.pages ?? PAGES),
    ...(opts.finishing === false ? [] : [lamination(pick(LAMINATION, ['none', 'matte-lam', 'gloss-lam', 'velvet']).map((c) => ({ ...c, label: c.id === 'none' ? 'No cover finish' : `${c.label} cover` })))]),
  ];
  return {
    options, runs: bookRuns(opts.scale), defaultQuantity: 250, unit: opts.unit ?? 'booklets', delivery: DELIVERY.books, guidelines: 'print',
    gallery: [opt('material-silk'), opt('thickness-170'), opt('finish-matte-lam')],
  };
}

function businessCard(opts: { materials?: string[]; rec?: string; finishing?: Choice[]; sizes?: string[]; sizeDefault?: string; scale?: number } = {}): Draft {
  const options = [
    size(opts.sizes ? pick(CARD_SIZES, opts.sizes) : CARD_SIZES, opts.sizeDefault ?? opts.sizes?.[0] ?? 'std'),
    material(opts.materials ?? ['matte', 'glossy', 'uncoated', 'recycled', 'kraft', 'seed'], opts.rec ?? 'matte'),
    thickness(CARD_THICKNESS),
    lamination(opts.finishing ?? LAMINATION, (opts.finishing ?? LAMINATION)[0].id),
    sides(),
    group('corners', 'Corners', 'Square corners, or rounded for a softer look.', 'image', CORNERS),
  ];
  return {
    options, runs: cardRuns(opts.scale), defaultQuantity: 500, unit: 'cards', delivery: DELIVERY.fast, guidelines: 'print',
    gallery: [opt('finish-matte-lam'), opt('corners-rounded'), opt('thickness-400')],
  };
}

function poster(opts: { sizes?: Choice[]; materials?: string[]; scale?: number; finishing?: boolean } = {}): Draft {
  const options = [
    size(opts.sizes ?? POSTER_SIZES),
    group('orientation', 'Orientation', 'Tall or wide.', 'image', ORIENTATION),
    material(opts.materials ?? ['glossy', 'matte', 'silk', 'recycled', 'synthetic'], 'matte'),
    thickness(POSTER_WEIGHT, 'Paper weight'),
    ...(opts.finishing === false ? [] : [lamination(pick(LAMINATION, ['none', 'gloss-lam', 'matte-lam']))]),
    sides('single'),
  ];
  return {
    options, runs: posterRuns(opts.scale), defaultQuantity: 10, unit: 'posters', delivery: DELIVERY.fast, guidelines: 'large-format',
    gallery: [opt('orientation-portrait'), opt('material-matte'), opt('finish-gloss-lam')],
  };
}

function banner(opts: { materials?: string[]; rec?: string; sizes?: Choice[]; unitPrice?: number; finish?: string[] } = {}): Draft {
  const mats = pick(BANNER_MATERIALS, opts.materials ?? ['budget-pvc', 'premium-pvc', 'blockout']);
  const options = [
    size(opts.sizes ?? BANNER_SIZES),
    group('material', 'Material', 'What the banner is printed on.', 'image', opts.rec ? recommend(mats, opts.rec) : mats, opts.rec ?? mats.find((m) => m.recommended)?.id),
    group('finishing', 'Finishing', 'How the edges are made so you can hang it.', 'image', pick(BANNER_FINISH, opts.finish ?? ['eyelets-50', 'eyelets-30', 'hem', 'pole-pockets']), 'eyelets-30'),
    group('ties', 'Fixings', 'Add ties to put it up straight away.', 'image', CABLE_TIES),
  ];
  return {
    options, runs: largeRuns(opts.unitPrice ?? 32), defaultQuantity: 1, unit: 'banners', delivery: DELIVERY.largeFormat, guidelines: 'large-format',
    gallery: [opt(`banner-${mats[0].id === 'mesh' ? 'mesh' : 'pvc'}`), opt('banner-eyelets'), opt('ties-included')],
  };
}

function rollerBanner(opts: { unitPrice: number; materials?: string[] }): Draft {
  const options = [
    size(BANNER_SIZES.slice(0, 0).concat([
      { id: '85x200', label: 'Standard', detail: '85 x 200 cm', widthMm: 850, heightMm: 2000, factor: 1, recommended: true },
      { id: '100x200', label: 'Wide', detail: '100 x 200 cm', widthMm: 1000, heightMm: 2000, factor: 1.15 },
      { id: '120x200', label: 'Extra wide', detail: '120 x 200 cm', widthMm: 1200, heightMm: 2000, factor: 1.35 },
      { id: '150x200', label: 'Jumbo', detail: '150 x 200 cm', widthMm: 1500, heightMm: 2000, factor: 1.7 },
    ])),
    group('material', 'Material', 'The printed banner that rolls into the base.', 'image', pick(BANNER_MATERIALS, opts.materials ?? ['premium-pvc', 'fabric', 'eco']), (opts.materials ?? ['premium-pvc'])[0]),
    group('case', 'Carry case', 'A padded bag for taking it to events.', 'text', [
      { id: 'bag', label: 'Carry bag', detail: 'Included', recommended: true },
      { id: 'hard', label: 'Hard case', add: 29 },
    ]),
  ];
  return {
    options, runs: hardwareRuns(opts.unitPrice), defaultQuantity: 1, unit: 'roller banners', delivery: DELIVERY.largeFormat, guidelines: 'large-format',
    gallery: [opt('banner-pvc'), opt('banner-fabric')],
  };
}

function sign(opts: { materials?: string[]; rec?: string; sizes?: Choice[]; unitPrice?: number; thickness?: boolean; sides?: boolean } = {}): Draft {
  const mats = pick(BOARD_MATERIALS, opts.materials ?? ['foamex', 'aluminium', 'correx', 'acrylic']);
  const options = [
    size(opts.sizes ?? SIGN_SIZES),
    group('material', 'Material', 'The board your design is printed on.', 'image', opts.rec ? recommend(mats, opts.rec) : mats, opts.rec ?? mats[0].id),
    ...(opts.thickness === false ? [] : [group('board', 'Board thickness', 'Thicker boards are stiffer and last longer outdoors.', 'text', BOARD_THICKNESS, '3')]),
    group('finishing', 'Finishing', 'Lamination protects the print from scratches and sunlight.', 'image', SIGN_FINISH, 'matte-lam'),
    group('mounting', 'Mounting', 'How you want to fix it up.', 'image', MOUNTING),
    ...(opts.sides === false ? [] : [sides('single')]),
  ];
  return {
    options, runs: largeRuns(opts.unitPrice ?? 24), defaultQuantity: 1, unit: 'signs', delivery: DELIVERY.largeFormat, guidelines: 'large-format',
    gallery: [opt(`board-${mats[0].id}`), opt('finish-matte-lam'), opt('mount-holes')],
  };
}

function flag(opts: { sizes?: Choice[]; unitPrice?: number; base?: boolean; finish?: boolean } = {}): Draft {
  const options = [
    size(opts.sizes ?? FLAG_SIZES),
    group('material', 'Material', 'The fabric the flag is printed on.', 'image', FLAG_MATERIALS, 'knitted'),
    group('print', 'Printing', 'Single-sided flags show a mirror image on the back.', 'image', FLAG_PRINT, 'single'),
    ...(opts.base ? [group('base', 'Base', 'What holds the pole up.', 'image', BEACH_FLAG_BASE, 'cross')] : []),
    ...(opts.finish === false || opts.base ? [] : [group('finishing', 'Finishing', 'How the flag attaches to the pole.', 'image', FLAG_FINISH, 'rope')]),
  ];
  return {
    options, runs: largeRuns(opts.unitPrice ?? 38), defaultQuantity: 1, unit: 'flags', delivery: DELIVERY.largeFormat, guidelines: 'large-format',
    gallery: [opt('flag-knitted'), opt('flag-double'), opt(opts.base ? 'base-cross' : 'flag-rope')],
  };
}

function accessory(unitPrice: number, choices: Choice[] = [], unit = 'items'): Draft {
  return {
    options: choices.length ? [group('variant', 'Type', 'Choose the version that fits your setup.', 'text', choices)] : [],
    runs: hardwareRuns(unitPrice), defaultQuantity: 1, unit, delivery: DELIVERY.standard, guidelines: 'hardware', gallery: [],
  };
}

function sticker(opts: { shapes?: string[]; materials?: string[]; rec?: string; sizes?: Choice[]; scale?: number; adhesive?: boolean; finishing?: boolean } = {}): Draft {
  const shapes = pick(STICKER_SHAPES, opts.shapes ?? ['round', 'square', 'rectangle', 'oval', 'custom']);
  const mats = pick(STICKER_MATERIALS, opts.materials ?? ['white', 'clear', 'paper', 'silver', 'holo']);
  const options = [
    group('shape', 'Shape', 'The outline your stickers are cut to.', 'image', shapes, shapes[0].id),
    size(opts.sizes ?? STICKER_SIZES),
    group('material', 'Material', 'The sticker film or paper.', 'image', opts.rec ? recommend(mats, opts.rec) : mats, opts.rec ?? mats[0].id),
    ...(opts.finishing === false ? [] : [group('finishing', 'Finishing', 'Lamination makes stickers last longer, especially outdoors.', 'image', STICKER_FINISH, 'gloss-lam')]),
    ...(opts.adhesive === false ? [] : [group('adhesive', 'Adhesive', 'How strongly the sticker holds.', 'text', STICKER_ADHESIVE)]),
  ];
  return {
    options, runs: stickerRuns(opts.scale), defaultQuantity: 1000, unit: 'stickers', delivery: DELIVERY.fast, guidelines: 'print',
    gallery: [opt(`shape-${shapes[0].id}`), opt(`sticker-${mats[0].id}`), opt('finish-gloss-lam')],
  };
}

function garment(unitPrice: number, colours: Choice[] = GARMENT_COLOURS): Draft {
  const options = [
    group('colour', 'Colour', 'Garment colour.', 'swatch', colours),
    group('position', 'Print position', 'Where your design goes.', 'image', PRINT_POSITION, 'front'),
    group('method', 'Print method', 'Transfers suit detailed designs; embroidery suits small logos.', 'text', PRINT_METHOD),
    group('sizes', 'Sizes', 'Tell us the size split after checkout.', 'text', [
      { id: 'mixed', label: 'Mixed sizes', detail: 'XS to 3XL', recommended: true },
      { id: 'one', label: 'One size for all' },
    ]),
  ];
  return {
    options, runs: garmentRuns(unitPrice), defaultQuantity: 25, unit: 'items', delivery: DELIVERY.merch, guidelines: 'apparel',
    gallery: [opt('position-front'), opt('position-back'), opt('position-chest')],
  };
}

function merch(unitPrice: number, colours: Choice[], print: Choice[] = MERCH_PRINT): Draft {
  const options = [
    group('colour', 'Colour', 'Product colour.', 'swatch', colours),
    group('print', 'Branding', 'How your logo is applied.', 'text', print),
  ];
  return { options, runs: merchRuns(unitPrice), defaultQuantity: 100, unit: 'items', delivery: DELIVERY.merch, guidelines: 'merch', gallery: [] };
}

/* ---------------- products ---------------- */

const F = 'flyers-leaflets';
const B = 'booklets';
const BC = 'business-cards';
const P = 'posters';
const BN = 'banners';
const S = 'signs';
const FL = 'flags';
const ST = 'stickers';
const G = 'gifts';
const C = 'clothing';

const lam = (ids: string[]) => pick(LAMINATION, ids);

export const PRODUCTS: Product[] = [
  /* Flyers & Leaflets */
  make(F, 'Classic Flyers', 'Single-sheet flyers in 11 sizes, from light door-drop paper to thick card.', flyer({}), { group: 'Flyers', slug: 'classic-flyers' }),
  make(F, 'Eco Flyers', 'Flyers on recycled and uncoated papers with a natural feel.', flyer({ materials: ['recycled', 'uncoated', 'kraft', 'seed'], rec: 'recycled' }), { group: 'Flyers', eco: true }),
  make(F, 'Special Finishing Flyers', 'Flyers with foil or spot UV details that catch the light.', flyer({ materials: ['soft-touch', 'matte', 'silk'], rec: 'soft-touch', finishing: group('finishing', 'Special finish', 'A foil or gloss detail on part of your design.', 'image', FOIL, 'gold'), scale: 1.2 }), { group: 'Flyers' }),
  make(F, 'Special Material Flyers', 'Flyers on metallic, pearl, kraft or tear-proof synthetic paper.', flyer({ materials: ['metallic-gold', 'metallic-silver', 'pearl', 'kraft', 'synthetic'], rec: 'pearl' }), { group: 'Flyers' }),
  make(F, 'Half-Fold Leaflets', 'One fold down the middle for four neat panels.', leaflet('half'), { group: 'Folded leaflets' }),
  make(F, 'Tri-Fold Leaflets', 'Two folds that wrap in, giving six panels.', leaflet('tri'), { group: 'Folded leaflets' }),
  make(F, 'Z-Fold Leaflets', 'Two folds in a zig-zag that open like a map.', leaflet('z'), { group: 'Folded leaflets' }),
  make(F, 'Roll-Fold Leaflets', 'Three or more panels that roll in on each other.', leaflet('roll', { scale: 1.2 }), { group: 'Folded leaflets' }),
  make(F, 'Silk Leaflets', 'Smooth silk paper with a soft sheen.', leaflet('tri', { materials: ['silk'] }), { group: 'By paper', image: 'leaflet-silk' }),
  make(F, 'Gloss Leaflets', 'High-gloss paper for bright, punchy colours.', leaflet('tri', { materials: ['glossy'] }), { group: 'By paper', image: 'leaflet-gloss' }),
  make(F, 'Uncoated Leaflets', 'Natural uncoated paper that is easy to write on.', leaflet('tri', { materials: ['uncoated'] }), { group: 'By paper', image: 'leaflet-uncoated' }),
  make(F, 'Recycled Leaflets', '100% recycled paper with a soft grey-white tone.', leaflet('tri', { materials: ['recycled'] }), { group: 'By paper', image: 'leaflet-recycled', eco: true }),
  make(F, 'Smooth Card Leaflets', 'Stiff, smooth card for leaflets that feel substantial.', leaflet('half', { materials: ['matte'], scale: 1.25 }), { group: 'By paper', image: 'leaflet-card' }),
  make(F, 'Natural Paper Leaflets', 'Uncoated paper made without optical brighteners.', leaflet('tri', { materials: ['uncoated'] }), { group: 'By paper', image: 'leaflet-natural', eco: true }),
  make(F, 'Agri-Waste Paper Leaflets', 'Paper made partly from leftover crop fibres.', leaflet('tri', { materials: ['recycled', 'kraft'] }), { group: 'By paper', image: 'leaflet-agri', eco: true }),
  make(F, 'Metallic Leaflets', 'Shimmering gold, silver or white metallic paper.', leaflet('half', { materials: ['metallic-gold', 'metallic-silver'], scale: 1.6 }), { group: 'By paper', image: 'leaflet-metallic' }),
  make(F, 'Pearl Leaflets', 'Paper with a subtle pearlescent shine.', leaflet('half', { materials: ['pearl'], scale: 1.5 }), { group: 'By paper', image: 'leaflet-pearl' }),
  make(F, 'Synthetic Paper Leaflets', 'Waterproof, tear-proof synthetic paper.', leaflet('half', { materials: ['synthetic'], scale: 1.7 }), { group: 'By paper', image: 'leaflet-synthetic' }),

  /* Booklets */
  make(B, 'Stapled Booklets', 'Saddle-stitched booklets from 8 to 96 pages.', booklet(), { group: 'Booklets & brochures' }),
  make(B, 'Perfect Bound Brochures', 'Glued square spine for a catalogue finish.', booklet({ pages: BOOK_PAGES, scale: 1.4 }), { group: 'Booklets & brochures' }),
  make(B, 'Folded Brochures', 'Multi-panel brochures folded from one sheet.', leaflet('tri', { scale: 1.3 }), { group: 'Booklets & brochures', image: 'folded-brochures' }),
  make(B, 'Wire Bound Booklets', 'Wire binding that lets pages lie completely flat.', booklet({ scale: 1.5 }), { group: 'Booklets & brochures' }),
  make(B, 'Loop-Stitched Brochures', 'Staples with loops so the brochure fits a ring binder.', booklet({ scale: 1.15 }), { group: 'Booklets & brochures' }),
  make(B, 'Magazines', 'Thin-paper magazines with a glossy cover.', booklet({ sizes: pick(BOOKLET_SIZES, ['a4', 'a5']), scale: 0.9, unit: 'magazines' }), { group: 'Booklets & brochures' }),
  make(B, 'Hardback Books', 'Glued hardback books with a printed wrap cover.', booklet({ pages: BOOK_PAGES, scale: 3.2, unit: 'books' }), { group: 'Books' }),
  make(B, 'Thread-Sewn Hardback Books', 'Stitched hardback books built to last.', booklet({ pages: BOOK_PAGES, scale: 3.8, unit: 'books' }), { group: 'Books' }),
  make(B, 'Order of Service', 'Folded order of service booklets for ceremonies.', booklet({ sizes: pick(BOOKLET_SIZES, ['a5', 'dl']), pages: PAGES.slice(0, 5), scale: 0.8 }), { group: 'Booklets & brochures' }),
  make(B, 'Spiral Bound Menus', 'Menus with a spiral binding and tough laminated pages.', booklet({ sizes: pick(BOOKLET_SIZES, ['a4', 'a5', 'dl']), pages: PAGES.slice(0, 6), scale: 1.6, unit: 'menus' }), { group: 'Booklets & brochures' }),
  make(B, 'Notebooks', 'Branded notebooks with lined, dotted or blank pages.', booklet({ sizes: pick(BOOKLET_SIZES, ['a5', 'a6', 'a4']), pages: BOOK_PAGES.slice(0, 5), scale: 1.8, unit: 'notebooks' }), { group: 'Stationery' }),
  make(B, 'Notepads', 'Glued tear-off notepads with your design on every sheet.', booklet({ sizes: pick(BOOKLET_SIZES, ['a5', 'a6', 'a4', 'dl']), pages: [{ id: '25', label: '25 sheets', factor: 1 }, { id: '50', label: '50 sheets', factor: 1.5 }, { id: '100', label: '100 sheets', factor: 2.4 }], cover: false, finishing: false, scale: 1.1, unit: 'notepads' }), { group: 'Stationery' }),
  make(B, 'Bookmarks', 'Printed bookmarks on sturdy card.', businessCard({ sizes: ['folded-l'], materials: ['matte', 'glossy', 'uncoated', 'recycled'], scale: 0.9 }), { group: 'Stationery' }),
  make(B, 'Brochure Holders', 'Clear acrylic stands for displaying brochures.', accessory(9.5, [
    { id: 'a4', label: 'A4 holder', recommended: true }, { id: 'a5', label: 'A5 holder', factor: 0.8 }, { id: 'dl', label: 'DL holder', factor: 0.7 },
  ], 'holders'), { group: 'Stationery' }),

  /* Business Cards */
  make(BC, 'Classic Business Cards', 'Everyday business cards on thick matte or gloss card.', businessCard({ finishing: lam(['matte-lam', 'none', 'gloss-lam', 'velvet', 'spot-uv']) })),
  make(BC, 'Eco Business Cards', 'Cards on recycled, kraft or plantable seed paper.', businessCard({ materials: ['recycled', 'kraft', 'seed', 'uncoated'], rec: 'recycled', finishing: lam(['none']) }), { eco: true }),
  make(BC, 'Deluxe Business Cards', 'Soft-touch cards with gold, silver or rose foil.', businessCard({ materials: ['soft-touch', 'matte'], rec: 'soft-touch', finishing: FOIL, scale: 1.8 })),
  make(BC, 'Special Material Business Cards', 'Cards on metallic, pearl or textured stock.', businessCard({ materials: ['metallic-gold', 'metallic-silver', 'pearl', 'kraft'], rec: 'pearl', scale: 1.5 })),
  make(BC, 'Multilayer Business Cards', 'Extra-thick cards with a coloured core you can see on the edge.', businessCard({ materials: ['matte', 'uncoated'], finishing: lam(['none', 'matte-lam']), scale: 2.2 })),
  make(BC, 'White Plastic Business Cards', 'Tough white plastic cards that will not bend or tear.', businessCard({ materials: ['synthetic'], finishing: lam(['none']), scale: 2 })),
  make(BC, 'Square Business Cards', 'Square 55 x 55 mm cards that stand out in a wallet.', businessCard({ sizes: ['square'] }), { image: 'square-business-cards' }),
  make(BC, 'American Size Business Cards', 'Slightly longer 90 x 50 mm cards.', businessCard({ sizes: ['us'] })),
  make(BC, 'Folded Business Cards', 'Cards that fold in half for twice the space.', businessCard({ sizes: ['folded-p', 'folded-l'], scale: 1.3 })),

  /* Posters */
  make(P, 'Standard Posters', 'Indoor posters from A4 to giant sizes.', poster(), { group: 'Posters' }),
  make(P, 'Blueback Posters', 'Blue-backed paper for pasting outdoors on billboards.', poster({ materials: ['matte'], scale: 0.9 }), { group: 'Posters' }),
  make(P, 'Waterproof Posters', 'Synthetic posters that survive rain and spills.', poster({ materials: ['synthetic'], scale: 1.4 }), { group: 'Posters' }),
  make(P, 'Custom Size Posters', 'Posters cut to the exact size you need.', poster({ scale: 1.15 }), { group: 'Posters' }),
  make(P, 'A3 Posters', 'A3 posters for notice boards and windows.', poster({ sizes: pick(POSTER_SIZES, ['a3']) }), { group: 'Posters by size' }),
  make(P, 'A2 Posters', 'A2 posters, the go-to size for shop windows.', poster({ sizes: pick(POSTER_SIZES, ['a2']) }), { group: 'Posters by size' }),
  make(P, 'A1 Posters', 'Large A1 posters for events and displays.', poster({ sizes: pick(POSTER_SIZES, ['a1']) }), { group: 'Posters by size' }),
  make(P, 'A0 Posters', 'Extra-large A0 posters that fill a wall.', poster({ sizes: pick(POSTER_SIZES, ['a0']) }), { group: 'Posters by size' }),
  make(P, 'Bus Stop Posters', 'Back-lit posters sized for street furniture.', poster({ sizes: [{ id: 'abri', label: 'Bus stop', detail: '1185 x 1750 mm', widthMm: 1185, heightMm: 1750, factor: 1 }], materials: ['glossy', 'synthetic'], scale: 6 }), { group: 'Special posters' }),
  make(P, 'Sticky Posters', 'Self-adhesive posters for walls and windows.', poster({ materials: ['matte', 'glossy'], scale: 1.6 }), { group: 'Special posters' }),
  make(P, 'Neon Posters', 'Fluorescent posters that glow under light.', poster({ materials: ['glossy'], scale: 1.3, finishing: false }), { group: 'Special posters' }),
  make(P, 'Outdoor Garden Posters', 'Weatherproof posters for gardens and fences.', poster({ materials: ['synthetic'], scale: 1.8 }), { group: 'Special posters' }),
  make(P, 'Posters with Hangers', 'Posters with wooden or plastic hanging rails.', poster({ scale: 2 }), { group: 'Special posters' }),
  make(P, 'Framed Posters', 'Posters delivered in a ready-to-hang frame.', poster({ sizes: pick(POSTER_SIZES, ['a3', 'a2', 'a1', '50x70']), scale: 3.5 }), { group: 'Special posters' }),
  make(P, 'Photo Posters', 'Photo-quality posters on satin photo paper.', poster({ materials: ['silk', 'glossy'], scale: 1.3 }), { group: 'Special posters' }),
  make(P, 'Poster Frames', 'Snap frames that make poster swaps quick.', accessory(24, [
    { id: 'a2', label: 'A2 frame', recommended: true }, { id: 'a1', label: 'A1 frame', factor: 1.4 }, { id: 'a0', label: 'A0 frame', factor: 2 },
  ], 'frames'), { group: 'Poster stands' }),
  make(P, 'A-Boards', 'Pavement A-boards with replaceable posters.', accessory(89, [
    { id: 'a1', label: 'A1 board', recommended: true }, { id: 'a0', label: 'A0 board', factor: 1.35 },
  ], 'boards'), { group: 'Poster stands' }),
  make(P, 'Swing Base Poster Stands', 'Weighted stands with a sprung frame that moves in the wind.', accessory(119, [], 'stands'), { group: 'Poster stands' }),
  make(P, 'Water Base Poster Stands', 'Outdoor poster stands with a water-filled base.', accessory(139, [], 'stands'), { group: 'Poster stands' }),

  /* Banners */
  make(BN, 'Custom Banners', 'Banners made to any size up to 25 metres.', banner({ materials: ['budget-pvc', 'premium-pvc', 'blockout', 'mesh', 'fabric'] }), { group: 'Banners' }),
  make(BN, 'PVC Vinyl Banners', 'Hard-wearing PVC banners for inside and out.', banner()),
  make(BN, 'Mesh Banners', 'Perforated banners that let wind pass through.', banner({ materials: ['mesh'], rec: 'mesh' }), { group: 'Banners' }),
  make(BN, 'Eco PVC-Free Banners', 'Banners on recyclable PVC-free material.', banner({ materials: ['eco', 'fabric'], rec: 'eco', unitPrice: 38 }), { group: 'Banners', eco: true }),
  make(BN, 'Construction Fence Banners', 'Mesh banners sized for site fencing panels.', banner({ materials: ['mesh', 'premium-pvc'], rec: 'mesh', sizes: pick(BANNER_SIZES, ['fence']), unitPrice: 30 }), { group: 'Fence & barrier' }),
  make(BN, 'Fence Banners', 'Banners with eyelets for railings and fences.', banner({ materials: ['mesh', 'premium-pvc'], rec: 'premium-pvc' }), { group: 'Fence & barrier' }),
  make(BN, 'Cafe Barriers', 'Printed barrier panels for pavement seating areas.', banner({ materials: ['fabric', 'premium-pvc'], rec: 'fabric', sizes: pick(BANNER_SIZES, ['crowd', 's']), unitPrice: 55, finish: ['pole-pockets', 'hem'] }), { group: 'Fence & barrier' }),
  make(BN, 'Scaffolding Banners', 'Giant mesh wraps for scaffolding.', banner({ materials: ['mesh'], rec: 'mesh', sizes: pick(BANNER_SIZES, ['fence', 'wide', 'xl']), unitPrice: 60 }), { group: 'Fence & barrier' }),
  make(BN, 'Backdrops', 'Fabric backdrops for photos, stages and press walls.', banner({ materials: ['fabric', 'blockout'], rec: 'fabric', sizes: pick(BANNER_SIZES, ['xl', 'wide', 'fence']), unitPrice: 75, finish: ['pole-pockets', 'eyelets-50', 'hem'] }), { group: 'Display' }),
  make(BN, 'Wall Banners', 'Fabric banners that hang flat on a wall.', banner({ materials: ['fabric'], rec: 'fabric', unitPrice: 42, finish: ['pole-pockets', 'eyelets-50'] }), { group: 'Display' }),
  make(BN, 'Roller Banners', 'Pull-up banners that roll into a base for easy transport.', rollerBanner({ unitPrice: 79 }), { group: 'Roller banners' }),
  make(BN, 'Budget Roller Banners', 'Lightweight pull-up banners at a lower price.', rollerBanner({ unitPrice: 49, materials: ['premium-pvc'] }), { group: 'Roller banners' }),
  make(BN, 'Cardboard Roller Banners', 'Pull-up banners with a recyclable cardboard base.', rollerBanner({ unitPrice: 69, materials: ['eco'] }), { group: 'Roller banners', eco: true }),

  /* Signs */
  make(S, 'Foamex Signs', 'Light, rigid PVC foam signs for indoor use.', sign({ materials: ['foamex'], unitPrice: 18 }), { group: 'By material' }),
  make(S, 'Aluminium Signs', 'Aluminium composite signs that last for years outdoors.', sign({ materials: ['aluminium'], unitPrice: 32 }), { group: 'By material' }),
  make(S, 'Correx Signs', 'Cheap, light fluted plastic signs for short campaigns.', sign({ materials: ['correx'], unitPrice: 12 }), { group: 'By material' }),
  make(S, 'HPL Signs', 'High-pressure laminate panels for very long outdoor life.', sign({ materials: ['hpl'], unitPrice: 55, thickness: false }), { group: 'By material' }),
  make(S, 'Acrylic Signs', 'Clear acrylic printed from behind for a glossy depth.', sign({ materials: ['acrylic'], unitPrice: 45 }), { group: 'By material' }),
  make(S, 'Magnetic Signs', 'Flexible magnetic sheets for vehicles and fridges.', sign({ materials: ['magnetic'], unitPrice: 22, thickness: false, sides: false }), { group: 'By material' }),
  make(S, 'Cardboard Signs', 'Recyclable honeycomb card signs for events.', sign({ materials: ['card'], unitPrice: 14, thickness: false }), { group: 'By material', eco: true }),
  make(S, 'Eco Correx Signs', 'Fluted signs made from recycled plastic.', sign({ materials: ['correx'], unitPrice: 14 }), { group: 'By material', eco: true, image: 'eco-correx-signs' }),
  make(S, 'PVC-Free Board Signs', 'Rigid signs on recyclable PVC-free board.', sign({ materials: ['pvc-free'], unitPrice: 22 }), { group: 'By material', eco: true }),
  make(S, 'Outdoor Panels', 'Weatherproof panels for outside walls and fences.', sign({ materials: ['aluminium', 'hpl', 'correx'], unitPrice: 30 }), { group: 'By use' }),
  make(S, 'Indoor Panels', 'Display panels for offices, shops and events.', sign({ materials: ['foamex', 'card', 'acrylic'], unitPrice: 18 }), { group: 'By use' }),
  make(S, 'Eco Signs', 'Signs on recyclable and plastic-free boards.', sign({ materials: ['card', 'pvc-free'], unitPrice: 18 }), { group: 'By use', eco: true }),
  make(S, 'Circular Signs', 'Round signs cut to a perfect circle.', sign({ sizes: [
    { id: '300', label: '30 cm', detail: '300 mm wide', widthMm: 300, heightMm: 300, factor: 0.6 },
    { id: '500', label: '50 cm', detail: '500 mm wide', widthMm: 500, heightMm: 500, factor: 1, recommended: true },
    { id: '800', label: '80 cm', detail: '800 mm wide', widthMm: 800, heightMm: 800, factor: 2.2 },
    { id: '1000', label: '100 cm', detail: '1000 mm wide', widthMm: 1000, heightMm: 1000, factor: 3.2 },
  ], unitPrice: 26 }), { group: 'By use' }),
  make(S, 'Estate Agent Boards', 'For-sale and to-let boards with posts.', sign({ materials: ['correx', 'aluminium'], sizes: pick(SIGN_SIZES, ['600x400', 'a1']), unitPrice: 20 }), { group: 'By use' }),
  make(S, 'Name and Door Signs', 'Small signs for doors, desks and reception areas.', sign({ materials: ['acrylic', 'aluminium', 'foamex'], sizes: pick(SIGN_SIZES, ['a4', 'a3']), unitPrice: 15, sides: false }), { group: 'By use' }),
  make(S, 'Bollard Wraps', 'Printed covers that slip over bollards.', sign({ materials: ['pvc-free'], sizes: pick(SIGN_SIZES, ['1000x500']), unitPrice: 28, thickness: false, sides: false }), { group: 'By use' }),
  make(S, 'Shop Front Panels', 'Large fascia panels for above your shop window.', sign({ materials: ['aluminium', 'hpl'], sizes: pick(SIGN_SIZES, ['1200x800', '2440x1220']), unitPrice: 85 }), { group: 'By use' }),
  make(S, 'Panels with Frame', 'Printed panels in an aluminium frame.', sign({ materials: ['aluminium', 'foamex'], unitPrice: 59 }), { group: 'By use' }),
  make(S, 'Lifesize Cut-outs', 'Freestanding cut-outs of people or products.', sign({ materials: ['foamex', 'card'], sizes: pick(SIGN_SIZES, ['2440x1220']), unitPrice: 95, thickness: false, sides: false }), { group: 'By use' }),
  make(S, 'Wall Circles', 'Round wall art panels with hidden fixings.', sign({ materials: ['aluminium', 'acrylic'], sizes: [
    { id: '400', label: '40 cm', detail: '400 mm wide', widthMm: 400, heightMm: 400, factor: 0.8 },
    { id: '600', label: '60 cm', detail: '600 mm wide', widthMm: 600, heightMm: 600, factor: 1, recommended: true },
    { id: '900', label: '90 cm', detail: '900 mm wide', widthMm: 900, heightMm: 900, factor: 1.9 },
  ], unitPrice: 49, sides: false }), { group: 'By use' }),
  make(S, 'Pavement Signs', 'Swinging pavement signs with printed inserts.', accessory(99, [
    { id: 'a1', label: 'A1 sign', recommended: true }, { id: 'a0', label: 'A0 sign', factor: 1.3 },
  ], 'signs'), { group: 'By use' }),

  /* Flags */
  make(FL, 'Custom Size Flags', 'Flags made to the exact size you need.', flag(), { group: 'Flags' }),
  make(FL, 'Facade Flags', 'Large flags for poles on the front of buildings.', flag({ sizes: pick(FLAG_SIZES, ['150x225', '200x300', '100x300']), unitPrice: 55 }), { group: 'Flags' }),
  make(FL, 'Banner Flags', 'Tall vertical flags with a top bar.', flag({ sizes: pick(FLAG_SIZES, ['100x300', '150x225']), unitPrice: 48 }), { group: 'Flags' }),
  make(FL, 'Beach Flags', 'Curved feather-shaped flags that stay readable in wind.', flag({ sizes: BEACH_FLAG_SIZES, unitPrice: 45, base: true }), { group: 'Beach flags' }),
  make(FL, 'Feather Flags', 'Tall feather flags made from recycled fabric.', flag({ sizes: BEACH_FLAG_SIZES, unitPrice: 49, base: true }), { group: 'Beach flags', eco: true }),
  make(FL, 'Teardrop Flags', 'Teardrop-shaped flags that hold their shape.', flag({ sizes: BEACH_FLAG_SIZES, unitPrice: 47, base: true }), { group: 'Beach flags', eco: true }),
  make(FL, 'Country Flags', 'National flags in standard sizes.', flag({ sizes: pick(FLAG_SIZES, ['60x90', '100x150', '150x225']), unitPrice: 22 }), { group: 'Flags' }),
  make(FL, 'Shop Flags', 'Flags that hang from a bracket outside your shop.', flag({ sizes: pick(FLAG_SIZES, ['60x90', '100x150']), unitPrice: 30 }), { group: 'Flags' }),
  make(FL, 'Window Flags', 'Small flags with suction cups for windows.', flag({ sizes: pick(FLAG_SIZES, ['60x90']), unitPrice: 18, finish: false }), { group: 'Flags' }),
  make(FL, 'Boat Flags', 'Hard-wearing flags for boats and yachts.', flag({ sizes: pick(FLAG_SIZES, ['60x90', '100x150']), unitPrice: 26 }), { group: 'Flags' }),
  make(FL, 'Golf Flags', 'Pin flags for golf greens.', flag({ sizes: [{ id: '30x50', label: 'Standard', detail: '30 x 50 cm', widthMm: 300, heightMm: 500, factor: 1, recommended: true }], unitPrice: 15 }), { group: 'Flags' }),
  make(FL, 'Bunting', 'Strings of printed pennants for events.', flag({ sizes: [{ id: '5m', label: '5 metres', detail: '20 pennants', widthMm: 5000, heightMm: 300, factor: 1, recommended: true }, { id: '10m', label: '10 metres', detail: '40 pennants', widthMm: 10000, heightMm: 300, factor: 1.8 }], unitPrice: 29, finish: false }), { group: 'Flags' }),
  make(FL, 'Flag Wall Mount', 'Aluminium bracket for hanging a flag from a wall.', accessory(34, [], 'mounts'), { group: 'Accessories' }),
  make(FL, 'Parasol Base', 'Heavy base for flag poles and parasols.', accessory(39, [], 'bases'), { group: 'Accessories' }),
  make(FL, 'Cross Foot', 'Folding metal cross foot for beach flags.', accessory(19, [], 'feet'), { group: 'Accessories' }),
  make(FL, 'Water Bag', 'Weight bag that sits over a cross foot.', accessory(12, [], 'bags'), { group: 'Accessories' }),
  make(FL, 'Flag Rotator', 'Spinning joint that stops flags wrapping round the pole.', accessory(14, [], 'rotators'), { group: 'Accessories' }),
  make(FL, 'Beach Flag Pole and Bag', 'Replacement pole set with carry bag.', accessory(35, [{ id: 'm', label: 'Medium', recommended: true }, { id: 'l', label: 'Large', factor: 1.2 }, { id: 'xl', label: 'Extra large', factor: 1.4 }], 'sets'), { group: 'Accessories' }),

  /* Stickers */
  make(ST, 'Individual Stickers', 'Stickers cut one by one, ready to hand out.', sticker(), { group: 'Stickers' }),
  make(ST, 'Stickers on a Roll', 'Labels on a roll for packing and products.', sticker({ shapes: ['round', 'rectangle', 'square', 'oval'], scale: 0.85 }), { group: 'Stickers' }),
  make(ST, 'Sticker Sheets', 'Several stickers on one A4, A5 or A6 sheet.', sticker({ shapes: ['custom', 'round', 'square'], scale: 1.1 }), { group: 'Stickers' }),
  make(ST, 'Large Vinyl Stickers', 'Large vinyl graphics for walls, windows and vehicles.', sticker({ shapes: ['rectangle', 'custom'], sizes: LARGE_STICKER_SIZES, materials: ['white', 'clear'], scale: 4 }), { group: 'Stickers' }),
  make(ST, 'Round Stickers', 'Circle stickers from 20 to 148 mm.', sticker({ shapes: ['round'] }), { group: 'By shape' }),
  make(ST, 'Square Stickers', 'Square stickers with sharp or rounded corners.', sticker({ shapes: ['square'] }), { group: 'By shape' }),
  make(ST, 'Oval Stickers', 'Oval stickers for labels and seals.', sticker({ shapes: ['oval'] }), { group: 'By shape' }),
  make(ST, 'Rectangle Stickers', 'Rectangular stickers for product labels.', sticker({ shapes: ['rectangle'] }), { group: 'By shape' }),
  make(ST, 'Custom Shape Stickers', 'Stickers cut around the outline of your design.', sticker({ shapes: ['custom'] }), { group: 'By shape' }),
  make(ST, 'Window Stickers', 'Stickers that read through the glass.', sticker({ shapes: ['rectangle', 'round', 'custom'], materials: ['clear', 'white'], rec: 'clear', sizes: LARGE_STICKER_SIZES, scale: 2.5 }), { group: 'By use' }),
  make(ST, 'Floor Stickers', 'Anti-slip floor graphics.', sticker({ shapes: ['round', 'rectangle', 'custom'], materials: ['white'], sizes: LARGE_STICKER_SIZES, scale: 3, finishing: false }), { group: 'By use' }),
  make(ST, 'Wall Stickers', 'Removable wall graphics that leave no marks.', sticker({ shapes: ['custom', 'rectangle'], materials: ['white'], sizes: LARGE_STICKER_SIZES, scale: 3 }), { group: 'By use' }),
  make(ST, 'Car Stickers', 'Weatherproof vinyl stickers for vehicles.', sticker({ shapes: ['custom', 'rectangle', 'round'], materials: ['white', 'clear'], sizes: LARGE_STICKER_SIZES, scale: 2.2 }), { group: 'By use' }),
  make(ST, 'Laptop Stickers', 'Durable vinyl stickers for laptops and water bottles.', sticker({ shapes: ['custom', 'round'], materials: ['white', 'holo', 'clear'] }), { group: 'By use' }),
  make(ST, 'Bumper Stickers', 'Long stickers for car bumpers.', sticker({ shapes: ['rectangle'], sizes: [{ id: '297x75', label: 'Bumper', detail: '297 x 75 mm', widthMm: 297, heightMm: 75, factor: 1, recommended: true }], materials: ['white'], scale: 1.6 }), { group: 'By use' }),
  make(ST, 'Bottle Labels', 'Waterproof labels cut to fit bottles and jars.', sticker({ shapes: ['rectangle', 'oval', 'custom'], materials: ['white', 'clear', 'paper', 'kraft'] }), { group: 'By use' }),
  make(ST, 'Envelope Stickers', 'Seals and return-address stickers for envelopes.', sticker({ shapes: ['round', 'rectangle'], materials: ['paper', 'white', 'kraft'], scale: 0.8 }), { group: 'By use' }),
  make(ST, 'Labels on a Roll without Dispenser', 'Rolls of labels for printers and hand application.', sticker({ shapes: ['rectangle', 'round'], scale: 0.8 }), { group: 'By use' }),
  make(ST, 'Magnetic Stickers', 'Flexible magnets with your design.', sticker({ shapes: ['rectangle', 'round', 'custom'], materials: ['white'], scale: 2, adhesive: false }), { group: 'By use' }),
  make(ST, 'Reflective Stickers', 'Stickers that shine back in headlights.', sticker({ shapes: ['round', 'rectangle', 'custom'], materials: ['silver', 'white'], rec: 'silver', scale: 1.8 }), { group: 'By use' }),
  make(ST, 'White Film Stickers', 'Bright white vinyl stickers, the all-rounder.', sticker({ materials: ['white'] }), { group: 'By material' }),
  make(ST, 'Transparent Stickers', 'Clear stickers that let the surface show through.', sticker({ materials: ['clear'] }), { group: 'By material' }),
  make(ST, 'Paper Stickers', 'Uncoated paper stickers you can write on.', sticker({ materials: ['paper'], finishing: false }), { group: 'By material' }),
  make(ST, 'Eco Stickers', 'Paper stickers with a solvent-free adhesive.', sticker({ materials: ['paper', 'kraft'], finishing: false }), { group: 'By material', eco: true }),
  make(ST, 'Neon Stickers', 'Fluorescent stickers that grab attention.', sticker({ materials: ['neon'] }), { group: 'By material' }),
  make(ST, 'Silver Stickers', 'Brushed silver stickers for a metallic look.', sticker({ materials: ['silver'] }), { group: 'By material' }),
  make(ST, 'Kraft Stickers', 'Brown kraft paper stickers for a natural look.', sticker({ materials: ['kraft'], finishing: false }), { group: 'By material', eco: true }),
  make(ST, 'Domed Stickers', 'Stickers with a clear raised resin dome.', sticker({ shapes: ['round', 'square', 'custom'], sizes: STICKER_SIZES.slice(0, 5), materials: ['white', 'silver'], scale: 3, finishing: false }), { group: 'By material' }),

  /* Gifts */
  make(G, 'Tote Bags', 'Cotton tote bags with long handles.', merch(2.4, BAG_COLOURS), { group: 'Bags' }),
  make(G, 'Recycled Cotton Bags', 'Bags made from recycled cotton.', merch(2.8, BAG_COLOURS), { group: 'Bags', eco: true }),
  make(G, 'A5 Hardcover Notebooks', 'Hardcover notebooks with an elastic closure.', merch(3.9, PEN_COLOURS, pick(MERCH_PRINT, ['1col', 'full', 'engrave'])), { group: 'Office' }),
  make(G, 'Matte Pens', 'Smooth-writing pens with a soft matte barrel.', merch(0.55, PEN_COLOURS), { group: 'Office' }),
  make(G, 'Ballpoint Pens', 'Everyday click pens with your logo.', merch(0.3, PEN_COLOURS), { group: 'Office' }),
  make(G, 'Ceramic Mugs', 'Classic 330 ml ceramic mugs.', merch(2.1, MUG_COLOURS, pick(MERCH_PRINT, ['1col', 'full'])), { group: 'Drinkware' }),
  make(G, 'Drinking Bottles', 'Single-wall 500 ml metal bottles.', merch(4.2, PEN_COLOURS, pick(MERCH_PRINT, ['1col', 'engrave', 'full'])), { group: 'Drinkware' }),
  make(G, 'Recycled Water Bottles', '500 ml bottles made from recycled plastic.', merch(2.6, MUG_COLOURS), { group: 'Drinkware', eco: true }),
  make(G, 'Reusable Cups', 'Reusable cups for events and coffee.', merch(1.2, MUG_COLOURS), { group: 'Drinkware', eco: true }),
  make(G, 'Plantable Postcards', 'Postcards on seed paper that grows wildflowers.', businessCard({ sizes: ['folded-p'], materials: ['seed'], finishing: lam(['none']), scale: 1.6 }), { group: 'Paper gifts', eco: true }),
  make(G, 'Eco Bookmarks', 'Bookmarks on recycled card.', businessCard({ sizes: ['folded-l'], materials: ['recycled', 'kraft'], finishing: lam(['none']) }), { group: 'Paper gifts', eco: true }),

  /* Clothing */
  make(C, 'T-Shirts', 'Classic cotton t-shirts printed with your design.', garment(4.5), { group: 'T-shirts' }),
  make(C, 'Budget T-Shirts', 'Lower-cost tees for events and giveaways.', garment(2.9), { group: 'T-shirts' }),
  make(C, 'Sustainable T-Shirts', 'Organic cotton t-shirts.', garment(6.5), { group: 'T-shirts', eco: true }),
  make(C, 'Recycled T-Shirts', 'T-shirts made from recycled cotton and polyester.', garment(7.2), { group: 'T-shirts', eco: true }),
  make(C, 'Kids T-Shirts', 'Soft cotton tees in children’s sizes.', garment(3.9), { group: 'T-shirts' }),
  make(C, 'Hoodies', 'Warm pull-over hoodies with a front pocket.', garment(13), { group: 'Hoodies & sweats' }),
  make(C, 'Recycled Hoodies', 'Hoodies made from recycled fibres.', garment(18), { group: 'Hoodies & sweats', eco: true }),
  make(C, 'Relaxed Fit Hoodies', 'Oversized, relaxed-fit hoodies.', garment(19), { group: 'Hoodies & sweats', eco: true }),
  make(C, 'Crew Neck Sweatshirts', 'Undyed recycled crew neck sweatshirts.', garment(14, GARMENT_COLOURS.slice(0, 5)), { group: 'Hoodies & sweats', eco: true }),
  make(C, 'Polo Shirts', 'Smart pique polo shirts.', garment(8.5), { group: 'Polos & workwear' }),
  make(C, 'Sustainable Polo Shirts', 'Organic cotton polo shirts.', garment(11), { group: 'Polos & workwear', eco: true }),
  make(C, 'Workwear', 'Tough jackets, fleeces and hi-vis for the job.', garment(16), { group: 'Polos & workwear' }),
  make(C, 'Sportswear', 'Breathable sports tops for teams and clubs.', garment(7.5), { group: 'Polos & workwear' }),
  make(C, 'Caps', 'Six-panel caps with an embroidered or printed logo.', garment(4.2), { group: 'Hats' }),
  make(C, 'Beanies', 'Knitted beanies with a woven or embroidered badge.', garment(3.8), { group: 'Hats' }),
  make(C, 'Bucket Hats', 'Cotton bucket hats.', garment(5.2), { group: 'Hats' }),
];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function productsInCategory(slug: string): Product[] {
  return slug === 'eco' ? PRODUCTS.filter((p) => p.eco) : PRODUCTS.filter((p) => p.category === slug);
}

/** Products from the same category, for "You might also be interested in". */
export function relatedProducts(product: Product, count = 4): Product[] {
  const same = productsInCategory(product.category).filter((p) => p.slug !== product.slug);
  const sameGroup = same.filter((p) => p.group === product.group);
  return [...sameGroup, ...same.filter((p) => p.group !== product.group)].slice(0, count);
}
