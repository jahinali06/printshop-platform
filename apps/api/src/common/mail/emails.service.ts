import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { MailService } from './mail.service';
import type { EmailContent } from './email-layout';

const money = (n: unknown) => `£${Number(n).toFixed(2)}`;
const longDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const dateTime = (d: Date) =>
  d.toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });

type Who = { email: string; firstName: string | null };
const hello = (u: Who) => `Hello${u.firstName ? ' ' + u.firstName : ''},`;

/** Order statuses that send the customer an update, with the words for each. */
const STATUS_EMAILS: Record<string, { subject: string; heading: string; text: string; always: boolean }> = {
  PAID: {
    subject: 'Payment received for order {n}',
    heading: 'Payment received',
    text: 'Thank you, we have received your payment. Your order is now being prepared for print.',
    always: true,
  },
  PROCESSING: {
    subject: 'We are preparing order {n}',
    heading: 'Your order is being prepared',
    text: 'We are checking your order and getting it ready for print.',
    always: false,
  },
  ARTWORK_REQUIRED: {
    subject: 'Action needed: artwork for order {n}',
    heading: 'We need your artwork',
    text: 'Before we can print your order, we need your artwork or a change to it. Please reply to this email or contact us and we will help you get it right.',
    always: true,
  },
  ARTWORK_APPROVED: {
    subject: 'Artwork approved for order {n}',
    heading: 'Your artwork is approved',
    text: 'Your artwork has been checked and approved, and your order is moving to print.',
    always: false,
  },
  IN_PRODUCTION: {
    subject: 'Order {n} is being printed',
    heading: 'Your order is being printed',
    text: 'Good news: your order is now in production.',
    always: false,
  },
  DISPATCHED: {
    subject: 'Order {n} is on its way',
    heading: 'Your order is on its way',
    text: 'Your order has been sent and is on its way to you.',
    always: true,
  },
  DELIVERED: {
    subject: 'Order {n} has been delivered',
    heading: 'Your order has been delivered',
    text: 'Your order has been delivered. We hope you love it. If anything is not right, let us know within 14 days and we will put it right.',
    always: false,
  },
  CANCELLED: {
    subject: 'Order {n} has been cancelled',
    heading: 'Your order has been cancelled',
    text: 'Your order has been cancelled. If you have already paid, your refund will follow. If you did not expect this, please contact us.',
    always: true,
  },
  REFUNDED: {
    subject: 'Refund for order {n}',
    heading: 'Your refund is on its way',
    text: 'We have refunded your order. Refunds usually reach your account within 5 to 10 working days, depending on your bank.',
    always: true,
  },
};

/**
 * Every email PrintBasket sends. Each one is sent in the background and never stops
 * the page the customer is using: if sending fails, it is only written to the API log.
 * Alerts to the shop go to ADMIN_EMAIL in apps/api/.env.
 */
@Injectable()
export class EmailsService {
  private readonly logger = new Logger('Emails');

  constructor(
    private mail: MailService,
    private prisma: PrismaService,
    private config: ConfigService,
    private jwt: JwtService,
  ) {}

  private get site() {
    return this.config.get<string>('FRONTEND_URL', 'http://localhost:3000');
  }

  private get adminEmail() {
    return this.config.get<string>('ADMIN_EMAIL') || null;
  }

  /** Runs an email job in the background; problems are logged, never thrown. */
  private later(name: string, job: () => Promise<unknown>) {
    job().catch((error) => this.logger.error(`Could not prepare the "${name}" email: ${(error as Error).message}`));
  }

  private send(to: string, subject: string, content: EmailContent) {
    return this.mail.sendBranded(to, subject, content);
  }

  // ---------- Account ----------

  welcome(user: Who) {
    this.later('welcome', () =>
      this.send(user.email, 'Welcome to PrintBasket', {
        preview: 'Your account is ready. Here is what you can do with it.',
        heading: 'Welcome to PrintBasket',
        greeting: hello(user),
        paragraphs: [
          'Thank you for creating an account. Everything you need is now in one place:',
          '• Order professional print with instant prices\n• Save quotes and come back to them later\n• Track your orders and reorder in one click\n• Keep your delivery addresses ready for checkout',
        ],
        button: { label: 'Start shopping', url: `${this.site}/products` },
        note: 'Need help choosing paper, sizes or finishes? Visit our Help centre or reply to this email.',
      }),
    );
  }

