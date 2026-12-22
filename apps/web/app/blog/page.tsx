import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';

export const metadata: Metadata = {
  title: 'Print Advice | PrintBaskets',
  description: 'Practical print advice: choosing paper weight, preparing artwork, gloss vs matte and more.',
};

const ARTICLES = [
  { id: 'paper-weight', title: 'How to choose the right paper weight' },
  { id: 'preparing-artwork', title: 'Preparing artwork that prints perfectly' },
  { id: 'gloss-vs-matte', title: 'Gloss, silk or matte: which finish?' },
  { id: 'flyer-or-leaflet', title: 'Flyer, leaflet or booklet?' },
];

export default function BlogPage() {
  return (
    <ContentPage
      title="Print advice"
      intro="Short, practical guides to help you get the best from your print."
      crumbs={[{ name: 'Blog' }]}
    >
      <nav className="mb-8 rounded-lg bg-white p-6 shadow-sm border border-neutral-medium">
        <h2 className="font-heading text-lg font-semibold text-primary-dark mb-2">In this guide</h2>
        <ul className="space-y-1">
          {ARTICLES.map((a) => (
            <li key={a.id}>
              <a href={`#${a.id}`} className="text-primary hover:underline">{a.title}</a>
            </li>
          ))}
        </ul>
      </nav>

      <Section id="paper-weight" title="How to choose the right paper weight">
        <p>
          Paper weight is measured in grams per square metre (gsm). The higher the number, the thicker and stiffer the
          sheet feels. As a rough guide:
        </p>
        <ul>
          <li><strong>90–130gsm</strong> — light and economical. Good for door-to-door drops and large handouts where cost per copy matters.</li>
          <li><strong>150–170gsm</strong> — the all-rounder for flyers and folded leaflets. Feels substantial without being heavy to post.</li>
          <li><strong>250–350gsm</strong> — card. Use it for postcards, menus, invitations and covers that need to stand up to handling.</li>
          <li><strong>400gsm and above</strong> — premium card for business cards and anything you want to feel luxurious.</li>
        </ul>
        <p>
          If a piece will be folded, very heavy card may crack along the fold; we crease heavier stocks before folding to
          help prevent this. If you are posting items, remember that heavier paper can push you into a higher postage band.
        </p>
      </Section>

      <Section id="preparing-artwork" title="Preparing artwork that prints perfectly">
        <p>Most print problems come from artwork set up for screens rather than paper. Check these before you upload:</p>
        <ul>
          <li><strong>Add 3mm bleed</strong> on every edge, extending backgrounds and images past the trim line, so no white slivers appear after cutting.</li>
          <li><strong>Keep text inside the safe zone</strong>, at least 3mm inside the trim line, so nothing important is trimmed off.</li>
          <li><strong>Use 300dpi images</strong> at the size they will print. Images taken from websites are usually far too low resolution.</li>
          <li><strong>Set colours to CMYK.</strong> Bright RGB screen colours, especially greens and blues, can look duller in print.</li>
          <li><strong>Save as a PDF</strong> with fonts embedded or outlined.</li>
        </ul>
        <p>Our <Link href="/support/artwork">artwork guidelines</Link> go into more detail.</p>
      </Section>

      <Section id="gloss-vs-matte" title="Gloss, silk or matte: which finish?">
        <ul>
          <li><strong>Gloss</strong> gives a shiny surface that makes photographs and strong colours pop. It can show glare under bright light and is harder to write on.</li>
          <li><strong>Silk</strong> sits in between: a smooth, low-sheen finish that keeps colours rich while staying easy to read. A safe choice for most flyers and brochures.</li>
          <li><strong>Matte / uncoated</strong> has no shine, feels natural and is easy to write on — ideal for letterheads, forms, notepads and an understated look.</li>
        </ul>
        <p>
          Lamination is a separate option that adds a thin protective film (gloss, matte or soft-touch) on top of the
          printed sheet. It makes items like business cards and menus more durable.
        </p>
      </Section>

      <Section id="flyer-or-leaflet" title="Flyer, leaflet or booklet?">
        <ul>
          <li><strong>Flyers</strong> are single, unfolded sheets. Best for one clear message: an offer, an event or an opening.</li>
          <li><strong>Folded leaflets</strong> give you separate panels to guide readers through more information, such as a price list or service menu.</li>
          <li><strong>Booklets</strong> suit anything longer: catalogues, programmes, reports and brochures. Stapled booklets need a page count that is a multiple of four.</li>
        </ul>
        <p>
          Browse <Link href="/categories/flyers-leaflets">flyers and leaflets</Link> or <Link href="/categories/booklets">booklets</Link> to
          compare sizes and prices.
        </p>
      </Section>
    </ContentPage>
  );
}
