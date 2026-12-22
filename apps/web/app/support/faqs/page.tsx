import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ContentPage } from '@/components/layout/content-page';

export const metadata: Metadata = {
  title: 'FAQs | PrintBaskets',
  description: 'Answers to common questions about ordering, artwork, delivery, accounts, quotes and discount codes.',
};

const FAQS: { group: string; items: { q: string; a: ReactNode }[] }[] = [
  {
    group: 'Ordering',
    items: [
      {
        q: 'How do I place an order?',
        a: <>Choose a product, select your options (size, paper, finish and quantity), then add it to your basket. When you are ready, go to your basket and follow the checkout steps.</>,
      },
      {
        q: 'Can I change my basket before I check out?',
        a: <>Yes. You can edit options, change quantities or remove items from your <Link href="/cart">basket</Link> at any time before checkout.</>,
      },
      {
        q: 'Can I change or cancel an order after placing it?',
        a: <>Contact us as soon as possible. If printing has not started we can usually make changes or cancel. See <Link href="/support/returns">returns and refunds</Link>.</>,
      },
      {
        q: 'Do you print large or custom quantities?',
        a: <>Yes. If the quantity or specification you need is not listed, <Link href="/contact">send us a message</Link> with the details and we will reply with a price.</>,
      },
    ],
  },
  {
    group: 'Artwork',
    items: [
      {
        q: 'What file format should I send?',
        a: <>A PDF with 3mm bleed, 300dpi images, CMYK colours and embedded or outlined fonts. Full details are in our <Link href="/support/artwork">artwork guidelines</Link>.</>,
      },
      {
        q: 'I do not have artwork. Can you help?',
        a: <>Yes. Our <Link href="/design">design service</Link> can create artwork for you or fix an existing file.</>,
      },
      {
        q: 'Will the colours match my screen exactly?',
        a: <>Screens and printed ink display colour differently, so there may be slight variations. Setting your artwork to CMYK gives the closest preview.</>,
      },
    ],
  },
  {
    group: 'Delivery',
    items: [
      {
        q: 'How long will my order take?',
        a: <>Standard delivery is free and takes 5–7 working days, Express is 2–3 working days and Next Day is available when you order before 2pm. Times start once your artwork is approved. See <Link href="/support/delivery">delivery information</Link>.</>,
      },
      {
        q: 'Can you deliver directly to my customer?',
        a: <>Yes. Enter your customer&apos;s address at checkout. Resellers can also have parcels sent without our branding; see our <Link href="/business/reseller">reseller programme</Link>.</>,
      },
    ],
  },
  {
    group: 'Accounts and quotes',
    items: [
      {
        q: 'Do I need an account to order?',
        a: <>An account lets you save addresses, see your order history, keep your saved quotes and manage your email preferences. You can <Link href="/register">create one</Link> in a minute.</>,
      },
      {
        q: 'Where are my saved quotes?',
        a: <>Quotes you save are stored in your account under <Link href="/dashboard/quotes">My Quotes</Link>, so you can come back and order later.</>,
      },
      {
        q: 'How do I change my details or password?',
        a: <>Sign in and go to <Link href="/dashboard/profile">your profile</Link>.</>,
      },
      {
        q: 'Do you offer business or trade accounts?',
        a: <>Yes. See <Link href="/business">business accounts</Link> and <Link href="/business/pricing">trade pricing</Link>.</>,
      },
    ],
  },
  {
    group: 'Discount codes',
    items: [
      {
        q: 'How do I use a discount code?',
        a: <>Enter your code in your basket or at checkout and the discount is applied to your order total if the code is valid.</>,
      },
      {
        q: 'Why is my discount code not working?',
        a: <>Codes may have an expiry date, a minimum order value, or apply only to certain products. Only one code can normally be used per order. If you think a code should work, <Link href="/contact">contact us</Link>.</>,
      },
    ],
  },
];

export default function FaqsPage() {
  return (
    <ContentPage
      title="Frequently asked questions"
      intro="Quick answers to the questions we are asked most often."
      crumbs={[{ name: 'Help Centre', href: '/support' }, { name: 'FAQs' }]}
    >
      {FAQS.map((g) => (
        <section key={g.group} className="mb-8">
          <h2 className="font-heading text-2xl font-bold text-primary-dark mb-3">{g.group}</h2>
          <div className="space-y-2">
            {g.items.map((item) => (
              <details key={item.q} className="group rounded-lg bg-white border border-neutral-medium shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="text-primary transition-transform group-open:rotate-45 text-xl leading-none" aria-hidden>+</span>
                </summary>
                <div className="px-5 pb-4 text-gray-700 leading-relaxed [&_a]:text-primary [&_a:hover]:underline">{item.a}</div>
              </details>
            ))}
          </div>
        </section>
      ))}
      <p className="text-neutral-dark">
        Can&apos;t find your answer? <Link href="/contact" className="text-primary hover:underline">Contact us</Link>.
      </p>
    </ContentPage>
  );
}
