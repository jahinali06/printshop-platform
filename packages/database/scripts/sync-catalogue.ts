/**
 * Copies the website's product catalogue (apps/web/lib/catalogue) into the database:
 * categories, products, photos, option groups with their choices, and quantity price tiers.
 *
 * Run from the repo root:  npx --yes pnpm@12.21.0 --filter @printbaskets/database db:sync-catalogue
 * Safe to run again: categories and products are matched by slug and updated, and each product's
 * photos, options and price tiers are replaced with the current ones.
 *
 * The website's option multipliers ("factor", e.g. thick paper costs 1.2x) have no column in the
 * database, so the website files stay the source of truth for pricing; the database gets each
 * choice's fixed add-on price (priceDelta) and the base quantity price tiers.
 */
import { PrismaClient, OptionType, ProductType } from '@prisma/client';
import { CATEGORIES, PRODUCTS } from '../../../apps/web/lib/catalogue/products';

const prisma = new PrismaClient();

const TYPE_BY_CATEGORY: Record<string, ProductType> = {
  'flyers-leaflets': 'BUSINESS_PRINTING',
  booklets: 'BUSINESS_PRINTING',
  'business-cards': 'BUSINESS_PRINTING',
  posters: 'BUSINESS_PRINTING',
  banners: 'SIGNS_DISPLAYS',
  signs: 'SIGNS_DISPLAYS',
  flags: 'SIGNS_DISPLAYS',
  stickers: 'STICKERS_PACKAGING',
  gifts: 'PERSONALISED_GIFTS',
  clothing: 'CLOTHING',
};

const OPTION_TYPE: Record<string, OptionType> = {
  size: 'SIZE',
  material: 'MATERIAL',
  cover: 'MATERIAL',
  finishing: 'FINISH',
  lamination: 'FINISH',
};

async function main() {
  const categoryIds = new Map<string, string>();
  for (const [i, c] of CATEGORIES.entries()) {
    const data = { name: c.name, description: c.description, imageUrl: c.image, sortOrder: i, status: 'ACTIVE' as const };
    const row = await prisma.category.upsert({ where: { slug: c.slug }, update: data, create: { slug: c.slug, ...data } });
    categoryIds.set(c.slug, row.id);
  }
  console.log(`categories: ${CATEGORIES.length}`);

  let values = 0;
  for (const [i, p] of PRODUCTS.entries()) {
    const categoryId = categoryIds.get(p.category);
    if (!categoryId) throw new Error(`No category "${p.category}" for ${p.slug}`);
    const standard = p.delivery.find((d) => d.id === 'standard') ?? p.delivery[0];
    const data = {
      name: p.name,
      description: p.blurb,
      shortDesc: p.blurb,
      categoryId,
      type: TYPE_BY_CATEGORY[p.category] ?? ('PROMOTIONAL' as ProductType),
      status: 'ACTIVE' as const,
      basePrice: p.fromPrice,
      requiresArtwork: true,
      allowsDesign: true,
      minQuantity: Math.min(...p.runs.map((r) => r.quantity)),
      maxQuantity: Math.max(...p.runs.map((r) => r.quantity)),
      productionDays: standard?.workingDays ?? 5,
      sortOrder: i,
    };
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: { slug: p.slug, sku: `PB-${p.slug.toUpperCase()}`, ...data },
    });

    // Replace this product's photos, options and price tiers with the current catalogue.
    await prisma.$transaction([
      prisma.productImage.deleteMany({ where: { productId: product.id } }),
      prisma.productOption.deleteMany({ where: { productId: product.id } }),
      prisma.pricingRule.deleteMany({ where: { productId: product.id } }),
      prisma.productImage.createMany({
        data: [p.image, ...p.gallery.filter((g) => g !== p.image)].map((url, k) => ({
          productId: product.id, url, altText: p.name, sortOrder: k, isPrimary: k === 0,
        })),
      }),
      ...p.options.map((g, k) =>
        prisma.productOption.create({
          data: {
            productId: product.id,
            name: g.id,
            label: g.title,
            type: g.kind === 'swatch' ? 'COLOR' : OPTION_TYPE[g.id] ?? 'SELECT',
            required: true,
            sortOrder: k,
            values: {
              create: g.choices.map((c, n) => ({
                value: c.id,
                label: c.detail ? `${c.label} (${c.detail})` : c.label,
                priceDelta: c.add ?? 0,
                sortOrder: n,
              })),
            },
          },
        }),
      ),
      prisma.pricingRule.create({
        data: {
          productId: product.id,
          name: 'Website quantity prices',
          type: 'QUANTITY_TIER',
          basePrice: p.fromPrice,
          quantityTiers: {
            create: [...p.runs].sort((a, b) => a.quantity - b.quantity).map((r, n, all) => ({
              minQuantity: r.quantity,
              maxQuantity: all[n + 1] ? all[n + 1].quantity - 1 : null,
              price: r.price,
            })),
          },
        },
      }),
    ]);
    values += p.options.reduce((m, g) => m + g.choices.length, 0);
    if ((i + 1) % 20 === 0) console.log(`products: ${i + 1}/${PRODUCTS.length}`);
  }
  console.log(`products: ${PRODUCTS.length}, option choices: ${values}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
