import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';
import { EnquiryForm } from '@/components/forms/enquiry-form';

export const metadata: Metadata = {
  title: 'Design Service | PrintBaskets',
  description: 'Get print-ready artwork: upload your own or ask our design service to create it for you.',
};

export default function DesignPage() {
  return (
    <ContentPage
      title="Get print-ready artwork"
      intro="Two ways to get your design ready for print."
      crumbs={[{ name: 'Design' }]}
      wide
    >
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Section title="1. Upload your own artwork">
          <p>
            Already have a design? Set it up with 3mm bleed, 300dpi images and CMYK colours, save it as a PDF and upload
            it with your order.
          </p>
          <p>
            Our <Link href="/support/artwork">artwork guidelines</Link> explain each step, and our <Link href="/blog">print advice</Link> covers
            paper and finishes.
          </p>
        </Section>
        <Section title="2. Ask us to design it">
          <p>
            No artwork, or a file that is not quite right? Our design service can create a design from your brief, adapt an
            existing design to a new size, or fix files so they are ready to print.
          </p>
          <p>Send us a brief using the form below and we will reply by email with a quote and next steps.</p>
        </Section>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Section title="What to include in your brief">
          <ul>
            <li>The product, size and quantity (for example, 500 A5 flyers)</li>
            <li>The text you want included</li>
            <li>Your logo, brand colours and any photos you want to use</li>
            <li>Examples of designs you like</li>
            <li>When you need the finished print</li>
          </ul>
          <p>You can share files with us by email once we reply.</p>
        </Section>
        <EnquiryForm
          type="DESIGN"
          title="Request design help"
          submitLabel="Send brief"
          defaultSubject="Design service request"
          messagePlaceholder="What do you need designed? Include the product, size, text and any deadline."
        />
      </div>
    </ContentPage>
  );
}
