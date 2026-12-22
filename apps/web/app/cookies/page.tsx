import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage, Section } from '@/components/layout/content-page';

export const metadata: Metadata = {
  title: 'Cookie Policy | PrintBaskets',
  description: 'The cookies and browser storage used by PrintBaskets.',
};

const STORAGE = [
  { name: 'Sign-in token', type: 'Local storage', purpose: 'Keeps you signed in to your account between pages and visits.', duration: 'Until you sign out or it expires' },
  { name: 'User details', type: 'Local storage', purpose: 'Shows your name in the header straight away when you are signed in.', duration: 'Until you sign out' },
  { name: 'Basket', type: 'Local storage', purpose: 'Remembers the items in your basket.', duration: 'Until you check out or clear your basket' },
  { name: 'Discount code', type: 'Session storage', purpose: 'Remembers a discount code you entered between the basket and checkout.', duration: 'Until you close the browser tab' },
];

export default function CookiesPage() {
  return (
    <ContentPage
      title="Cookie policy"
      crumbs={[{ name: 'Cookie policy' }]}
      notice="Draft — to be reviewed before launch. Check this list against the live site before publishing."
    >
      <Section title="Summary">
        <p>
          PrintBaskets uses only the storage that is strictly necessary to run the website: keeping you signed in and
          remembering your basket. We do not use advertising cookies, and we do not use cookies to track you across other
          websites.
        </p>
      </Section>

      <Section title="What we store in your browser">
        <p>
          Cookies and local storage are small pieces of information saved by your browser. We use your browser&apos;s
          local storage for the following:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-medium">
                <th className="py-2 pr-4 font-semibold text-gray-900">Name</th>
                <th className="py-2 pr-4 font-semibold text-gray-900">Type</th>
                <th className="py-2 pr-4 font-semibold text-gray-900">Purpose</th>
                <th className="py-2 font-semibold text-gray-900">How long</th>
              </tr>
            </thead>
            <tbody>
              {STORAGE.map((s) => (
                <tr key={s.name} className="border-b border-neutral-medium last:border-0 align-top">
                  <td className="py-2 pr-4 font-medium">{s.name}</td>
                  <td className="py-2 pr-4">{s.type}</td>
                  <td className="py-2 pr-4">{s.purpose}</td>
                  <td className="py-2">{s.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Because this storage is strictly necessary for features you ask for, it does not need your consent under the
          Privacy and Electronic Communications Regulations (PECR).
        </p>
      </Section>

      <Section title="Analytics and third parties">
        <p>
          We do not currently use analytics or advertising cookies. If we add any non-essential cookies in future, we will
          update this policy and ask for your consent before setting them. [Review before launch.]
        </p>
      </Section>

      <Section title="Managing storage">
        <p>
          You can clear cookies and local storage in your browser settings at any time. If you do, you will be signed out
          and your basket will be emptied on that device (items saved to your account are kept).
        </p>
      </Section>

      <Section title="More information">
        <p>
          See our <Link href="/privacy">privacy policy</Link> for how we handle your personal data, or <Link href="/contact">contact us</Link> with
          any questions. Last updated: [date].
        </p>
      </Section>
    </ContentPage>
  );
}
