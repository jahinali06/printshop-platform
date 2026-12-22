/**
 * Product catalogue types. Everything here is plain data so a server page can
 * pass a product straight to the client-side configurator.
 */

export type TileKind = 'size' | 'image' | 'swatch' | 'text';

export interface Choice {
  id: string;
  label: string;
  /** Second line under the label, e.g. "148 x 210 mm" or "170 gsm". */
  detail?: string;
  /** Multiplier on the run price. Default 1. */
  factor?: number;
  /** Fixed amount added to the order, in GBP excl. VAT. Default 0. */
  add?: number;
  recommended?: boolean;
  /** Tile picture for kind "image". */
  image?: string;
  /** A photo with a blank label that the page writes the selected gsm and paper on (bundling tiles). */
  labelPhoto?: LabelPhoto;
  /** Colour for kind "swatch". */
  swatch?: string;
  /** Finished size for kind "size", in mm. */
  widthMm?: number;
  heightMm?: number;
}

/**
 * Where to write a label on a photo: the start of the paper name's baseline in a 1254 x 1254 frame,
 * the label's slant in degrees, and whether the text is dark (on gold) or light (on black).
 */
export interface LabelPhoto {
  src: string;
  /** Optional mask (white = bare paper) that is tinted with the chosen paper's colour. */
  paperMask?: string;
  x: number;
  y: number;
  angle: number;
  dark: boolean;
}

export interface OptionGroup {
  id: string;
  title: string;
  /** Tooltip text next to the title. */
  info: string;
  kind: TileKind;
  choices: Choice[];
  /** Id of the choice selected at first. Defaults to the first choice. */
  defaultId?: string;
}

export interface PrintRun {
  quantity: number;
  /** Price for this quantity before option multipliers, GBP excl. VAT. */
  price: number;
  /** Shown before "Show all quantities" is clicked. */
  featured?: boolean;
  recommended?: boolean;
}

export interface DeliveryOption {
  id: string;
  label: string;
  /** Working days after the artwork deadline. */
  workingDays: number;
  /** Extra working days for the "latest" date. */
  windowDays: number;
  surchargeRate: number;
  surchargeMin: number;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  /** Scene image used on category cards. */
  image: string;
}

export interface Product {
  slug: string;
  name: string;
  /** Category slug. Eco products also appear under the Eco category. */
  category: string;
  /** Optional heading the product is grouped under on its category page. */
  group?: string;
  eco?: boolean;
  /** Short text shown on cards and at the top of the description. */
  blurb: string;
  /** Main image, then extra gallery images. */
  image: string;
  gallery: string[];
  options: OptionGroup[];
  runs: PrintRun[];
  defaultQuantity: number;
  /** Word used for the quantity, e.g. "flyers", "banners". */
  unit: string;
  delivery: DeliveryOption[];
  /** Which set of design guidelines applies. */
  guidelines: 'print' | 'large-format' | 'apparel' | 'merch' | 'hardware';
  /** "From" price for cards, worked out from the cheapest run with default options. */
  fromPrice: number;
}
