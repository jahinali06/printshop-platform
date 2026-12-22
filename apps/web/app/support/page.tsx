import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, LinkCards, Section } from '@/components/layout/content-page';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Help Centre | PrintBaskets',
  description: 'Help with artwork, delivery, returns and ordering from PrintBaskets.',
};

export default function SupportPage() {
  return (
    <ContentPage
      title="Help Centre"
      intro="Guides and answers for ordering, artwork, delivery and returns."
      crumbs={[{ name: 'Help Centre' }]}
      wide
    >
      <LinkCards
        items={[
          { title: 'Artwork guidelines', href: '/support/artwork', description: 'Bleed, resolution, colour and file formats for print-ready artwork.' },
          { title: 'Delivery information', href: '/support/delivery', description: 'Production times, delivery options and artwork deadlines.' },
          { title: 'Returns & refunds', href: '/support/returns', description: 'What to do if something is wrong with your order.' },
          { title: 'FAQs', href: '/support/faqs', description: 'Quick answers about ordering, accounts, quotes and discount codes.' },
          { title: 'Design service', href: '/design', description: 'No artwork yet? Ask us to design it for you.' },
          { title: 'Print advice', href: '/blog', description: 'Choosing paper weights, finishes and formats.' },
        ]}
      />
      <Section title="Still need help?">
        <p>Send us a message and we will reply by email. Include your order number if it is about an existing order.</p>
        <div className="pt-2">
          <Button asChild><Link href="/contact">Contact us</Link></Button>
        </div>
      </Section>
    </ContentPage>
  );
}