  newSignIn(user: Who, device: string, when: Date) {
    this.later('new sign-in', () =>
      this.send(user.email, 'New sign-in to your PrintBasket account', {
        preview: `Your account was signed in to on ${dateTime(when)}.`,
        heading: 'New sign-in to your account',
        greeting: hello(user),
        paragraphs: ['Your PrintBasket account was just signed in to from a device we have not seen before.'],
        details: [
          { label: 'When', value: dateTime(when) },
          { label: 'Device', value: device },
        ],
        afterParagraphs: ['If this was you, you do not need to do anything.'],
        button: { label: 'Not you? Reset your password', url: `${this.site}/forgot-password` },
        note: 'For your security we send this email whenever your account is used on a new device or browser.',
      }),
    );
  }

  passwordChanged(user: Who) {
    this.later('password changed', () =>
      this.send(user.email, 'Your PrintBasket password was changed', {
        preview: 'Your password has just been changed.',
        heading: 'Your password was changed',
        greeting: hello(user),
        paragraphs: [`The password for your PrintBasket account was changed on ${dateTime(new Date())}.`],
        afterParagraphs: ['If you made this change, you do not need to do anything.'],
        button: { label: 'Not you? Reset your password', url: `${this.site}/forgot-password` },
        note: 'If you did not change your password, reset it straight away and contact us.',
      }),
    );
  }

  accountDeleted(user: Who) {
    this.later('account deleted', () =>
      this.send(user.email, 'Your PrintBasket account has been deleted', {
        preview: 'Your account and personal details have been removed.',
        heading: 'Your account has been deleted',
        greeting: hello(user),
        paragraphs: [
          'As you asked, your PrintBasket account has been deleted and your personal details have been removed.',
          'If you placed orders, we keep a record of them for our accounts, as the law requires, but they are no longer linked to your name or email.',
        ],
        afterParagraphs: ['Thank you for printing with us. You are always welcome back.'],
        note: 'If you did not ask for this, please contact us straight away.',
      }),
    );
  }

  // ---------- Orders ----------

