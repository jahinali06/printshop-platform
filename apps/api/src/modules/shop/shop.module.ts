import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { DiscountsController, ShopController } from './shop.controller';
import { ShopService } from './shop.service';

/** Basket, checkout orders and saved addresses. */
@Module({
  controllers: [ShopController, DiscountsController],
  providers: [ShopService, PrismaService],
})
export class ShopModule {}
