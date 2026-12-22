import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';

export const metadata: Metadata = {
  title: 'Privacy Policy | PrintBaskets',
  description: 'How PrintBaskets collects, uses and protects your personal data.',
};

export default function PrivacyPage() {
  return (
    <ContentPage
      title="Privacy policy"
      crumbs={[{ name: 'Privacy policy' }]}
      notice="Draft — to be reviewed before launch. This template has not yet been checked by a legal adviser."
    >
      <Section title="Who we are">
        <p>
          This website, printbaskets.co.uk, is operated by [Company name], a company registered in [England and Wales]
          under company number [Company number], with its registered office at [Registered address]. We are the data
          controller for the personal data described in this policy.
        </p>
        <p>
          If you have any questions about this policy or your data, please contact us using our <Link href="/contact">contact form</Link>.
        </p>
      </Section>

      <Section title="The data we collect">
        <ul>
          <li><strong>Account details</strong> — your name, email address and a securely hashed password when you create an account.</li>
          <li><strong>Addresses</strong> — delivery and billing addresses you enter at checkout or save in your address book, including any phone number and company name you provide.</li>
          <li><strong>Orders</strong> — the products, options, artwork files and delivery choices for orders you place, and their status.</li>
          <li><strong>Quotes</strong> — product configurations and prices you save to your account.</li>
          <li><strong>Basket</strong> — the items in your basket, stored in your browser and, when you are signed in, in your account.</li>
          <li><strong>Contact messages</strong> — your name, email, phone number, company and message when you contact us or send an enquiry.</li>
          <li><strong>Email preferences</strong> — whether you have agreed to receive marketing emails.</li>
          <li><strong>Technical data</strong> — information your browser sends automatically, such as IP address and browser type, held in server logs for security.</li>
        </ul>
      </Section>

      <Section title="How we use your data and our lawful basis">
        <ul>
          <li><strong>To process and deliver your orders</strong>, and to manage your account — performance of a contract.</li>
          <li><strong>To answer your messages and enquiries</strong> — our legitimate interests in responding to you, or steps taken at your request before entering into a contract.</li>
          <li><strong>To send marketing emails</strong> — only with your consent, which you can withdraw at any time.</li>
          <li><strong>To keep records for tax and accounting</strong> — legal obligation.</li>
          <li><strong>To keep our website secure and prevent fraud</strong> — legitimate interests.</li>
        </ul>
      </Section>

      <Section title="Who we share your data with">
        <p>We do not sell your personal data. We share it only where needed to run our service, with:</p>
        <ul>
          <li>delivery companies, to deliver your orders</li>
          <li>payment providers, to process payments [list once confirmed]</li>
          <li>our hosting and database providers [list providers, e.g. hosting and database services]</li>
          <li>professional advisers and authorities where required by law</li>
        </ul>
        <p>
          Where any provider processes data outside the UK, we make sure appropriate safeguards are in place as required by
          UK GDPR. [Confirm locations of providers before launch.]
        </p>
      </Section>

      <Section title="How long we keep your data">
        <ul>
          <li>Account details, addresses, saved quotes and preferences: while your account is open. [Confirm period after closure.]</li>
          <li>Order records: [6 years] after the end of the financial year, for tax and accounting purposes.</li>
          <li>Contact messages: [2 years] after our last correspondence.</li>
          <li>Artwork files: [period to be confirmed] after your order is completed.</li>
        </ul>
      </Section>

      <Section title="Your rights">
        <p>Under UK GDPR you have the right to:</p>
        <ul>
          <li>access a copy of the personal data we hold about you</li>
          <li>have inaccurate data corrected</li>
          <li>have your data deleted in certain circumstances</li>
          <li>restrict or object to how we use your data</li>
          <li>receive your data in a portable format</li>
          <li>withdraw consent to marketing at any time, in your account settings or by contacting us</li>
        </ul>
        <p>
          To use any of these rights, <Link href="/contact">contact us</Link>. You also have the right to complain to the
          Information Commissioner&apos;s Office (ICO) at ico.org.uk.
        </p>
      </Section>

      <Section title="Cookies and browser storage">
        <p>See our <Link href="/cookies">cookie policy</Link> for details of the browser storage we use.</p>
      </Section>

      <Section title="Changes to this policy">
        <p>We may update this policy from time to time. The latest version will always be on this page. Last updated: [date].</p>
      </Section>
    </ContentPage>
  );
}
