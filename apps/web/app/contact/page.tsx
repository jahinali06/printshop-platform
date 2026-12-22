import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';
import { EnquiryForm } from '@/components/forms/enquiry-form';

export const metadata: Metadata = {
  title: 'Contact | PrintBaskets',
  description: 'Send PrintBaskets a message. We answer every message by email.',
};

export default function ContactPage() {
  return (
    <ContentPage
      title="Contact us"
      intro="Questions about an order, a product or your artwork? Send us a message and we will reply by email."
      crumbs={[{ name: 'Contact' }]}
      wide
    >
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <EnquiryForm type="GENERAL" showSubject messagePlaceholder="Include your order number if your message is about an existing order." />
        </div>
        <aside>
          <Section title="Before you write">
            <p>You might find a quick answer in our help centre:</p>
            <ul>
              <li><Link href="/support/faqs">FAQs</Link></li>
              <li><Link href="/support/artwork">Artwork guidelines</Link></li>
              <li><Link href="/support/delivery">Delivery information</Link></li>
              <li><Link href="/support/returns">Returns and refunds</Link></li>
            </ul>
          </Section>
          <Section title="Business enquiries">
            <p>
              For trade pricing, reseller or API access, use the forms in our <Link href="/business">business section</Link> so
              your enquiry reaches the right team.
            </p>
          </Section>
        </aside>
      </div>
    </ContentPage>
  );
}
