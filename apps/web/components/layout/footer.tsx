import Link from 'next/link';
import { CurrentYear } from './current-year';

export function Footer() {
  const footerLinks = {
    'Products': [
      { name: 'Flyers & Leaflets', href: '/categories/flyers-leaflets' },
      { name: 'Business Cards', href: '/categories/business-cards' },
      { name: 'Posters', href: '/categories/posters' },
      { name: 'Banners', href: '/categories/banners' },
      { name: 'Stickers', href: '/categories/stickers' },
      { name: 'Gifts', href: '/categories/gifts' },
    ],
    'Company': [
      { name: 'About Us', href: '/about' },
      { name: 'Contact', href: '/contact' },
      { name: 'Careers', href: '/careers' },
      { name: 'Blog', href: '/blog' },
    ],
    'Support': [
      { name: 'Help Centre', href: '/support' },
      { name: 'Artwork Guidelines', href: '/support/artwork' },
      { name: 'Delivery Information', href: '/support/delivery' },
      { name: 'Returns & Refunds', href: '/support/returns' },
      { name: 'FAQs', href: '/support/faqs' },
    ],
    'Business': [
      { name: 'Business Accounts', href: '/business' },
      { name: 'Trade Pricing', href: '/business/pricing' },
      { name: 'Reseller Program', href: '/business/reseller' },
      { name: 'API Access', href: '/business/api' },
    ],
  };

  return (
    <footer className="bg-primary-dark text-white mt-auto">
      <div className="container mx-auto max-w-7xl px-6 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-accent to-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">P</span>
              </div>
              <span className="font-heading font-bold text-xl">PrintBaskets</span>
            </div>
            <p className="text-white/80 text-sm">
              Professional printing services and custom products for businesses and individuals.
            </p>
          </div>

          {/* Footer Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-heading font-semibold mb-4">{title}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-white/80 hover:text-white text-sm transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/20 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-white/60 text-sm">
            © <CurrentYear /> PrintBaskets. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <Link href="/privacy" className="text-white/60 hover:text-white text-sm transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-white/60 hover:text-white text-sm transition-colors">
              Terms of Service
            </Link>
            <Link href="/cookies" className="text-white/60 hover:text-white text-sm transition-colors">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
