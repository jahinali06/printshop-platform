'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { apiClient, type Discount } from '@/lib/api-client';
import { DISCOUNT_KEY } from '@/lib/discount';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Pencil } from 'lucide-react';
import { useCart, type CartItem } from '@/contexts/cart-context';

/** Opens the product with this item's choices filled in (items added before editing existed just open the product). */
const editHref = (item: CartItem) =>
  item.config ? `/products/${item.slug}?edit=${encodeURIComponent(item.id)}` : `/products/${item.slug}`;

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [codeInput, setCodeInput] = useState('');
  const [discount, setDiscount] = useState<Discount | null>(null);
  const [codeMessage, setCodeMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [quoteState, setQuoteState] = useState<{ busy?: boolean; ok?: string; error?: string }>({});

  // Re-check a code already applied (the basket may have changed since).
  useEffect(() => {
    const code = sessionStorage.getItem(DISCOUNT_KEY);
    if (!code || items.length === 0) return;
    apiClient
      .checkDiscount(code, subtotal)
      .then((d) => {
        setDiscount(d);
        setCodeInput(d.code);
      })
      .catch((e) => {
        setDiscount(null);
        sessionStorage.removeItem(DISCOUNT_KEY);
        setCodeMessage({ ok: false, text: (e as Error).message });
      });
  }, [subtotal, items.length]);

  const applyCode = async () => {
    setCodeMessage(null);
    if (!codeInput.trim()) return;
    try {
      const d = await apiClient.checkDiscount(codeInput, subtotal);
      setDiscount(d);
      sessionStorage.setItem(DISCOUNT_KEY, d.code);
      setCodeMessage({ ok: true, text: d.freeShipping ? 'Free delivery applied' : `You save £${d.amount.toFixed(2)}` });
    } catch (e) {
      setDiscount(null);
      sessionStorage.removeItem(DISCOUNT_KEY);
      setCodeMessage({ ok: false, text: (e as Error).message });
    }
  };

  const removeCode = () => {
    setDiscount(null);
    setCodeInput('');
    setCodeMessage(null);
    sessionStorage.removeItem(DISCOUNT_KEY);
  };

  // Saves the whole basket as a quote in the customer's account (valid 30 days).
  const requestQuote = async () => {
    if (!user) {
      router.push('/login?next=/cart');
      return;
    }
    setQuoteState({ busy: true });
    try {
      const q = await apiClient.createQuote(items);
      setQuoteState({ ok: `Quote ${q.quoteNumber} saved to your account. It is valid for 30 days.` });
    } catch (e) {
      setQuoteState({ error: (e as Error).message || 'Could not save the quote. Please try again.' });
    }
  };

  const discountAmount = discount?.amount ?? 0;
  const vatRate = 0.2;
  const vat = (subtotal - discountAmount) * vatRate;
  const shipping = 0; // Delivery is chosen at checkout
  const total = subtotal - discountAmount + vat + shipping;

  const isEmpty = items.length === 0;

  return (
    <main className="flex-1 py-12 px-6">
      <div className="container mx-auto max-w-7xl">
        <h1 className="font-heading text-4xl font-bold text-gray-900 mb-8">
          Shopping Cart
        </h1>

        {isEmpty ? (
          // Empty Cart
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-100 rounded-full mb-6">
              <span className="text-6xl opacity-50">🛒</span>
            </div>
            <h2 className="font-heading text-2xl font-bold text-gray-900 mb-4">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-8">
              Add some products to get started
            </p>
            <Button asChild size="lg">
              <Link href="/products">
                Browse Products
              </Link>
            </Button>
          </div>
        ) : (
          // Cart with Items
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-6">
                    <div className="flex gap-6">
                      {/* Product Image */}
                      <Link href={editHref(item)} aria-label={`Edit ${item.name}`} className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <span className="text-3xl opacity-20">📄</span>
                        )}
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-heading text-lg font-semibold text-gray-900">
                              <Link href={editHref(item)} className="hover:text-primary">{item.name}</Link>
                            </h3>
                            <p className="text-sm text-gray-500">SKU: {item.sku}</p>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-gray-400 hover:text-error transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>

                        {/* Configuration */}
                        <div className="text-sm text-gray-600 mb-4 space-y-1">
                          {Object.entries(item.options).map(([key, value]) => (
                            <div key={key}>
                              <span className="font-medium capitalize">{key}:</span> {value}
                            </div>
                          ))}
                          <Link
                            href={editHref(item)}
                            className="mt-2 inline-flex items-center gap-1.5 font-medium text-primary hover:text-primary-dark"
                          >
                            <Pencil className="h-4 w-4" />
                            {item.config ? 'Edit options' : 'View product'}
                          </Link>
                        </div>

                        {/* Price and Quantity */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50"
                            >
                              −
                            </button>
                            <span className="font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50"
                            >
                              +
                            </button>
                          </div>
                          <div className="text-right">
                            <div className="font-heading text-xl font-bold text-gray-900">
                              £{(item.price * item.quantity).toFixed(2)}
                            </div>
                            <div className="text-sm text-gray-500">
                              £{item.price.toFixed(2)} each
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Continue Shopping */}
              <div className="pt-4">
                <Link
                  href="/products"
                  className="text-primary hover:text-primary/80 font-medium inline-flex items-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <Card>
                <CardContent className="p-6">
                  <h2 className="font-heading text-xl font-bold mb-6">Order Summary</h2>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-gray-700">
                      <span>Subtotal</span>
                      <span>£{subtotal.toFixed(2)}</span>
                    </div>
                    {discount && discountAmount > 0 && (
                      <div className="flex justify-between text-success">
                        <span>Discount ({discount.code})</span>
                        <span>−£{discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-gray-700">
                      <span>VAT (20%)</span>
                      <span>£{vat.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                      <span>Shipping</span>
                      <span className="text-success font-medium">FREE</span>
                    </div>
                    <div className="border-t border-gray-200 pt-3 mt-3">
                      <div className="flex justify-between font-heading text-xl font-bold">
                        <span>Total</span>
                        <span>£{total.toFixed(2)}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Inc. VAT
                      </p>
                    </div>
                  </div>

                  {/* Discount Code */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Discount Code
                    </label>
                    <form
                      className="flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        applyCode();
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Enter code"
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value)}
                        disabled={!!discount}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:bg-gray-50"
                      />
                      {discount ? (
                        <Button type="button" variant="outline" onClick={removeCode}>Remove</Button>
                      ) : (
                        <Button type="submit" variant="outline">Apply</Button>
                      )}
                    </form>
                    {codeMessage && (
                      <p className={`mt-2 text-sm ${codeMessage.ok ? 'text-success' : 'text-red-600'}`}>{codeMessage.text}</p>
                    )}
                  </div>

                  {/* Checkout Button */}
                  <Button asChild className="w-full mb-3" size="lg">
                    <Link href="/checkout">
                      Proceed to Checkout
                    </Link>
                  </Button>

                  <Button variant="outline" className="w-full" onClick={requestQuote} isLoading={quoteState.busy}>
                    {user ? 'Save as a Quote' : 'Sign in to Save a Quote'}
                  </Button>
                  {quoteState.ok && (
                    <p className="mt-2 text-sm text-success">
                      {quoteState.ok} <Link href="/dashboard/quotes" className="underline">View quotes</Link>
                    </p>
                  )}
                  {quoteState.error && <p className="mt-2 text-sm text-red-600">{quoteState.error}</p>}

                  {/* Trust Badges */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="space-y-3 text-sm text-gray-600">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-success mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Secure checkout
                      </div>
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-success mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Free delivery on orders over £50
                      </div>
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-success mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        30-day money-back guarantee
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Need Help */}
              <Card className="mt-6">
                <CardContent className="p-6">
                  <h3 className="font-heading font-semibold mb-2">Need Help?</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Our team is here to assist you with your order
                  </p>
                  <Link
                    href="/support"
                    className="text-sm text-primary hover:text-primary/80 font-medium"
                  >
                    Contact Support →
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
