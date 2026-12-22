import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';
import { EnquiryForm } from '@/components/forms/enquiry-form';

export const metadata: Metadata = {
  title: 'Trade Pricing | PrintBaskets',
  description: 'Trade pricing for agencies, print brokers and businesses that order print regularly.',
};

export default function TradePricingPage() {
  return (
    <ContentPage
      title="Trade pricing"
      intro="Lower prices for businesses that buy print regularly or in volume."
      crumbs={[{ name: 'Business', href: '/business' }, { name: 'Trade pricing' }]}
      wide
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <Section title="How trade pricing works">
            <p>
              Our standard prices already fall as quantities rise. Trade pricing adds an account-level discount for
              qualifying businesses, applied across our range.
            </p>
            <p>The discount we can offer depends on:</p>
            <ul>
              <li>how often you order and your typical order value</li>
              <li>the products you buy most</li>
              <li>whether you resell print to your own clients</li>
            </ul>
          </Section>
          <Section title="Who qualifies">
            <p>
              Trade pricing is for registered businesses such as design agencies, print brokers, marketing companies and
              organisations with regular print needs. We may ask for your company details when reviewing your application.
            </p>
          </Section>
          <Section title="Bespoke quotes">
            <p>
              For very large runs, unusual sizes or specifications not listed on the site, tell us what you need and we will
              quote individually. You can also save quotes for listed products in <Link href="/dashboard/quotes">your account</Link>.
            </p>
          </Section>
        </div>
        <EnquiryForm
          type="TRADE_PRICING"
          title="Request trade pricing"
          submitLabel="Request pricing"
          showCompany
          defaultSubject="Trade pricing request"
          messagePlaceholder="What do you print, how often, and in what quantities? Do you resell to clients?"
        />
      </div>
    </ContentPage>
  );
}
