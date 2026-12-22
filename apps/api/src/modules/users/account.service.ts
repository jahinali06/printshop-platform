import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { OrderStatus, Prisma } from '@printbaskets/database';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../common/prisma.service';
import { randomBytes } from 'crypto';
import { EmailsService } from '../../common/mail/emails.service';
import { ChangePasswordDto, DeleteAccountDto, UpdateProfileDto } from './dto/account.dto';

/** The simple order states the customer dashboard shows. */
export type DashboardStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

const STATUS: Record<OrderStatus, DashboardStatus> = {
  PENDING_PAYMENT: 'pending',
  PAID: 'processing',
  PROCESSING: 'processing',
  ARTWORK_REQUIRED: 'processing',
  ARTWORK_APPROVED: 'processing',
  IN_PRODUCTION: 'processing',
  DISPATCHED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'cancelled',
  FAILED: 'cancelled',
};

/** Orders that are still on their way to the customer. */
const ACTIVE: OrderStatus[] = ['PENDING_PAYMENT', 'PAID', 'PROCESSING', 'ARTWORK_REQUIRED', 'ARTWORK_APPROVED', 'IN_PRODUCTION', 'DISPATCHED'];
/** Orders that count towards "total spent". */
const NOT_SPENT: OrderStatus[] = ['PENDING_PAYMENT', 'CANCELLED', 'REFUNDED', 'FAILED'];

const orderInclude = {
  _count: { select: { items: true } },
  fulfilmentOrders: { select: { shipments: { select: { trackingNumber: true }, orderBy: { createdAt: 'desc' as const }, take: 1 } } },
} satisfies Prisma.OrderInclude;

type OrderRow = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

/** Everything the signed-in customer's own account pages need. */
@Injectable()
export class AccountService {
  constructor(private prisma: PrismaService, private emails: EmailsService) {}

  private toOrder(o: OrderRow) {
    const tracking = o.fulfilmentOrders.flatMap((f) => f.shipments).find((s) => s.trackingNumber)?.trackingNumber;
    return {
      id: o.id,
      orderNumber: o.orderNumber,
      date: o.createdAt.toISOString(),
      status: STATUS[o.status],
      total: Number(o.total),
      itemCount: o._count.items,
      trackingNumber: tracking ?? undefined,
      estimatedDelivery: o.estimatedDelivery?.toISOString(),
    };
  }

  async summary(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true } });
    if (!user) throw new NotFoundException('User not found');
    const [totalOrders, activeOrders, spent, savedDesigns, recent] = await Promise.all([
      this.prisma.order.count({ where: { userId } }),
      this.prisma.order.count({ where: { userId, status: { in: ACTIVE } } }),
      this.prisma.order.aggregate({ where: { userId, status: { notIn: NOT_SPENT } }, _sum: { total: true } }),
      this.prisma.designProject.count({ where: { userId } }),
      this.prisma.order.findMany({ where: { userId }, include: orderInclude, orderBy: { createdAt: 'desc' }, take: 3 }),
    ]);
    return {
      memberSince: user.createdAt.toISOString(),
      totalOrders,
      activeOrders,
      totalSpent: Number(spent._sum.total ?? 0),
      savedDesigns,
      recentOrders: recent.map((o) => this.toOrder(o)),
    };
  }

  async orders(userId: string) {
    const rows = await this.prisma.order.findMany({ where: { userId }, include: orderInclude, orderBy: { createdAt: 'desc' } });
    return rows.map((o) => this.toOrder(o));
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const clean = (v?: string) => (v === undefined ? undefined : v.trim() || null);
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        firstName: clean(dto.firstName),
        lastName: clean(dto.lastName),
        phone: clean(dto.phone),
        emailNotifications: dto.emailNotifications,
        marketingEmails: dto.marketingEmails,
      },
      select: {
        id: true, email: true, firstName: true, lastName: true, phone: true, role: true, createdAt: true,
        emailNotifications: true, marketingEmails: true,
      },
    });
    return user;
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { password: true, email: true, firstName: true } });
    if (!user) throw new NotFoundException('User not found');
    if (!(await bcrypt.compare(dto.currentPassword, user.password))) {
      throw new UnauthorizedException('Your current password is not correct');
    }
    await this.prisma.user.update({ where: { id: userId }, data: { password: await bcrypt.hash(dto.newPassword, 10) } });
    this.emails.passwordChanged(user);
    return { success: true };
  }

  /**
   * Deletes the customer's account after checking their password.
   * Customers with orders are kept for the shop's records but closed and stripped of personal details;
   * everyone else is removed completely.
   */
  async deleteAccount(userId: string, dto: DeleteAccountDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { password: true, role: true, email: true, firstName: true } });
    if (!user) throw new NotFoundException('User not found');
    if (!(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Your password is not correct');
    }
    if (user.role !== 'CUSTOMER') {
      throw new UnauthorizedException('Staff accounts cannot be deleted here');
    }
    const orders = await this.prisma.order.count({ where: { userId } });
    if (orders > 0) {
      await this.prisma.$transaction([
        this.prisma.cart.deleteMany({ where: { userId } }),
        this.prisma.user.update({
          where: { id: userId },
          data: {
            status: 'INACTIVE',
            email: `deleted-${userId}@deleted.printbaskets.invalid`,
            password: await bcrypt.hash(randomBytes(24).toString('hex'), 10),
            firstName: null,
            lastName: null,
            phone: null,
            marketingEmails: false,
            emailNotifications: false,
          },
        }),
      ]);
      this.emails.accountDeleted(user);
      return { deleted: true, keptOrders: orders };
    }
    await this.prisma.$transaction([
      this.prisma.quote.deleteMany({ where: { userId } }),
      this.prisma.user.delete({ where: { id: userId } }),
    ]);
    this.emails.accountDeleted(user);
    return { deleted: true, keptOrders: 0 };
  }
}

