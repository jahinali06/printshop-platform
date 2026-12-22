import { CATEGORIES } from "@/lib/catalogue/products";

/**
 * Product Categories
 */
export const PRODUCT_CATEGORIES = [
  {
    id: 'business-printing',
    name: 'Business Printing',
    slug: 'business-printing',
    description: 'Professional printing for your business needs',
    icon: 'briefcase',
    image: 'https://images.unsplash.com/photo-1718670013921-2f144aba173a?w=800&h=600&fit=crop',
  },
  {
    id: 'clothing-workwear',
    name: 'Clothing & Workwear',
    slug: 'clothing-workwear',
    description: 'Custom apparel and branded workwear',
    icon: 'shirt',
    image: 'https://images.unsplash.com/photo-1620799139652-715e4d5b232d?w=800&h=600&fit=crop',
  },
  {
    id: 'promotional-products',
    name: 'Promotional Products',
    slug: 'promotional-products',
    description: 'Marketing materials and promotional items',
    icon: 'gift',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&h=600&fit=crop',
  },
  {
    id: 'signs-displays',
    name: 'Signs & Displays',
    slug: 'signs-displays',
    description: 'Eye-catching signs and display materials',
    icon: 'billboard',
    image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&h=600&fit=crop',
  },
  {
    id: 'stickers-packaging',
    name: 'Stickers & Packaging',
    slug: 'stickers-packaging',
    description: 'Custom stickers, labels and packaging',
    icon: 'package',
    image: 'https://images.unsplash.com/photo-1540651810471-5699df74834f?w=800&h=600&fit=crop',
  },
  {
    id: 'personalised-gifts',
    name: 'Personalised Gifts',
    slug: 'personalised-gifts',
    description: 'Unique personalized gifts and items',
    icon: 'heart',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&h=600&fit=crop',
  },
];

/**
 * Site Configuration
 */
export const SITE_CONFIG = {
  name: 'PrintBaskets',
  description: 'Professional printing services, custom merchandise, and dropshipping for businesses and individuals',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
};

/**
 * Navigation Links
 */
export const NAV_LINKS = [
  {
    title: 'Products',
    href: '/products',
    children: CATEGORIES.map(cat => ({
      title: cat.name,
      href: `/categories/${cat.slug}`,
      description: cat.description,
    })),
  },
  {
    title: 'Design',
    href: '/design',
  },
  {
    title: 'Business',
    href: '/business',
  },
  {
    title: 'Support',
    href: '/support',
  },
];
