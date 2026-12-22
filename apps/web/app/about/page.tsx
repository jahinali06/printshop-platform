import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';
import { Button } from '@/components/ui/button';
import { CATEGORIES } from '@/lib/catalogue/products';

export const metadata: Metadata = {
  title: 'About | PrintBaskets',
  description: 'PrintBaskets is a UK online printing and dropshipping shop for businesses and individuals.',
};

export default function AboutPage() {
  return (
    <ContentPage
      title="About PrintBaskets"
      intro="Online printing and dropshipping for UK businesses, organisations and individuals."
      crumbs={[{ name: 'About' }]}
    >
      <Section title="What we do">
        <p>
          PrintBaskets makes it simple to order professional print online. Choose a product, pick your size, paper and
          finish, upload your artwork and we print and deliver it to you, or straight to your own customers.
        </p>
        <p>Our range covers:</p>
        <ul>
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={`/categories/${c.slug}`}>{c.name}</Link> — {c.description.toLowerCase()}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="How we work">
        <ul>
          <li><strong>Clear prices.</strong> You see the price for your exact options before you add anything to your basket.</li>
          <li><strong>Artwork help.</strong> Our <Link href="/support/artwork">artwork guidelines</Link> explain how to set up files, and our <Link href="/design">design service</Link> can create artwork for you.</li>
          <li><strong>Delivery options.</strong> Free standard delivery, with express and next-day options when you are short of time. See <Link href="/support/delivery">delivery information</Link>.</li>
          <li><strong>Putting things right.</strong> If we make a mistake, we reprint or refund. See <Link href="/support/returns">returns and refunds</Link>.</li>
        </ul>
      </Section>

      <Section title="For businesses and resellers">
        <p>
          We offer <Link href="/business">business accounts</Link>, <Link href="/business/pricing">trade pricing</Link> and
          a <Link href="/business/reseller">reseller programme</Link> where we print and ship unbranded parcels directly to
          your customers.
        </p>
      </Section>

      <div className="flex flex-wrap gap-4">
        <Button asChild><Link href="/products">Browse products</Link></Button>
        <Button asChild variant="outline"><Link href="/contact">Contact us</Link></Button>
      </div>
    </ContentPage>
  );
}
