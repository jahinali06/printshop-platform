import type { Metadata } from 'next';
import { ContentPage, Section } from '@/components/layout/content-page';
import { EnquiryForm } from '@/components/forms/enquiry-form';

export const metadata: Metadata = {
  title: 'API Access | PrintBaskets',
  description: 'Connect your shop or system to PrintBaskets to send print orders automatically.',
};

export default function ApiAccessPage() {
  return (
    <ContentPage
      title="API access"
      intro="Connect your website, shop or internal system to send print orders to us automatically."
      crumbs={[{ name: 'Business', href: '/business' }, { name: 'API access' }]}
      wide
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <Section title="What an integration can do">
            <ul>
              <li>Look up products, options and prices</li>
              <li>Submit orders with artwork and a delivery address</li>
              <li>Check the status of orders and pick up tracking details</li>
            </ul>
            <p>
              This suits online shops, web-to-print platforms, agencies with their own ordering portals and businesses
              placing frequent orders.
            </p>
          </Section>
          <Section title="Getting access">
            <p>
              API access is given to approved business accounts. Tell us about your platform and how many orders you
              expect, and we will reply by email with documentation and next steps.
            </p>
          </Section>
        </div>
        <EnquiryForm
          type="API_ACCESS"
          title="Request API access"
          submitLabel="Request access"
          showCompany
          defaultSubject="API access request"
          messagePlaceholder="What platform or system do you want to connect, and roughly how many orders a month do you expect?"
        />
      </div>
    </ContentPage>
  );
}
