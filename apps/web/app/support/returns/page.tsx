import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';

export const metadata: Metadata = {
  title: 'Returns & Refunds | PrintBaskets',
  description: 'What to do if something is wrong with your PrintBaskets order.',
};

export default function ReturnsPage() {
  return (
    <ContentPage
      title="Returns & refunds"
      intro="If something has gone wrong with your order, we will put it right."
      crumbs={[{ name: 'Help Centre', href: '/support' }, { name: 'Returns & refunds' }]}
    >
      <Section title="If we made a mistake">
        <p>If your order is faulty, damaged in transit, or not what you ordered, we will reprint it or give you a refund. This includes, for example:</p>
        <ul>
          <li>printing defects such as smudges, streaks or misprints</li>
          <li>the wrong product, size, paper, finish or quantity</li>
          <li>items damaged in transit</li>
          <li>trimming or finishing that does not match your order</li>
        </ul>
      </Section>

      <Section title="How to report a problem">
        <ol>
          <li>Tell us within <strong>14 days</strong> of delivery using our <Link href="/contact">contact form</Link>.</li>
          <li>Include your order number and a short description of the problem.</li>
          <li>Keep the items and the packaging. We will reply by email and may ask you to send clear photos showing the problem, including the packaging if items were damaged in transit.</li>
        </ol>
        <p>Once we have confirmed the problem, we will reprint the affected items free of charge or refund you to your original payment method.</p>
      </Section>

      <Section title="Problems that are not covered">
        <p>We print the artwork you supply. We cannot offer a reprint or refund for issues that come from the artwork itself, such as:</p>
        <ul>
          <li>spelling, grammar or content errors</li>
          <li>low-resolution images, missing bleed or content too close to the edge</li>
          <li>colours set up in RGB, or small colour differences between your screen and the printed result</li>
        </ul>
        <p>Our <Link href="/support/artwork">artwork guidelines</Link> explain how to avoid these.</p>
      </Section>

      <Section title="Change of mind">
        <p>
          Because our products are printed to your own specification and artwork, we cannot accept returns or give
          refunds if you simply change your mind. Under the Consumer Contracts (Information, Cancellation and Additional
          Charges) Regulations 2013, the usual 14-day right to cancel does not apply to goods made to the customer&apos;s
          specifications or clearly personalised.
        </p>
        <p>
          This does not affect your statutory rights under the Consumer Rights Act 2015 if goods are faulty or not as described.
        </p>
      </Section>

      <Section title="Cancelling an order">
        <p>
          If you need to change or cancel an order, <Link href="/contact">contact us</Link> as soon as possible. If
          printing has not yet started we can usually cancel it in full; once it has started, we may not be able to.
        </p>
      </Section>
    </ContentPage>
  );
}
