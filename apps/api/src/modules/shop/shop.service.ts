import { ConflictException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@printbaskets/database';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { EmailsService } from '../../common/mail/emails.service';
import { AddressDto, CartLineDto, CreateQuoteDto, DELIVERY_OPTIONS, PlaceOrderDto } from './dto/shop.dto';

const VAT_RATE = 0.2;
const money = (n: number) => Math.round(n * 100) / 100;

/** Adds working days (Mon–Fri) to a date. */
function addWorkingDays(from: Date, days: number): Date {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) left--;
  }
  return d;
}

/** Basket, checkout and address book for the signed-in customer. */
@Injectable()
export class ShopService {
  constructor(private prisma: PrismaService, private emails: EmailsService) {}

  // ---------- Basket ----------

  /** Product ids by slug, for the slugs in these lines. */
  private async productsBySlug(lines: CartLineDto[]) {
    const slugs = [...new Set(lines.map((l) => l.productId))];
    const rows = await this.prisma.product.findMany({
      where: { slug: { in: slugs } },
      select: { id: true, slug: true, productionDays: true },
    });
    return new Map(rows.map((r) => [r.slug, r]));
  }

  private async activeCart(userId: string) {
    const existing = await this.prisma.cart.findFirst({
      where: { userId, status: 'ACTIVE' },
      orderBy: { updatedAt: 'desc' },
    });
    return existing ?? this.prisma.cart.create({ data: { userId } });
  }

  /** The customer's saved basket, in the same shape the website uses. */
  async getCart(userId: string) {
    const cart = await this.prisma.cart.findFirst({
      where: { userId, status: 'ACTIVE' },
      orderBy: { updatedAt: 'desc' },
      include: { items: { orderBy: { createdAt: 'asc' } } },
    });
    if (!cart) return { items: [] };
    return {
      items: cart.items.map((i) => ({ ...(i.configuration as Record<string, unknown>), quantity: i.quantity })),
    };
  }

