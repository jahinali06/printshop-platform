'use client';

import Link from 'next/link';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronLeft, Info, CalendarDays, Leaf, Check, Pencil } from 'lucide-react';
import { cn, slugId } from '@/lib/utils';
import { useCart } from '@/contexts/cart-context';
import { useAuth } from '@/contexts/auth-context';
import { apiClient } from '@/lib/api-client';
import type { Choice, LabelPhoto, OptionGroup, Product } from '@/lib/catalogue/types';
import { LabelledPhoto } from './labelled-photo';
import {
  VAT_RATE,
  Selection,
  defaultSelection,
  priceFor,
  deliverySurcharge,
  addWorkingDays,
  artworkDeadline,
} from '@/lib/catalogue/pricing';

export interface RelatedCard {
  slug: string;
  name: string;
  image: string;
  eco?: boolean;
}

const SECTIONS = [
  { id: 'description', tab: 'Product info', title: 'Description' },
  { id: 'specifications', tab: 'Specifications', title: 'Product specifications' },
  { id: 'design', tab: 'Design guidelines', title: 'Design guidelines' },
  { id: 'ordering', tab: 'Ordering process', title: 'Ordering process' },
] as const;
type SectionId = (typeof SECTIONS)[number]['id'];

const gbp = (n: number) => `£${n.toFixed(2)}`;
const qty = (n: number) => n.toLocaleString('en-GB');
const longDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/** Label for the chosen option: adds the detail when several choices share a label. */
function choiceLabel(group: OptionGroup, choice: Choice): string {
  const shared = group.choices.filter((c) => c.label === choice.label).length > 1;
  return shared && choice.detail ? `${choice.label} ${choice.detail}` : choice.label;
}

