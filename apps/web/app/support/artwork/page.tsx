import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';

export const metadata: Metadata = {
  title: 'Artwork Guidelines | PrintBaskets',
  description: 'How to set up print-ready artwork: 3mm bleed, 300dpi, CMYK, PDF, safe zone and outlined fonts.',
};

export default function ArtworkGuidelinesPage() {
  return (
    <ContentPage
      title="Artwork guidelines"
      intro="Follow these steps and your print will come out exactly as you designed it."
      crumbs={[{ name: 'Help Centre', href: '/support' }, { name: 'Artwork guidelines' }]}
    >
      <Section title="Checklist">
        <ul>
          <li>3mm bleed on every edge</li>
          <li>Important content at least 3mm inside the trim line (safe zone)</li>
          <li>Images at 300dpi at their final printed size</li>
          <li>CMYK colour mode</li>
          <li>Supplied as a PDF, one page per printed side</li>
          <li>Fonts embedded or converted to outlines</li>
        </ul>
      </Section>

      <Section title="Bleed (3mm)">
        <p>
          Printed sheets are trimmed to size after printing, and cutting can move very slightly. Extend any background
          colour or image that touches the edge 3mm beyond the finished size on all sides. For example, an A5 flyer
          (148 × 210mm) should be supplied at 154 × 216mm.
        </p>
      </Section>

      <Section title="Safe zone">
        <p>
          Keep text, logos and anything important at least 3mm inside the trim line (we recommend 5mm for booklets and
          business cards). Avoid thin borders close to the edge; small cutting variations make them look uneven.
        </p>
      </Section>

      <Section title="Resolution (300dpi)">
        <p>
          Photos and images should be 300dpi at the size they will be printed. Lower resolution images look blurry or
          pixelated. Large-format items such as banners and posters viewed from a distance can usually be 150dpi at full size.
          Increasing the resolution of a small image in software will not add detail.
        </p>
      </Section>

      <Section title="Colour (CMYK)">
        <p>
          Printers use four inks: cyan, magenta, yellow and black (CMYK). Screens use RGB light, which can show brighter
          colours than ink can reproduce. Set your document to CMYK so you see a more realistic preview. For a rich black on
          large areas, use C40 M30 Y30 K100; keep small text in plain 100% black.
        </p>
        <p>Colours can vary slightly between screens, paper types and print runs, so exact colour matching cannot be guaranteed.</p>
      </Section>

      <Section title="File format (PDF)">
        <p>
          PDF is the safest format: it keeps your layout, fonts and images exactly as you set them. Export using a print
          preset (such as PDF/X-1a or PDF/X-4) with bleed included and crop marks turned off. High-quality JPG or PNG files
          are accepted for simple single-sided items, but must include bleed.
        </p>
      </Section>

      <Section title="Fonts">
        <p>
          Embed all fonts when exporting your PDF, or convert text to outlines (curves). Otherwise a missing font may be
          replaced with a different one. Keep text at 6pt or larger so it stays readable.
        </p>
      </Section>

      <Section title="Need a hand?">
        <p>
          If you do not have print-ready artwork, our <Link href="/design">design service</Link> can create or fix it for
          you. For anything else, <Link href="/contact">contact us</Link>.
        </p>
      </Section>
    </ContentPage>
  );
}
