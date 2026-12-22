import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import { CreatePromotionDto, SetPromotionActiveDto, UpdateOrderDto } from './admin.dto';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private admin: AdminService) {}

  @Get('orders')
  @ApiOperation({ summary: 'Recent orders (staff only)' })
  listOrders(@Query('status') status?: string, @Query('q') q?: string) {
    return this.admin.listOrders(status || undefined, q);
  }

  @Patch('orders/:orderNumber')
  @ApiOperation({ summary: 'Change an order status / add tracking, and email the customer' })
  updateOrder(@Param('orderNumber') orderNumber: string, @Body() dto: UpdateOrderDto) {
    return this.admin.updateOrder(orderNumber, dto);
  }

  @Get('promotions')
  @ApiOperation({ summary: 'Discount codes and how many customers get offers' })
  listPromotions() {
    return this.admin.listPromotions();
  }

  @Post('promotions')
  @ApiOperation({ summary: 'Create a discount code, optionally emailing it to subscribers' })
  createPromotion(@Body() dto: CreatePromotionDto) {
    return this.admin.createPromotion(dto);
  }

  @Patch('promotions/:id')
  @ApiOperation({ summary: 'Switch a discount code on or off' })
  setActive(@Param('id') id: string, @Body() dto: SetPromotionActiveDto) {
    return this.admin.setPromotionActive(id, dto.active);
  }
}