export function ProductConfigurator({
  product,
  categoryName,
  related,
}: {
  product: Product;
  categoryName: string;
  related: RelatedCard[];
}) {
  const { addItem, replaceItem, items: cartItems } = useCart();
  const router = useRouter();
  const [selection, setSelection] = useState<Selection>(() => defaultSelection(product.options));
  const [quantity, setQuantity] = useState(product.defaultQuantity);
  const [deliveryId, setDeliveryId] = useState(product.delivery[0].id);
  const [activeImage, setActiveImage] = useState(0);
  // The option the visitor clicked last, shown in the main image until they pick a thumbnail.
  const [preview, setPreview] = useState<{ src?: string; label: string; photo?: LabelPhoto } | null>(null);
  const [showAllRuns, setShowAllRuns] = useState(false);
  const [openSection, setOpenSection] = useState<SectionId | null>('description');
  const [now, setNow] = useState<Date | null>(null);
  const [added, setAdded] = useState(false);
  const { user } = useAuth();
  const [quoteState, setQuoteState] = useState<{ busy?: boolean; ok?: string; error?: string }>({});

  // Dates depend on the visitor's clock, so work them out in the browser only.
  useEffect(() => setNow(new Date()), []);

  // Opened from the basket's "Edit options" link (?edit=<basket line>): fill in that item's choices.
  const [editingId, setEditingId] = useState<string | null>(null);
  const editLoaded = useRef(false);
  useEffect(() => {
    if (editLoaded.current) return;
    const id = new URLSearchParams(window.location.search).get('edit');
    if (!id) return;
    // The basket is read from storage after the first render, so wait until the item shows up.
    const item = cartItems.find((i) => i.id === id && i.productId === product.slug && i.config);
    if (!item?.config) return;
    editLoaded.current = true;
    const { selection: saved, quantity: savedQty, deliveryId: savedDelivery } = item.config;
    // Keep only choices that still exist for this product.
    const next = defaultSelection(product.options);
    for (const g of product.options) {
      if (g.choices.some((c) => c.id === saved[g.id])) next[g.id] = saved[g.id];
    }
    setSelection(next);
    if (product.runs.some((r) => r.quantity === savedQty)) setQuantity(savedQty);
    if (product.delivery.some((d) => d.id === savedDelivery)) setDeliveryId(savedDelivery);
    setEditingId(id);
  }, [cartItems, product]);

  const choose = (groupId: string, choiceId: string) => {
    setSelection((s) => ({ ...s, [groupId]: choiceId }));
    setAdded(false);
    setQuoteState({});
    const g = product.options.find((x) => x.id === groupId);
    const c = g?.choices.find((x) => x.id === choiceId);
    if (g && c) setPreview((p) => ({ src: c.image ?? p?.src, label: `${g.title}: ${choiceLabel(g, c)}`, photo: c.labelPhoto }));
  };


  const label = bundleLabel(product, selection);
  // Gallery pictures that are bundle photos get the same live label as the bundling tiles.
  const galleryLabelPhoto = (src: string) =>
    product.options.find((g) => g.id === 'bundling')?.choices.find((c) => c.image === src)?.labelPhoto;
  const mainPhoto = preview ? preview.photo : galleryLabelPhoto(product.gallery[activeImage]);

  const price = priceFor(product, selection, quantity);
  const delivery = product.delivery.find((d) => d.id === deliveryId) ?? product.delivery[0];
  const surcharge = deliverySurcharge(delivery, price);
  const total = Math.round((price + surcharge) * 100) / 100;

  const deadline = useMemo(() => (now ? artworkDeadline(now) : null), [now]);
  const deliveryDates = product.delivery.map((option) => {
    if (!deadline) return { option, earliest: null as Date | null, latest: null as Date | null };
    const earliest = addWorkingDays(deadline, option.workingDays);
    return { option, earliest, latest: addWorkingDays(earliest, option.windowDays) };
  });
  const chosenDate = deliveryDates.find((d) => d.option.id === deliveryId)?.earliest;

  const summary: Record<string, string> = {};
  for (const g of product.options) {
    const c = g.choices.find((x) => x.id === selection[g.id]);
    if (c) summary[g.title] = c.detail && !choiceLabel(g, c).includes(c.detail) ? `${choiceLabel(g, c)} (${c.detail})` : choiceLabel(g, c);
  }
  summary.Quantity = qty(quantity);
  summary.Delivery = chosenDate ? `${delivery.label}, ${shortDate(chosenDate)}` : delivery.label;

  const basketLine = () => ({
      productId: product.slug,
      name: product.name,
      slug: product.slug,
      sku: [product.slug, ...Object.values(selection)].join('-').toUpperCase(),
      quantity: 1,
      price: total,
      image: product.image,
      options: summary,
      config: { selection, quantity, deliveryId },
  });

  const handleAddToCart = () => {
    const line = basketLine();
    if (editingId && cartItems.some((i) => i.id === editingId)) {
      replaceItem(editingId, line);
      router.push('/cart');
      return;
    }
    addItem(line);
    setAdded(true);
  };

  // Saves this exact configuration and price as a quote in the customer's account (valid 30 days).
  const saveQuote = async () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setQuoteState({ busy: true });
    const line = basketLine();
    try {
      const q = await apiClient.createQuote([{ ...line, id: `${line.productId}-quote` }]);
      setQuoteState({ ok: `Quote ${q.quoteNumber} saved to your account, valid for 30 days.` });
    } catch (e) {
      setQuoteState({ error: (e as Error).message || 'Could not save the quote. Please try again.' });
    }
  };

  const goToSection = (id: SectionId) => {
    setOpenSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const featuredRuns = product.runs.filter((r) => r.featured);
  const visibleRuns = showAllRuns || featuredRuns.length === product.runs.length ? product.runs : featuredRuns;

  return (
    <main className="flex-1 bg-white">
      <div className="container mx-auto max-w-7xl px-6 py-6">
        {/* Back + breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <Link
            href={`/categories/${product.category}`}
            className="inline-flex items-center gap-1 rounded border border-gray-300 px-4 py-2 text-sm font-medium text-primary hover:border-primary"
          >
            <ChevronLeft className="h-4 w-4" /> Back
          </Link>
          <nav className="text-sm text-gray-700">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-1 text-gray-400">/</span>
            <Link href={`/categories/${product.category}`} className="hover:text-primary">{categoryName}</Link>
            {product.group && (
              <>
                <span className="mx-1 text-gray-400">/</span>
                <Link href={`/categories/${product.category}#${slugId(product.group)}`} className="hover:text-primary">{product.group}</Link>
              </>
            )}
            <span className="mx-1 text-gray-400">/</span>
            <span className="text-gray-500">{product.name}</span>
          </nav>
        </div>

        {/* Top: gallery left, options right */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="lg:sticky lg:top-40 lg:self-start">
            <h1 className="font-heading text-3xl font-bold text-gray-900 md:text-4xl">{product.name}</h1>
            <div className="mb-6 mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {SECTIONS.map((s) => (
                <button key={s.id} onClick={() => goToSection(s.id)} className="text-primary underline underline-offset-2 hover:text-primary-dark">
                  {s.tab}
                </button>
              ))}
            </div>

            <div className="relative aspect-square overflow-hidden rounded-3xl bg-gray-100">
              {mainPhoto ? (
                <LabelledPhoto key={mainPhoto.src} photo={mainPhoto} {...label} className="h-full w-full animate-[fadeIn_0.25s_ease-out]" />
              ) : (
                <img
                  key={preview?.src ?? product.gallery[activeImage]}
                  src={preview?.src ?? product.gallery[activeImage]}
                  alt={preview ? `${product.name}, ${preview.label}` : product.name}
                  className="h-full w-full animate-[fadeIn_0.25s_ease-out] object-cover"
                />
              )}
              {preview && (
                <div className={cn('absolute inset-x-4 flex items-center justify-between gap-3 rounded-full bg-primary-dark/85 px-4 py-2 text-sm text-white backdrop-blur', product.eco ? 'top-14' : 'top-4')}>
                  <span>
                    <span className="text-accent">You chose</span> {preview.label}
                  </span>
                  <button onClick={() => setPreview(null)} className="text-xs text-white/80 underline underline-offset-2 hover:text-white">
                    Product photo
                  </button>
                </div>
              )}
              {product.eco && (
                <span className="absolute left-4 top-4 flex items-center gap-1 rounded border border-success bg-white px-2 py-0.5 text-xs font-bold text-success">
                  <Leaf className="h-3 w-3" /> ECO
                </span>
              )}
            </div>
            {product.gallery.length > 1 && (
              <div className="mt-4 flex justify-center gap-3">
                {product.gallery.map((src, i) => (
                  <button
                    key={src}
                    onClick={() => { setActiveImage(i); setPreview(null); }}
                    aria-label={`Show image ${i + 1}`}
                    className={cn(
                      'h-16 w-16 overflow-hidden rounded-md border-2 transition-colors sm:h-20 sm:w-20',
                      i === activeImage && !preview ? 'border-primary' : 'border-transparent hover:border-gray-300',
                    )}
                  >
                    {galleryLabelPhoto(src) ? (
                      <LabelledPhoto photo={galleryLabelPhoto(src)!} {...label} className="h-full w-full" />
                    ) : (
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-gray-200 bg-light-bg p-5">
              <h2 className="mb-3 font-heading text-lg font-semibold text-gray-900">Your selection</h2>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {Object.entries(summary).map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-gray-500">{k}</dt>
                    <dd className={cn('font-medium text-gray-900', preview?.label.startsWith(`${k}:`) && 'text-primary')}>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 border-t border-gray-200 pt-3 text-sm text-gray-700">
                Total <span className="font-semibold text-gray-900">{gbp(total)}</span> excl. VAT
              </p>
            </div>
          </div>

          <div className="space-y-10">
            {product.options.map((g) => (
              <OptionGroupTiles
                key={g.id}
                group={g}
                selected={selection[g.id]}
                onSelect={(id) => choose(g.id, id)}
                label={g.id === 'bundling' ? label : undefined}
              />
            ))}

            {/* Quantity */}
            <section>
              <GroupTitle title="Print run" info={`How many ${product.unit} you want. The price per item drops as the quantity grows.`} />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {visibleRuns.map((run) => {
                  const active = run.quantity === quantity;
                  return (
                    <button
                      key={run.quantity}
                      onClick={() => {
                        setQuantity(run.quantity);
                        setAdded(false);
                      }}
                      className={cn(
                        'relative flex items-center justify-between rounded-md border px-4 py-4 text-left transition-colors',
                        active ? 'border-primary ring-1 ring-primary' : 'border-gray-300 hover:border-gray-400',
                      )}
                    >
                      {run.recommended && (
                        <span className="absolute -top-2.5 left-2 rounded bg-primary px-2 py-0.5 text-xs font-medium text-white">Recommended</span>
                      )}
                      <span className="text-sm text-gray-800">{qty(run.quantity)}</span>
                      <span className="text-sm font-semibold text-success">{gbp(priceFor(product, selection, run.quantity))}</span>
                    </button>
                  );
                })}
              </div>
              {featuredRuns.length < product.runs.length && (
                <button onClick={() => setShowAllRuns((v) => !v)} className="mt-4 text-sm font-medium text-primary underline underline-offset-2">
                  {showAllRuns ? 'Show fewer quantities' : 'Show all quantities'}
                </button>
              )}
            </section>
          </div>
        </div>

        {/* Bottom: details left, delivery and price right */}
        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-gray-200 pt-2 lg:grid-cols-2">
          <div>
            {SECTIONS.map((s) => (
              <div key={s.id} id={s.id} className="scroll-mt-40 border-b border-gray-200">
                <button
                  onClick={() => setOpenSection(openSection === s.id ? null : s.id)}
                  className="flex w-full items-center justify-between py-5 text-left font-heading text-lg font-semibold text-gray-900"
                  aria-expanded={openSection === s.id}
                >
                  {s.title}
                  <ChevronDown className={cn('h-4 w-4 text-gray-500 transition-transform', openSection === s.id && 'rotate-180')} />
                </button>
                {openSection === s.id && <div className="pb-6 text-[15px] leading-relaxed text-gray-700">{sectionContent(s.id, product)}</div>}
              </div>
            ))}
          </div>

          <div className="pt-5">
            <h2 className="mb-3 font-semibold text-gray-900">Estimated delivery date</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {deliveryDates.map(({ option, earliest, latest }) => {
                const active = option.id === deliveryId;
                const extra = deliverySurcharge(option, price);
                return (
                  <button
                    key={option.id}
                    onClick={() => {
                      setDeliveryId(option.id);
                      setAdded(false);
                    }}
                    className={cn(
                      'flex min-h-28 flex-col rounded-md border p-4 text-left transition-colors',
                      active ? 'border-primary ring-1 ring-primary' : 'border-gray-300 hover:border-gray-400',
                    )}
                  >
                    <span className="text-xs font-medium uppercase tracking-wide text-gray-500">{option.label}</span>
                    <span className="font-semibold text-gray-900">{earliest ? longDate(earliest) : '…'}</span>
                    {latest && earliest && latest.getTime() !== earliest.getTime() && (
                      <span className="text-sm text-gray-600">Latest {longDate(latest)}</span>
                    )}
                    <span className="mt-auto self-end pt-2 text-sm font-semibold text-success">{extra > 0 ? `+ ${gbp(extra)}` : 'Free'}</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 flex items-center gap-2 text-sm text-gray-700">
              <CalendarDays className="h-4 w-4 text-success" />
              Upload and approve your files before:{' '}
              <strong>
                {deadline
                  ? `${deadline.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} ${deadline.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
                  : '…'}
              </strong>
            </p>

            <p className="mt-6">
              <span className="font-heading text-2xl font-bold text-gray-900">{gbp(total)}</span>{' '}
              <span className="text-sm text-gray-600">Excl. VAT</span>
              <span className="ml-3 text-sm text-gray-500">({gbp(total * (1 + VAT_RATE))} incl. VAT)</span>
            </p>

            {editingId && (
              <p className="mt-4 flex items-center gap-2 rounded-md bg-light-bg px-4 py-3 text-sm text-gray-800">
                <Pencil className="h-4 w-4 text-primary" />
                You are editing an item in your basket.
                <Link href="/cart" className="ml-auto font-medium text-primary underline">Cancel</Link>
              </p>
            )}
            <button
              onClick={handleAddToCart}
              className="mt-4 w-full rounded-md bg-primary py-3.5 text-lg font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              {editingId ? 'Update basket' : 'Add to cart'}
            </button>
            {added && (
              <p className="mt-3 flex items-center gap-2 text-sm text-success">
                <Check className="h-4 w-4" /> Added to your cart.{' '}
                <Link href="/cart" className="font-medium text-primary underline">View cart</Link>
              </p>
            )}

            <div className="mt-4 flex flex-col gap-3 rounded-md bg-light-bg p-5 sm:flex-row sm:items-center">
              <div className="sm:flex-1">
                <p className="font-medium text-gray-900">Save a quotation for later</p>
                <p className="text-sm text-gray-600">
                  {quoteState.ok ? (
                    <span className="text-success">
                      {quoteState.ok} <Link href="/dashboard/quotes" className="underline">View quotes</Link>
                    </span>
                  ) : quoteState.error ? (
                    <span className="text-red-600">{quoteState.error}</span>
                  ) : user ? (
                    'Keeps this price and these options in your account for 30 days.'
                  ) : (
                    'Sign in to keep this price and these options in your account.'
                  )}
                </p>
              </div>
              <button
                onClick={saveQuote}
                disabled={quoteState.busy}
                className="rounded-md bg-primary-dark px-6 py-2.5 text-center text-sm font-bold uppercase tracking-wide text-white hover:bg-primary disabled:opacity-60"
              >
                {quoteState.busy ? 'Saving…' : user ? 'Save quote' : 'Sign in to save'}
              </button>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-12 border-t border-gray-200 pt-10">
            <h2 className="mb-6 font-heading text-2xl font-bold text-gray-900">You might also be interested in…</h2>
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {related.map((p) => (
                <Link key={p.slug} href={`/products/${p.slug}`} className="group">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100">
                    <img src={p.image} alt={p.name} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                    {p.eco && <span className="absolute left-3 top-3 rounded border border-success bg-white px-1.5 text-xs font-bold text-success">ECO</span>}
                  </div>
                  <h3 className="mt-3 font-semibold text-gray-900 group-hover:text-primary">{p.name}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

/* ---------- bundle labels ---------- */

/** Text for the label printed on the bundle photos: the selected paper weight and paper name. */
function bundleLabel(product: Product, selection: Selection): { gsm: string; paper: string; paperId?: string } {
  const thickness = product.options.find((g) => g.id === 'thickness')?.choices.find((c) => c.id === selection.thickness);
  const material = product.options.find((g) => g.id === 'material')?.choices.find((c) => c.id === selection.material);
  const gsm = thickness?.id.match(/^\d+$/) ? thickness.id : (thickness?.detail?.match(/\d+/)?.[0] ?? '135');
  const name = material?.id === 'glossy' ? 'Gloss' : (material?.label ?? 'Silk');
  return { gsm, paperId: material?.id, paper: name.replace(/(^|[\s-])(\w)/g, (_, sep: string, ch: string) => sep + ch.toUpperCase()) };
}

/* ---------- option tiles ---------- */

const VISIBLE_TILES = 3;

function GroupTitle({ title, value, info }: { title: string; value?: string; info: string }) {
  return (
    <h2 className="mb-3 flex flex-wrap items-center gap-1.5 text-sm">
      <span className="font-semibold text-gray-900">{title}:</span>
      {value && <span className="text-gray-600">{value}</span>}
      <span title={info} className="cursor-help text-primary">
        <Info className="h-4 w-4" aria-label={info} />
      </span>
    </h2>
  );
}

function OptionGroupTiles({ group, selected, onSelect, label }: {
  group: OptionGroup;
  selected: string;
  onSelect: (id: string) => void;
  /** Paper weight and name to write on tiles that have a label photo (bundling). */
  label?: { gsm: string; paper: string; paperId?: string };
}) {
  const selectedIndex = group.choices.findIndex((c) => c.id === selected);
  const [expanded, setExpanded] = useState(selectedIndex >= VISIBLE_TILES);
  const collapsible = group.choices.length > VISIBLE_TILES + 1;
  const shown = !collapsible || expanded ? group.choices : group.choices.slice(0, VISIBLE_TILES);
  const current = group.choices[selectedIndex];
  const compact = group.kind === 'text' || group.kind === 'swatch';

  // Size icons share one reference frame: the largest size in the group.
  const ref = group.kind === 'size'
    ? group.choices.reduce((a, c) => ((c.widthMm ?? 0) * (c.heightMm ?? 0) > (a.widthMm ?? 0) * (a.heightMm ?? 0) ? c : a), group.choices[0])
    : undefined;

  const tile = (c: Choice) => (
    <>
      {group.kind === 'size' && ref && <SizeIcon choice={c} reference={ref} />}
      {group.kind === 'image' && c.image && (
        c.labelPhoto && label ? (
          <LabelledPhoto photo={c.labelPhoto} {...label} className="h-24 w-24 shrink-0 rounded-sm" />
        ) : (
          <img src={c.image} alt="" className="h-24 w-24 shrink-0 rounded-sm object-cover" />
        )
      )}
      {group.kind === 'swatch' && (
        <span className="h-10 w-10 rounded-full border border-gray-300 shadow-inner" style={{ background: c.swatch }} />
      )}
      <span className={cn('text-sm text-gray-800', group.kind !== 'text' && 'mt-2')}>{c.label}</span>
      {c.detail && <span className="mt-0.5 text-sm text-gray-600">{c.detail}</span>}
    </>
  );

  if (group.choices.length === 1 && group.kind === 'text') return null;

  return (
    <section>
      <GroupTitle title={group.title} value={current ? choiceLabel(group, current) : undefined} info={group.info} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {shown.map((c) => {
          const active = c.id === selected;
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              aria-pressed={active}
              className={cn(
                'relative flex flex-col items-center justify-start rounded-md border px-2 text-center transition-colors',
                compact ? 'min-h-24 justify-center pt-3' : 'min-h-40 pt-4',
                c.recommended ? 'pb-8' : 'pb-4',
                active ? 'border-primary ring-1 ring-primary' : 'border-gray-200 hover:border-gray-400',
              )}
            >
              {tile(c)}
              {c.recommended && (
                <span className="absolute inset-x-0 bottom-0 rounded-b-[5px] bg-primary py-1 text-xs font-medium text-white">Recommended</span>
              )}
            </button>
          );
        })}
        {collapsible && !expanded && (
          <button
            onClick={() => setExpanded(true)}
            className={cn(
              'relative flex flex-col items-center justify-center overflow-hidden rounded-md border border-gray-600 bg-gray-700 text-white transition-colors hover:bg-gray-800',
              compact ? 'min-h-24' : 'min-h-40',
            )}
          >
            <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center opacity-25">
              {tile(group.choices[VISIBLE_TILES])}
            </span>
            <span className="relative text-3xl font-bold">+{group.choices.length - VISIBLE_TILES}</span>
            <span className="relative mt-1 text-xs">more options</span>
          </button>
        )}
      </div>
      {collapsible && expanded && (
        <button onClick={() => setExpanded(false)} className="mt-3 text-sm font-medium text-primary underline underline-offset-2">
          Show fewer
        </button>
      )}
    </section>
  );
}

function SizeIcon({ choice, reference }: { choice: Choice; reference: Choice }) {
  const rw = reference.widthMm ?? 1;
  const rh = reference.heightMm ?? 1;
  const refW = Math.max(rw, rh);
  // Frame fits 56 x 80 for portrait-ish groups, 80 x 56 for landscape ones.
  const landscape = rw > rh;
  const boxW = landscape ? 80 : 56;
  const boxH = landscape ? 56 : 80;
  const scale = Math.min(boxW / rw, boxH / rh);
  const W = rw * scale;
  const H = rh * scale;
  const w = Math.max(3, (choice.widthMm ?? 0) * scale);
  const h = Math.max(3, (choice.heightMm ?? 0) * scale);
  const x0 = (88 - W) / 2;
  const y0 = (86 - H) / 2;
  const short = choice.label.length <= 3 ? choice.label : '';
  return (
    <svg width="88" height="86" viewBox="0 0 88 86" aria-hidden className="shrink-0" data-ref={refW}>
      <rect x={x0} y={y0} width={W} height={H} fill="white" stroke="#D6D3D1" />
      {choice.id !== reference.id && reference.label.length <= 3 && (
        <text x={x0 + 3} y={y0 + 7} fontSize="5" fill="#A8A29E">{reference.label}</text>
      )}
      <rect x={x0 + W - w} y={y0 + H - h} width={w} height={h} fill="white" stroke="#44403C" strokeWidth="1.2" />
      {short && h > 14 && w > 14 && (
        <text x={x0 + W - w / 2} y={y0 + H - h / 2 + 3} fontSize="8" textAnchor="middle" fill="#1C1917">{short}</text>
      )}
    </svg>
  );
}

/* ---------- text sections ---------- */

const GUIDELINES: Record<Product['guidelines'], string[]> = {
  print: [
    'Supply a print-ready PDF at the finished size plus 3 mm bleed on every edge.',
    'Keep text and logos at least 3 mm inside the trim line.',
    'Use CMYK colour and images at 300 dpi at their printed size.',
    'Outline or embed all fonts.',
    'For double-sided or multi-page items, send every page in one PDF in reading order.',
  ],
  'large-format': [
    'Supply a PDF at the finished size (or to scale, noting the scale) with 10 mm bleed.',
    'Images should be at least 100 dpi at full size; large items are seen from a distance.',
    'Keep important text 30 mm in from the edges and away from eyelets or pockets.',
    'Use CMYK colour and outline all fonts.',
  ],
  apparel: [
    'Send your logo or design as a vector file (PDF, AI or SVG) or a 300 dpi PNG with a transparent background.',
    'Tell us the print width you want; we will send a mock-up to approve.',
    'For embroidery, keep fine details and small text to a minimum.',
  ],
  merch: [
    'Send your logo as a vector file (PDF, AI or SVG).',
    'One- and two-colour prints need solid colours; tell us the Pantone references if you have them.',
    'We send a digital proof showing the logo on the product before production.',
  ],
  hardware: [
    'No artwork is needed for this item.',
    'If you are ordering printed graphics to go with it, add them to your cart separately.',
  ],
};

function sectionContent(id: SectionId, product: Product): ReactNode {
  switch (id) {
    case 'description':
      return (
        <>
          <p>{product.blurb}</p>
          <p className="mt-4">
            Pick your options on the right and the price updates straight away. Every order is checked by our team before it is
            printed, and you approve a proof first.
          </p>
          {product.eco && (
            <p className="mt-3 flex items-center gap-2 text-success">
              <Leaf className="h-4 w-4" /> Made with recycled, recyclable or responsibly sourced materials
            </p>
          )}
        </>
      );
    case 'specifications':
      return (
        <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2">
          {product.options.map((g) => (
            <div key={g.id} className="contents">
              <dt className="font-medium text-gray-900">{g.title}</dt>
              <dd>{g.choices.map((c) => (c.detail && g.kind === 'size' ? `${c.label} (${c.detail})` : c.label)).join(', ')}</dd>
            </div>
          ))}
          <dt className="font-medium text-gray-900">Quantities</dt>
          <dd>{qty(product.runs[0].quantity)} to {qty(product.runs[product.runs.length - 1].quantity)}</dd>
        </dl>
      );
    case 'design':
      return (
        <ul className="list-disc space-y-2 pl-5">
          {GUIDELINES[product.guidelines].map((g) => <li key={g}>{g}</li>)}
        </ul>
      );
    case 'ordering':
      return (
        <ol className="list-decimal space-y-2 pl-5">
          <li>Choose your options, quantity and delivery date, then add to cart.</li>
          <li>Check out and upload your artwork.</li>
          <li>We check your file and send a proof for you to approve.</li>
          <li>Approve before the deadline shown and we produce and dispatch on schedule.</li>
        </ol>
      );
  }
}