  private async loadOrder(orderId: string) {
    return this.prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true, shippingAddress: true, user: true, discountCode: true },
    });
  }

  private orderBlocks(order: Awaited<ReturnType<EmailsService['loadOrder']>>) {
    const items = order.items.map((i) => {
      const c = i.configuration as { name?: string; options?: Record<string, string> } | null;
      const options = Object.entries(c?.options ?? {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · ');
      return { name: c?.name ?? 'Item', detail: options || undefined, price: money(i.totalPrice) };
    });
    const totals = [
      { label: 'Subtotal', value: money(order.subtotal) },
      ...(Number(order.discountAmount) > 0
        ? [{ label: `Discount${order.discountCode ? ` (${order.discountCode.code})` : ''}`, value: `−${money(order.discountAmount)}` }]
        : []),
      { label: 'Delivery', value: Number(order.shippingAmount) === 0 ? 'Free' : money(order.shippingAmount) },
      { label: 'VAT (20%)', value: money(order.taxAmount) },
      { label: 'Total', value: money(order.total), strong: true },
    ];
    const a = order.shippingAddress;
    const delivery = order.customerNotes?.match(/^Delivery: (.+)$/m)?.[1] ?? 'Standard';
    const info = [
      {
        title: 'Delivery address',
        lines: [`${a.firstName} ${a.lastName}`, a.company, a.line1, a.line2, [a.city, a.county].filter(Boolean).join(', '), a.postcode].filter(
          (l): l is string => !!l,
        ),
      },
      {
        title: 'Delivery',
        lines: [delivery, ...(order.estimatedDelivery ? [`Estimated: ${longDate(order.estimatedDelivery)}`] : [])],
      },
    ];
    return { items, totals, info };
  }

  orderConfirmation(orderId: string) {
    this.later('order confirmation', async () => {
      const order = await this.loadOrder(orderId);
      const { items, totals, info } = this.orderBlocks(order);
      const awaitingPayment = order.status === 'PENDING_PAYMENT';
      await this.send(order.user.email, `Order confirmed: ${order.orderNumber}`, {
        preview: `Thank you for your order ${order.orderNumber}. Total ${money(order.total)}.`,
        heading: 'Thank you for your order',
        greeting: hello(order.user),
        paragraphs: [
          `We have received your order ${order.orderNumber}, placed on ${longDate(order.createdAt)}. Here is a summary.`,
        ],
        items,
        totals,
        info,
        button: { label: 'View your order', url: `${this.site}/dashboard/orders/${encodeURIComponent(order.orderNumber)}` },
        afterParagraphs: ['We will email you as your order moves through production and when it is on its way.'],
        note: awaitingPayment
          ? 'Your order is saved as awaiting payment. No money has been taken yet: we will be in touch about payment before it goes to print.'
          : undefined,
      });
    });
  }

  orderStatus(orderId: string, status: string, tracking?: { carrier?: string | null; trackingNumber?: string | null; trackingUrl?: string | null }, message?: string) {
    const words = STATUS_EMAILS[status];
    if (!words) return;
    this.later(`order ${status.toLowerCase()}`, async () => {
      const order = await this.loadOrder(orderId);
      if (!words.always && !order.user.emailNotifications) return; // they switched order updates off
      if (order.user.status !== 'ACTIVE') return;
      const { items, totals, info } = this.orderBlocks(order);
      const details = [{ label: 'Order number', value: order.orderNumber }];
      if (status === 'PAID') details.push({ label: 'Amount paid', value: money(order.total) });
      if (tracking?.carrier) details.push({ label: 'Carrier', value: tracking.carrier });
      if (tracking?.trackingNumber) details.push({ label: 'Tracking number', value: tracking.trackingNumber });
      if (status === 'DISPATCHED' && order.estimatedDelivery) details.push({ label: 'Estimated delivery', value: longDate(order.estimatedDelivery) });
      const orderUrl = `${this.site}/dashboard/orders/${encodeURIComponent(order.orderNumber)}`;
      await this.send(order.user.email, words.subject.replace('{n}', order.orderNumber), {
        preview: words.text,
        heading: words.heading,
        greeting: hello(order.user),
        paragraphs: [words.text, ...(message?.trim() ? [message.trim()] : [])],
        details,
        ...(status === 'PAID' ? { items, totals } : {}),
        ...(status === 'DISPATCHED' ? { info: info.slice(0, 1) } : {}),
        button:
          status === 'DISPATCHED' && tracking?.trackingUrl
            ? { label: 'Track your parcel', url: tracking.trackingUrl }
            : status === 'DISPATCHED'
              ? { label: 'Track your order', url: `${orderUrl}#tracking` }
              : status === 'DELIVERED'
                ? { label: 'Order again', url: orderUrl }
                : { label: 'View your order', url: orderUrl },
        note: status === 'PAID' ? 'Keep this email as your receipt.' : undefined,
      });
    });
  }

  // ---------- Quotes and messages ----------

  quoteSaved(quoteId: string) {
    this.later('quote saved', async () => {
      const quote = await this.prisma.quote.findUniqueOrThrow({ where: { id: quoteId }, include: { items: true, user: true } });
      const items = quote.items.map((i) => {
        const c = i.configuration as { name?: string; options?: Record<string, string> } | null;
        const options = Object.entries(c?.options ?? {}).map(([k, v]) => `${k}: ${v}`).join(' · ');
        return { name: c?.name ?? 'Item', detail: options || undefined, price: money(i.totalPrice) };
      });
      await this.send(quote.user.email, `Your quote ${quote.quoteNumber}`, {
        preview: `Your quote is saved and valid until ${longDate(quote.validUntil)}.`,
        heading: 'Your quote is saved',
        greeting: hello(quote.user),
        paragraphs: [`Here is your quote ${quote.quoteNumber}. The prices are held until ${longDate(quote.validUntil)}.`],
        items,
        totals: [
          { label: 'Subtotal', value: money(quote.subtotal) },
          { label: 'VAT (20%)', value: money(quote.taxAmount) },
          { label: 'Total', value: money(quote.total), strong: true },
        ],
        button: { label: 'View and order', url: `${this.site}/dashboard/quotes` },
        note: 'Delivery is worked out at checkout. Prices may change after the quote expires.',
      });
    });
  }

  messageReceived(msg: { name: string; email: string; subject: string | null; message: string; type: string }) {
    this.later('message received', () =>
      this.send(msg.email, 'We have received your message', {
        preview: 'Thanks for getting in touch. We will reply by email soon.',
        heading: 'Thanks for getting in touch',
        greeting: `Hello ${msg.name},`,
        paragraphs: ['We have received your message and will reply by email as soon as we can, usually within one working day.'],
        details: [
          ...(msg.subject ? [{ label: 'Subject', value: msg.subject }] : []),
          { label: 'Your message', value: msg.message.length > 300 ? msg.message.slice(0, 300) + '…' : msg.message },
        ],
        button: { label: 'Visit our Help centre', url: `${this.site}/support` },
        note: 'You do not need to reply to this email.',
      }),
    );
  }

  // ---------- Promotions ----------

  unsubscribeUrl(userId: string) {
    const token = this.jwt.sign({ sub: userId, purpose: 'unsubscribe' });
    const api = this.config.get<string>('API_URL', `http://localhost:${this.config.get<string>('PORT', '3001')}`);
    return `${api}/api/email/unsubscribe?token=${encodeURIComponent(token)}`;
  }

  /** Sends an offer to one subscriber. Awaited (not in the background) so the sender can count results. */
  async promotion(
    user: Who & { id: string },
    offer: { subject: string; heading: string; message: string; code?: string; offerText?: string; validUntil?: Date; minOrder?: number | null },
  ) {
    const terms = [
      offer.validUntil ? `Valid until ${longDate(offer.validUntil)}.` : null,
      offer.minOrder ? `Minimum order ${money(offer.minOrder)}.` : null,
      offer.code ? 'Enter the code in your basket or at checkout.' : null,
    ].filter(Boolean);
    return this.send(user.email, offer.subject, {
      preview: offer.offerText ?? offer.message.slice(0, 100),
      heading: offer.heading,
      greeting: hello(user),
      paragraphs: offer.message.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
      ...(offer.code ? { highlight: { label: offer.offerText ?? 'Your code', value: offer.code } } : {}),
      button: { label: 'Shop now', url: `${this.site}/products` },
      note: terms.length ? terms.join(' ') : undefined,
      unsubscribeUrl: this.unsubscribeUrl(user.id),
    });
  }

  // ---------- Alerts to the shop ----------

  adminNewOrder(orderId: string) {
    const to = this.adminEmail;
    if (!to) return;
    this.later('new order alert', async () => {
      const order = await this.loadOrder(orderId);
      const { items, totals, info } = this.orderBlocks(order);
      await this.send(to, `New order ${order.orderNumber}: ${money(order.total)}`, {
        preview: `${order.user.firstName ?? ''} ${order.user.lastName ?? ''} placed an order for ${money(order.total)}.`,
        heading: 'New order received',
        paragraphs: [`${[order.user.firstName, order.user.lastName].filter(Boolean).join(' ') || 'A customer'} (${order.user.email}) placed order ${order.orderNumber}.`],
        items,
        totals,
        info,
        button: { label: 'Manage orders', url: `${this.site}/admin/orders` },
        note: order.customerNotes ? `Customer notes: ${order.customerNotes}` : undefined,
      });
    });
  }

  adminNewQuote(quoteId: string) {
    const to = this.adminEmail;
    if (!to) return;
    this.later('new quote alert', async () => {
      const quote = await this.prisma.quote.findUniqueOrThrow({ where: { id: quoteId }, include: { user: true, items: true } });
      await this.send(to, `New quote ${quote.quoteNumber}: ${money(quote.total)}`, {
        preview: `${quote.user.email} saved a quote for ${money(quote.total)}.`,
        heading: 'New quote saved',
        paragraphs: [`${quote.user.email} saved quote ${quote.quoteNumber} with ${quote.items.length} item(s). They may need a nudge to order.`],
        details: [
          { label: 'Total inc. VAT', value: money(quote.total) },
          { label: 'Valid until', value: longDate(quote.validUntil) },
        ],
      });
    });
  }

  adminNewMessage(msg: { name: string; email: string; phone: string | null; company: string | null; subject: string | null; message: string; type: string }) {
    const to = this.adminEmail;
    if (!to) return;
    const kind = msg.type.replace(/_/g, ' ').toLowerCase();
    this.later('new message alert', () =>
      this.send(to, `New ${kind} enquiry from ${msg.name}`, {
        preview: msg.message.slice(0, 100),
        heading: `New ${kind} enquiry`,
        paragraphs: msg.message.split(/\n+/).filter(Boolean),
        details: [
          { label: 'From', value: msg.name },
          { label: 'Email', value: msg.email },
          ...(msg.phone ? [{ label: 'Phone', value: msg.phone }] : []),
          ...(msg.company ? [{ label: 'Company', value: msg.company }] : []),
          ...(msg.subject ? [{ label: 'Subject', value: msg.subject }] : []),
        ],
        button: { label: `Reply to ${msg.name}`, url: `mailto:${msg.email}` },
        note: 'This message is also saved in the contact_messages table in Supabase.',
      }),
    );
  }
}
