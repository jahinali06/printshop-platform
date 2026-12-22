import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';
import { EnquiryForm } from '@/components/forms/enquiry-form';

export const metadata: Metadata = {
  title: 'Apply for a Business Account | PrintBaskets',
  description: 'Apply for a PrintBaskets business account.',
};

export default function BusinessRegisterPage() {
  return (
    <ContentPage
      title="Apply for a business account"
      intro="Tell us about your business and we will set up your account."
      crumbs={[{ name: 'Business', href: '/business' }, { name: 'Apply' }]}
      wide
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <Section title="What happens next">
            <ol>
              <li>Send us your details using this form.</li>
              <li>We review your application and may ask a few questions by email.</li>
              <li>We confirm your account and any trade pricing that applies.</li>
            </ol>
          </Section>
          <Section title="Helpful details to include">
            <ul>
              <li>Your company name and website</li>
              <li>The products you print most often</li>
              <li>Typical quantities and how often you order</li>
              <li>Whether you need deliveries to your own customers</li>
            </ul>
            <p>
              Just want to order now? You can <Link href="/register">create a standard account</Link> straight away,
              using the same email address, and we can upgrade it later.
            </p>
          </Section>
        </div>
        <EnquiryForm
          type="BUSINESS_ACCOUNT"
          title="Business account application"
          submitLabel="Submit application"
          showCompany
          defaultSubject="Business account application"
          messagePlaceholder="Your website, what you print, typical quantities and how often you order."
        />
      </div>
    </ContentPage>
  );
}
