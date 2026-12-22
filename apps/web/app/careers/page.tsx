import type { Metadata } from 'next';
import { ContentPage, Section } from '@/components/layout/content-page';
import { EnquiryForm } from '@/components/forms/enquiry-form';

export const metadata: Metadata = {
  title: 'Careers | PrintBaskets',
  description: 'Work with PrintBaskets. Send us a speculative application.',
};

export default function CareersPage() {
  return (
    <ContentPage title="Careers" intro="Interested in working with PrintBaskets?" crumbs={[{ name: 'Careers' }]}>
      <Section title="Current vacancies">
        <p>We do not have any open vacancies at the moment.</p>
        <p>
          We are always happy to hear from people with experience in print production, design, customer service or
          e-commerce. Send us a short introduction below — tell us about yourself, the kind of role you are looking for
          and include a link to your CV or portfolio if you have one. We will keep your details on file and get in touch
          by email if a suitable role comes up.
        </p>
      </Section>
      <EnquiryForm
        type="CAREERS"
        title="Speculative application"
        submitLabel="Send application"
        defaultSubject="Speculative application"
        messagePlaceholder="A little about you, the role you are interested in, and a link to your CV or portfolio."
      />
    </ContentPage>
  );
}