  /** Replaces the saved basket with the website's current one. */
  async saveCart(userId: string, lines: CartLineDto[]) {
    const products = await this.productsBySlug(lines);
    const cart = await this.activeCart(userId);
    const known = lines.filter((l) => products.has(l.productId));
    await this.prisma.$transaction([
      this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } }),
      this.prisma.cartItem.createMany({
        data: known.map((l) => ({
          cartId: cart.id,
          productId: products.get(l.productId)!.id,
          quantity: l.quantity,
          configuration: { ...l } as unknown as Prisma.InputJsonValue,
          unitPrice: money(l.price),
          totalPrice: money(l.price * l.quantity),
        })),
      }),
      this.prisma.cart.update({ where: { id: cart.id }, data: { updatedAt: new Date() } }),
    ]);
    return { saved: known.length };
  }

  // ---------- Addresses ----------

  async listAddresses(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  private addressData(dto: AddressDto) {
    const opt = (v?: string) => v?.trim() || null;
    return {
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      company: opt(dto.company),
      line1: dto.line1.trim(),
      line2: opt(dto.line2),
      city: dto.city.trim(),
      county: opt(dto.county),
      postcode: dto.postcode.trim().toUpperCase(),
      country: dto.country?.trim() || 'United Kingdom',
      phone: opt(dto.phone),
    };
  }

  async addAddress(userId: string, dto: AddressDto) {
    const data = this.addressData(dto);
    const count = await this.prisma.address.count({ where: { userId } });
    const makeDefault = dto.isDefault || count === 0;
    if (makeDefault) await this.prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    return this.prisma.address.create({ data: { ...data, userId, isDefault: makeDefault } });
  }

  /** Reuses an identical saved address (so checkout doesn't fill the address book with copies). */
  private async findOrAddAddress(userId: string, dto: AddressDto) {
    const data = this.addressData(dto);
    const same = await this.prisma.address.findFirst({
      where: { userId, firstName: data.firstName, lastName: data.lastName, line1: data.line1, postcode: data.postcode, city: data.city },
    });
    if (same) return same;
    return this.addAddress(userId, dto);
  }

  async setDefaultAddress(userId: string, id: string) {
    const address = await this.prisma.address.findFirst({ where: { id, userId } });
    if (!address) throw new NotFoundException('Address not found');
    await this.prisma.$transaction([
      this.prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
      this.prisma.address.update({ where: { id }, data: { isDefault: true } }),
    ]);
    return { success: true };
  }

  async deleteAddress(userId: string, id: string) {
    const address = await this.prisma.address.findFirst({ where: { id, userId } });
    if (!address) throw new NotFoundException('Address not found');
    const used = await this.prisma.order.count({ where: { OR: [{ billingAddressId: id }, { shippingAddressId: id }] } });
    if (used) throw new ConflictException('This address is on one of your orders, so it is kept for your records.');
    await this.prisma.address.delete({ where: { id } });
    if (address.isDefault) {
      const next = await this.prisma.address.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
      if (next) await this.prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
    return { success: true };
  }

  // ---------- Discount codes ----------

  /**
   * Checks a discount code against the database (discount_codes + promotions) and works out the saving.
   * Free-delivery codes report freeShipping instead of an amount.
   */
  async checkDiscount(rawCode: string, subtotal: number) {
    const code = rawCode.trim().toUpperCase();
    const row = await this.prisma.discountCode.findFirst({
      where: { code: { equals: code, mode: 'insensitive' } },
      include: { promotion: true },
    });
    const now = new Date();
    const p = row?.promotion;
    if (!row || !p || !row.isActive || p.status !== 'ACTIVE' || p.validFrom > now || p.validUntil < now) {
      throw new BadRequestException('This discount code is not valid');
    }
    if (row.usageLimit !== null && row.usageCount >= row.usageLimit) {
      throw new BadRequestException('This discount code has been used up');
    }
    if (p.minOrder !== null && subtotal < Number(p.minOrder)) {
      throw new BadRequestException(`This code needs an order of at least £${Number(p.minOrder).toFixed(2)} (before VAT)`);
    }
    let amount = 0;
    if (p.type === 'PERCENTAGE') amount = (subtotal * Number(p.value)) / 100;
    if (p.type === 'FIXED_AMOUNT') amount = Number(p.value);
    if (p.maxDiscount !== null) amount = Math.min(amount, Number(p.maxDiscount));
    amount = money(Math.min(amount, subtotal));
    return {
      id: row.id,
      code: row.code,
      description: p.description ?? p.name,
      type: p.type,
      amount,
      freeShipping: p.type === 'FREE_SHIPPING',
    };
  }

  // ---------- Quotes ----------

  private newNumber(prefix: string) {
    const d = new Date();
    const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    return `${prefix}-${ymd}-${randomBytes(3).toString('hex').toUpperCase()}`;
  }

  /** Saves a quote (valid for 30 days) from the product page or the basket. */
  async createQuote(userId: string, dto: CreateQuoteDto) {
    if (dto.items.length === 0) throw new BadRequestException('There is nothing to quote');
    const products = await this.productsBySlug(dto.items);
    const known = dto.items.filter((l) => products.has(l.productId));
    if (known.length === 0) throw new BadRequestException('These products are no longer available');
    const subtotal = money(known.reduce((sum, l) => sum + l.price * l.quantity, 0));
    const taxAmount = money(subtotal * VAT_RATE);
    const validUntil = new Date(Date.now() + 30 * 864e5);
    const quote = await this.prisma.quote.create({
      data: {
        quoteNumber: this.newNumber('Q'),
        userId,
        status: 'SENT',
        subtotal,
        taxAmount,
        total: money(subtotal + taxAmount),
        validUntil,
        notes: dto.notes?.trim() || null,
        items: {
          create: known.map((l) => ({
            productId: products.get(l.productId)!.id,
            quantity: l.quantity,
            configuration: { ...l } as unknown as Prisma.InputJsonValue,
            unitPrice: money(l.price),
            totalPrice: money(l.price * l.quantity),
            productionDays: products.get(l.productId)!.productionDays,
          })),
        },
      },
    });
    this.emails.quoteSaved(quote.id);
    this.emails.adminNewQuote(quote.id);
    return { quoteNumber: quote.quoteNumber, total: Number(quote.total), validUntil };
  }

  async listQuotes(userId: string) {
    const quotes = await this.prisma.quote.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
    const now = new Date();
    return quotes.map((q) => ({
      id: q.id,
      quoteNumber: q.quoteNumber,
      createdAt: q.createdAt,
      validUntil: q.validUntil,
      expired: q.validUntil < now,
      subtotal: Number(q.subtotal),
      total: Number(q.total),
      notes: q.notes,
      // Same shape as basket lines, so a quote can be put straight back into the basket.
      items: q.items.map((i) => ({ ...(i.configuration as Record<string, unknown>), quantity: i.quantity })),
    }));
  }

  // ---------- Orders ----------

  /**
   * Saves the order from checkout. No payment is taken yet, so it starts as "awaiting payment".
   * NOTE: item prices come from the website's price calculator; before taking real payments they
   * must be re-checked here, because a visitor could edit them in their browser.
   */
  async placeOrder(userId: string, dto: PlaceOrderDto) {
    if (dto.items.length === 0) throw new BadRequestException('Your basket is empty');
    const products = await this.productsBySlug(dto.items);
    const missing = dto.items.find((l) => !products.has(l.productId));
    if (missing) throw new BadRequestException(`"${missing.name}" is no longer available. Please remove it from your basket.`);

    const delivery = DELIVERY_OPTIONS[dto.deliveryOption];
    const subtotal = money(dto.items.reduce((sum, l) => sum + l.price * l.quantity, 0));
    const discount = dto.discountCode ? await this.checkDiscount(dto.discountCode, subtotal) : null;
    const discountAmount = discount?.amount ?? 0;
    const shippingAmount = discount?.freeShipping ? 0 : delivery.price;
    const taxAmount = money((subtotal - discountAmount + shippingAmount) * VAT_RATE);
    const total = money(subtotal - discountAmount + shippingAmount + taxAmount);
    const longestProduction = Math.max(...dto.items.map((l) => products.get(l.productId)!.productionDays));

    const address = await this.findOrAddAddress(userId, dto.shipping);

    for (let attempt = 0; ; attempt++) {
      try {
        const order = await this.prisma.order.create({
          data: {
            orderNumber: this.newNumber('PB'),
            userId,
            billingAddressId: address.id,
            shippingAddressId: address.id,
            subtotal,
            taxAmount,
            shippingAmount,
            discountAmount,
            discountCodeId: discount?.id,
            total,
            customerNotes: [`Delivery: ${delivery.name}`, dto.customerNotes?.trim()].filter(Boolean).join('\n'),
            estimatedDelivery: addWorkingDays(new Date(), longestProduction + delivery.workingDays),
            items: {
              create: dto.items.map((l) => ({
                productId: products.get(l.productId)!.id,
                quantity: l.quantity,
                configuration: { ...l } as unknown as Prisma.InputJsonValue,
                unitPrice: money(l.price),
                totalPrice: money(l.price * l.quantity),
                taxAmount: money(l.price * l.quantity * VAT_RATE),
                productionDays: products.get(l.productId)!.productionDays,
              })),
            },
          },
        });
        if (discount) {
          await this.prisma.discountCode.update({ where: { id: discount.id }, data: { usageCount: { increment: 1 } } });
        }
        // The basket has become an order.
        await this.prisma.cart.updateMany({ where: { userId, status: 'ACTIVE' }, data: { status: 'CONVERTED' } });
        this.emails.orderConfirmation(order.id);
        this.emails.adminNewOrder(order.id);
        return { id: order.id, orderNumber: order.orderNumber, total };
      } catch (e) {
        const clash = e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';
        if (!clash || attempt >= 4) throw e;
      }
    }
  }

  /** One of the customer's own orders, for the confirmation page. */
  async getOrder(userId: string, orderNumber: string) {
    const order = await this.prisma.order.findFirst({
      where: { userId, orderNumber },
      include: {
        items: true,
        shippingAddress: true,
        fulfilmentOrders: {
          include: { shipments: { include: { trackingEvents: { orderBy: { timestamp: 'desc' } } }, orderBy: { createdAt: 'asc' } } },
        },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    // Parcels sent by our print partners, with the carrier's tracking updates.
    const shipments = order.fulfilmentOrders.flatMap((f) =>
      f.shipments.map((sh) => ({
        carrier: sh.carrier,
        trackingNumber: sh.trackingNumber,
        trackingUrl: sh.trackingUrl,
        status: sh.status,
        shippedAt: sh.shippedAt,
        deliveredAt: sh.deliveredAt,
        events: sh.trackingEvents.map((e) => ({ status: e.status, location: e.location, description: e.description, timestamp: e.timestamp })),
      })),
    );
    return {
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      status: order.status,
      subtotal: Number(order.subtotal),
      shippingAmount: Number(order.shippingAmount),
      discountAmount: Number(order.discountAmount),
      taxAmount: Number(order.taxAmount),
      total: Number(order.total),
      estimatedDelivery: order.estimatedDelivery,
      shippingAddress: order.shippingAddress,
      shipments,
      items: order.items.map((i) => {
        const c = i.configuration as { name?: string; image?: string; options?: Record<string, string> } | null;
        return { name: c?.name ?? 'Item', image: c?.image, options: c?.options ?? {}, quantity: i.quantity, unitPrice: Number(i.unitPrice), totalPrice: Number(i.totalPrice), line: { ...(c as Record<string, unknown>), quantity: i.quantity } };
      }),
    };
  }
}
