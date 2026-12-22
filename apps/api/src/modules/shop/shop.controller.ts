import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Put, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AddressDto, CheckDiscountDto, CreateQuoteDto, PlaceOrderDto, SaveCartDto } from './dto/shop.dto';
import { ShopService } from './shop.service';

@ApiTags('shop')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class ShopController {
  constructor(private readonly shop: ShopService) {}

  @Get('cart')
  @ApiOperation({ summary: "The signed-in customer's saved basket" })
  getCart(@Request() req: any) {
    return this.shop.getCart(req.user.userId);
  }

  @Put('cart')
  @ApiOperation({ summary: 'Replace the saved basket with the current one' })
  saveCart(@Request() req: any, @Body() dto: SaveCartDto) {
    return this.shop.saveCart(req.user.userId, dto.items);
  }

  @Get('addresses')
  @ApiOperation({ summary: 'Saved addresses, default first' })
  listAddresses(@Request() req: any) {
    return this.shop.listAddresses(req.user.userId);
  }

  @Post('addresses')
  @ApiOperation({ summary: 'Save a new address' })
  addAddress(@Request() req: any, @Body() dto: AddressDto) {
    return this.shop.addAddress(req.user.userId, dto);
  }

  @Patch('addresses/:id/default')
  @ApiOperation({ summary: 'Make an address the default' })
  setDefault(@Request() req: any, @Param('id') id: string) {
    return this.shop.setDefaultAddress(req.user.userId, id);
  }

  @Delete('addresses/:id')
  @ApiOperation({ summary: 'Delete a saved address' })
  deleteAddress(@Request() req: any, @Param('id') id: string) {
    return this.shop.deleteAddress(req.user.userId, id);
  }

  @Post('quotes')
  @ApiOperation({ summary: 'Save a quote (valid 30 days)' })
  createQuote(@Request() req: any, @Body() dto: CreateQuoteDto) {
    return this.shop.createQuote(req.user.userId, dto);
  }

  @Get('quotes')
  @ApiOperation({ summary: 'Your saved quotes, newest first' })
  listQuotes(@Request() req: any) {
    return this.shop.listQuotes(req.user.userId);
  }

  @Post('orders')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Place an order from the basket' })
  placeOrder(@Request() req: any, @Body() dto: PlaceOrderDto) {
    return this.shop.placeOrder(req.user.userId, dto);
  }

  @Get('orders/:orderNumber')
  @ApiOperation({ summary: 'One of your orders' })
  getOrder(@Request() req: any, @Param('orderNumber') orderNumber: string) {
    return this.shop.getOrder(req.user.userId, orderNumber);
  }
}

/** Discount codes can be checked without signing in (in the basket). */
@ApiTags('shop')
@Controller('discounts')
export class DiscountsController {
  constructor(private readonly shop: ShopService) {}

  @Post('check')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check a discount code and work out the saving' })
  checkDiscount(@Body() dto: CheckDiscountDto) {
    return this.shop.checkDiscount(dto.code, dto.subtotal);
  }
}
