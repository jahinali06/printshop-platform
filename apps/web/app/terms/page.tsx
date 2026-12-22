import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';

export const metadata: Metadata = {
  title: 'Terms of Service | PrintBaskets',
  description: 'The terms that apply when you use the PrintBaskets website and order from us.',
};

export default function TermsPage() {
  return (
    <ContentPage
      title="Terms of service"
      crumbs={[{ name: 'Terms of service' }]}
      notice="Draft — to be reviewed before launch. This template has not yet been checked by a legal adviser."
    >
      <Section title="1. About us">
        <p>
          printbaskets.co.uk is operated by [Company name], registered in [England and Wales] under company number
          [Company number]. Registered office: [Registered address]. VAT number: [VAT number, if registered]. You can
          contact us using our <Link href="/contact">contact form</Link>.
        </p>
      </Section>

      <Section title="2. These terms">
        <p>
          These terms apply to every order you place on this website. Please read them before ordering. If you are a
          business customer, sections marked as applying to consumers do not apply to you.
        </p>
      </Section>

      <Section title="3. Your account">
        <p>
          You are responsible for keeping your sign-in details secure and for orders placed using your account. Tell us
          straight away if you think someone else has used your account.
        </p>
      </Section>

      <Section title="4. Orders and contract">
        <p>
          When you place an order, you make an offer to buy. A contract is formed when we confirm that we have accepted
          your order. We may decline an order, for example if a product is unavailable, the price was shown in error, or the
          artwork breaches section 6. If we decline after payment, we will refund you in full.
        </p>
      </Section>

      <Section title="5. Prices and payment">
        <p>
          Prices are shown in pounds sterling and [include / exclude] VAT as stated on the website. Delivery charges are
          shown at checkout. Payment terms for approved business accounts are agreed separately.
        </p>
      </Section>

      <Section title="6. Your artwork">
        <ul>
          <li>You are responsible for checking your artwork, including spelling, content, layout, colours and image quality, before you order.</li>
          <li>We print the artwork you supply. We are not responsible for errors in supplied artwork. See our <Link href="/support/artwork">artwork guidelines</Link>.</li>
          <li>You confirm you own or have permission to use everything in your artwork, and that it is not unlawful, defamatory or offensive. We may refuse to print artwork that we believe breaches this.</li>
          <li>Slight variations in colour, trimming and finishing are normal in print production and are not a fault.</li>
        </ul>
      </Section>

      <Section title="7. Production and delivery">
        <p>
          Production and delivery times are estimates and start once your artwork is approved. See our <Link href="/support/delivery">delivery information</Link>.
          Risk in the goods passes to you on delivery.
        </p>
      </Section>

      <Section title="8. Faulty goods, returns and cancellation">
        <p>
          If goods are faulty or not as ordered, tell us within 14 days of delivery and we will reprint or refund. Because
          our products are made to your specification, the 14-day cancellation right under the Consumer Contracts
          Regulations 2013 does not apply to them (consumers). Full details are on our <Link href="/support/returns">returns and refunds</Link> page.
          Nothing in these terms affects your statutory rights as a consumer.
        </p>
      </Section>

      <Section title="9. Discount codes">
        <p>
          Discount codes are subject to the conditions stated when they are issued, may expire, and cannot be exchanged for
          cash. Unless stated otherwise, one code can be used per order.
        </p>
      </Section>

      <Section title="10. Our liability">
        <p>
          If we fail to comply with these terms, we are responsible for loss or damage you suffer that is a foreseeable
          result of our breach. For business customers, our total liability for any order is limited to the price paid for
          that order, and we are not liable for loss of profit, business or opportunity. Nothing in these terms limits
          liability for death or personal injury caused by negligence, fraud, or anything else that cannot be limited by law.
        </p>
      </Section>

      <Section title="11. Your data">
        <p>We handle your personal data as described in our <Link href="/privacy">privacy policy</Link>.</p>
      </Section>

      <Section title="12. Governing law">
        <p>
          These terms are governed by the law of England and Wales. Consumers living in Scotland or Northern Ireland may also
          bring proceedings in their local courts. Last updated: [date].
        </p>
      </Section>
    </ContentPage>
  );
}
