import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';

export const metadata: Metadata = {
  title: 'Delivery Information | PrintBaskets',
  description: 'PrintBaskets delivery options: free standard delivery, express and next day.',
};

const OPTIONS = [
  { name: 'Standard', price: 'Free', time: '5–7 working days' },
  { name: 'Express', price: '£9.99', time: '2–3 working days' },
  { name: 'Next Day', price: '£19.99', time: 'Next working day when you order before 2pm' },
];

export default function DeliveryPage() {
  return (
    <ContentPage
      title="Delivery information"
      intro="How long your order takes and how we get it to you."
      crumbs={[{ name: 'Help Centre', href: '/support' }, { name: 'Delivery information' }]}
    >
      <Section title="Delivery options">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-medium">
                <th className="py-2 pr-4 font-semibold text-gray-900">Option</th>
                <th className="py-2 pr-4 font-semibold text-gray-900">Price</th>
                <th className="py-2 font-semibold text-gray-900">Delivery time</th>
              </tr>
            </thead>
            <tbody>
              {OPTIONS.map((o) => (
                <tr key={o.name} className="border-b border-neutral-medium last:border-0">
                  <td className="py-2 pr-4 font-medium">{o.name}</td>
                  <td className="py-2 pr-4">{o.price}</td>
                  <td className="py-2">{o.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>You choose your delivery option at checkout. Delivery times are estimates and are counted in working days (Monday to Friday, excluding UK bank holidays).</p>
      </Section>

      <Section title="Production and artwork deadlines">
        <p>
          Your order goes into production once we have both your payment confirmation and print-ready artwork. Delivery
          times are counted from that point, not from when you place the order.
        </p>
        <p>
          If your artwork needs fixing, or we are waiting for you to approve a proof, the clock starts again once the
          final artwork is approved. To avoid delays, check your files against our <Link href="/support/artwork">artwork guidelines</Link> before
          uploading.
        </p>
        <p>
          The 2pm next-day cut-off applies to orders with approved artwork. Large quantities, special finishes and some
          products (such as clothing, signs and banners) may need extra production time; any extra time is shown on the
          product page or confirmed with you.
        </p>
      </Section>

      <Section title="Where we deliver">
        <p>
          We deliver to addresses in the United Kingdom. Some remote areas, including the Scottish Highlands and islands,
          Northern Ireland and offshore islands, may take longer. For deliveries outside the UK, please <Link href="/contact">contact us</Link> first.
        </p>
      </Section>

      <Section title="Tracking your order">
        <p>
          You can see the status of your orders in <Link href="/dashboard/orders">your account</Link>. Once an order has
          been dispatched, tracking details are shown there when available.
        </p>
      </Section>

      <Section title="Damaged or missing parcels">
        <p>
          If your parcel arrives damaged or does not arrive within the expected time, please tell us within 14 days. See
          our <Link href="/support/returns">returns and refunds</Link> page.
        </p>
      </Section>
    </ContentPage>
  );
}
