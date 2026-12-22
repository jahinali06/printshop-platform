import type { Metadata } from 'next';
import { ContentPage, Section } from '@/components/layout/content-page';
import { EnquiryForm } from '@/components/forms/enquiry-form';

export const metadata: Metadata = {
  title: 'Reseller Programme | PrintBaskets',
  description: 'White-label print and dropshipping: we print and ship unbranded parcels directly to your customers.',
};

export default function ResellerPage() {
  return (
    <ContentPage
      title="Reseller programme"
      intro="Sell print under your own brand. We produce it and ship it straight to your customers."
      crumbs={[{ name: 'Business', href: '/business' }, { name: 'Reseller programme' }]}
      wide
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <Section title="How it works">
            <ol>
              <li>Your customer orders from you, at your prices.</li>
              <li>You place the order with us and enter your customer&apos;s delivery address.</li>
              <li>We print the order and ship it directly to your customer.</li>
            </ol>
          </Section>
          <Section title="White-label dropshipping">
            <ul>
              <li><strong>Unbranded parcels</strong> — no PrintBaskets branding on the packaging or paperwork.</li>
              <li><strong>No stock to hold</strong> — everything is printed to order.</li>
              <li><strong>You set your prices</strong> — your customers never see ours.</li>
              <li><strong>Full range</strong> — from flyers and business cards to banners, clothing and gifts.</li>
            </ul>
          </Section>
          <Section title="Who it suits">
            <p>
              Design studios, marketing agencies, online shops, print brokers and anyone who wants to offer printed
              products without running their own production.
            </p>
          </Section>
        </div>
        <EnquiryForm
          type="RESELLER"
          title="Join the reseller programme"
          submitLabel="Send enquiry"
          showCompany
          defaultSubject="Reseller programme enquiry"
          messagePlaceholder="Tell us about your business, who your customers are and the products you want to sell."
        />
      </div>
    </ContentPage>
  );
}
