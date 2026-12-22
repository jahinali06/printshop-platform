import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, LinkCards, Section } from '@/components/layout/content-page';
import { EnquiryForm } from '@/components/forms/enquiry-form';

export const metadata: Metadata = {
  title: 'Business Accounts | PrintBaskets',
  description: 'Business accounts, trade pricing, reseller dropshipping and API access from PrintBaskets.',
};

export default function BusinessPage() {
  return (
    <ContentPage
      title="Business accounts"
      intro="Print for your business, your clients or your own customers, with one account."
      crumbs={[{ name: 'Business' }]}
      wide
    >
      <LinkCards
        items={[
          { title: 'Trade pricing', href: '/business/pricing', description: 'Discounted pricing for print buyers, agencies and regular orders.' },
          { title: 'Reseller programme', href: '/business/reseller', description: 'We print and ship unbranded parcels directly to your customers.' },
          { title: 'API access', href: '/business/api', description: 'Connect your shop or system to send orders to us automatically.' },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <Section title="What a business account offers">
            <ul>
              <li>Order history, saved quotes and address books in one place</li>
              <li>Delivery straight to your customers or multiple sites</li>
              <li>Trade pricing for qualifying businesses</li>
              <li>Help preparing artwork and a design service when you need it</li>
              <li>A single point of contact for larger or repeat orders</li>
            </ul>
          </Section>
          <Section title="Who it is for">
            <p>
              Design and marketing agencies, print brokers, schools, charities, retailers, event organisers, and any
              business that orders print regularly.
            </p>
            <p>
              Ready to apply? Use the form here or our <Link href="/business/register">business account application</Link>.
            </p>
          </Section>
        </div>
        <EnquiryForm
          type="BUSINESS_ACCOUNT"
          title="Talk to us about a business account"
          submitLabel="Send enquiry"
          showCompany
          defaultSubject="Business account enquiry"
          messagePlaceholder="Tell us about your business and what you print, roughly how often and in what quantities."
        />
      </div>
    </ContentPage>
  );
}
