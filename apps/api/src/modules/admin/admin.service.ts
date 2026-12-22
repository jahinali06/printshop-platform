import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma.service';
import { EmailsService } from '../../common/mail/emails.service';
import { CreatePromotionDto, UpdateOrderDto } from './admin.dto';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Staff tools: update orders (which emails the customer) and run promotions. */
@Injectable()
export class AdminService {
  private readonly logger = new Logger('Admin');

  constructor(private prisma: PrismaService, private emails: EmailsService) {}

  // ---------- Orders ----------

  async listOrders(status?: string, search?: string) {
    const q = search?.trim();
    const orders = await this.prisma.order.findMany({
      where: {
        ...(status ? { status: status as never } : {}),
        ...(q
          ? {
              OR: [
                { orderNumber: { contains: q, mode: 'insensitive' } },
                { user: { email: { contains: q, mode: 'insensitive' } } },
                { user: { lastName: { contains: q, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: { select: { email: true, firstName: true, lastName: true } },
        shippingAddress: { select: { city: true, postcode: true } },
        _count: { select: { items: true } },
        fulfilmentOrders: { include: { shipments: { orderBy: { createdAt: 'desc' }, take: 1 } } },
      },
    });
    return orders.map((o) => {
      const shipment = o.fulfilmentOrders.flatMap((f) => f.shipments)[0];
      return {
        orderNumber: o.orderNumber,
        createdAt: o.createdAt,
        status: o.status,
        paymentStatus: o.paymentStatus,
        total: Number(o.total),
        items: o._count.items,
        customer: { email: o.user.email, name: [o.user.firstName, o.user.lastName].filter(Boolean).join(' ') },
        destination: [o.shippingAddress.city, o.shippingAddress.postcode].filter(Boolean).join(', '),
        delivery: o.customerNotes?.match(/^Delivery: (.+)$/m)?.[1] ?? null,
        tracking: shipment ? { carrier: shipment.carrier, trackingNumber: shipment.trackingNumber, trackingUrl: shipment.trackingUrl } : null,
      };
    });
  }

  async updateOrder(orderNumber: string, dto: UpdateOrderDto) {
    const order = await this.prisma.order.findUnique({ where: { orderNumber } });
    if (!order) throw new NotFoundException('Order not found');
    const changed = order.status !== dto.status;
    const hasTracking = !!(dto.carrier || dto.trackingNumber || dto.trackingUrl);
    if (!changed && !hasTracking) throw new BadRequestException('Nothing to change: pick a different status or add tracking.');

    await this.prisma.$transaction(async (tx) => {
      const data: Prisma.OrderUpdateInput = { status: dto.status };
      if (dto.status === 'PAID' && order.paymentStatus !== 'CAPTURED') {
        data.paymentStatus = 'CAPTURED';
        // Payment taken outside the website (e.g. bank transfer) until card payments are added.
        await tx.payment.create({ data: { orderId: order.id, amount: order.total, method: 'OTHER', status: 'CAPTURED', metadata: { recordedBy: 'staff' } } });
      }
      if (dto.status === 'REFUNDED') data.paymentStatus = 'REFUNDED';
      await tx.order.update({ where: { id: order.id }, data });

      if (dto.status === 'DISPATCHED' || hasTracking) {
        const fulfilment = await this.fulfilmentFor(tx, order.id);
        const latest = await tx.shipment.findFirst({ where: { fulfilmentOrderId: fulfilment.id }, orderBy: { createdAt: 'desc' } });
        const tracking = {
          carrier: dto.carrier?.trim() || latest?.carrier || null,
          trackingNumber: dto.trackingNumber?.trim() || latest?.trackingNumber || null,
          trackingUrl: dto.trackingUrl?.trim() || latest?.trackingUrl || null,
        };
        if (latest && latest.status !== 'DELIVERED') {
          await tx.shipment.update({ where: { id: latest.id }, data: { ...tracking, status: 'IN_TRANSIT', shippedAt: latest.shippedAt ?? new Date() } });
          if (changed) await tx.trackingEvent.create({ data: { shipmentId: latest.id, status: 'DISPATCHED', description: 'Dispatched', timestamp: new Date() } });
        } else {
          await tx.shipment.create({
            data: {
              fulfilmentOrderId: fulfilment.id,
              ...tracking,
              status: 'IN_TRANSIT',
              shippedAt: new Date(),
              trackingEvents: { create: { status: 'DISPATCHED', description: `Dispatched${tracking.carrier ? ` with ${tracking.carrier}` : ''}`, timestamp: new Date() } },
            },
          });
        }
      }
      if (dto.status === 'DELIVERED') {
        const shipments = await tx.shipment.findMany({ where: { fulfilmentOrder: { orderId: order.id }, status: { not: 'DELIVERED' } } });
        for (const s of shipments) {
          await tx.shipment.update({ where: { id: s.id }, data: { status: 'DELIVERED', deliveredAt: new Date() } });
          await tx.trackingEvent.create({ data: { shipmentId: s.id, status: 'DELIVERED', description: 'Delivered', timestamp: new Date() } });
        }
      }
      if (dto.message?.trim()) {
        const stamp = new Date().toLocaleString('en-GB', { timeZone: 'Europe/London' });
        await tx.order.update({
          where: { id: order.id },
          data: { adminNotes: [order.adminNotes, `${stamp} (${dto.status}): ${dto.message.trim()}`].filter(Boolean).join('\n') },
        });
      }
    });

    let emailed = false;
    if (dto.notify !== false && changed) {
      const shipment = await this.prisma.shipment.findFirst({ where: { fulfilmentOrder: { orderId: order.id } }, orderBy: { createdAt: 'desc' } });
      this.emails.orderStatus(order.id, dto.status, shipment ?? undefined, dto.message);
      emailed = true;
    }
    return { orderNumber, status: dto.status, emailed };
  }

  /** The fulfilment record a parcel hangs off; orders printed in-house use a "PrintBasket" supplier. */
  private async fulfilmentFor(tx: Prisma.TransactionClient, orderId: string) {
    const existing = await tx.fulfilmentOrder.findFirst({ where: { orderId }, orderBy: { createdAt: 'asc' } });
    if (existing) return existing;
    const supplier =
      (await tx.supplier.findUnique({ where: { code: 'PRINTBASKET' } })) ??
      (await tx.supplier.create({ data: { name: 'PrintBasket (in-house)', code: 'PRINTBASKET' } }));
    return tx.fulfilmentOrder.create({ data: { orderId, supplierId: supplier.id, status: 'COMPLETED', completedAt: new Date() } });
  }

  // ---------- Promotions ----------

  async listPromotions() {
    const promos = await this.prisma.promotion.findMany({ orderBy: { createdAt: 'desc' }, include: { discountCodes: true } });
    const subscribers = await this.subscriberCount();
    return {
      subscribers,
      promotions: promos.map((p) => ({
        id: p.id,
        name: p.name,
        type: p.type,
        value: Number(p.value),
        minOrder: p.minOrder ? Number(p.minOrder) : null,
        validUntil: p.validUntil,
        active: p.status === 'ACTIVE' && p.discountCodes.some((c) => c.isActive),
        expired: p.validUntil < new Date(),
        codes: p.discountCodes.map((c) => ({ code: c.code, used: c.usageCount, limit: c.usageLimit })),
      })),
    };
  }

  private subscriberCount() {
    return this.prisma.user.count({ where: { marketingEmails: true, status: 'ACTIVE', role: 'CUSTOMER' } });
  }

  async createPromotion(dto: CreatePromotionDto) {
    const code = dto.code.trim().toUpperCase();
    const validUntil = new Date(dto.validUntil);
    if (validUntil < new Date()) throw new BadRequestException('The end date must be in the future');
    if (dto.type === 'PERCENTAGE' && (dto.value <= 0 || dto.value > 100)) throw new BadRequestException('A percentage must be between 1 and 100');
    if (dto.type === 'FIXED_AMOUNT' && dto.value <= 0) throw new BadRequestException('Enter how many pounds off');
    const clash = await this.prisma.discountCode.findFirst({ where: { code: { equals: code, mode: 'insensitive' } } });
    if (clash) throw new ConflictException(`The code ${code} already exists`);

    const promo = await this.prisma.promotion.create({
      data: {
        name: dto.name.trim(),
        type: dto.type,
        value: dto.type === 'FREE_SHIPPING' ? 0 : dto.value,
        minOrder: dto.minOrder || null,
        validFrom: new Date(),
        validUntil,
        discountCodes: { create: { code, usageLimit: dto.usageLimit ?? null } },
      },
    });

    let sent = 0;
    let failed = 0;
    if (dto.sendEmail) {
      const offerText =
        dto.type === 'PERCENTAGE' ? `${dto.value}% off` : dto.type === 'FIXED_AMOUNT' ? `£${dto.value.toFixed(2)} off` : 'Free delivery';
      const subscribers = await this.prisma.user.findMany({
        where: { marketingEmails: true, status: 'ACTIVE', role: 'CUSTOMER' },
        select: { id: true, email: true, firstName: true },
      });
      for (const user of subscribers) {
        const ok = await this.emails
          .promotion(user, {
            subject: dto.subject?.trim() || `${offerText} at PrintBasket`,
            heading: dto.subject?.trim() || `${offerText} your next order`,
            message: dto.message?.trim() || `Here is ${offerText.toLowerCase()} your next PrintBasket order. Use the code below in your basket or at checkout.`,
            code,
            offerText: `${offerText} with code`,
            validUntil,
            minOrder: dto.minOrder,
          })
          .catch(() => false);
        if (ok) sent++;
        else failed++;
        await sleep(600); // stay under the email service's sending limit
      }
      this.logger.log(`Promotion ${code}: emailed ${sent}, failed ${failed}`);
    }
    return { id: promo.id, code, sent, failed };
  }

  async setPromotionActive(id: string, active: boolean) {
    const promo = await this.prisma.promotion.findUnique({ where: { id } });
    if (!promo) throw new NotFoundException('Promotion not found');
    await this.prisma.$transaction([
      this.prisma.promotion.update({ where: { id }, data: { status: active ? 'ACTIVE' : 'INACTIVE' } }),
      this.prisma.discountCode.updateMany({ where: { promotionId: id }, data: { isActive: active } }),
    ]);
    return { id, active };
  }
}
