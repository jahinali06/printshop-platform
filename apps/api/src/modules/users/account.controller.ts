import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AccountService } from './account.service';
import { ChangePasswordDto, DeleteAccountDto, UpdateProfileDto } from './dto/account.dto';

/** The signed-in customer's own account: dashboard summary, orders, profile and password. */
@ApiTags('account')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users/me')
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Dashboard numbers and the 3 most recent orders' })
  summary(@Request() req: any) {
    return this.account.summary(req.user.userId);
  }

  @Get('orders')
  @ApiOperation({ summary: "The signed-in customer's orders, newest first" })
  orders(@Request() req: any) {
    return this.account.orders(req.user.userId);
  }

  @Patch()
  @ApiOperation({ summary: 'Update name and phone number' })
  updateProfile(@Request() req: any, @Body() dto: UpdateProfileDto) {
    return this.account.updateProfile(req.user.userId, dto);
  }

  @Delete()
  @ApiOperation({ summary: 'Delete your account (needs your password)' })
  deleteAccount(@Request() req: any, @Body() dto: DeleteAccountDto) {
    return this.account.deleteAccount(req.user.userId, dto);
  }

  @Post('password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change password (needs the current password)' })
  @ApiResponse({ status: 401, description: 'Current password is wrong' })
  changePassword(@Request() req: any, @Body() dto: ChangePasswordDto) {
    return this.account.changePassword(req.user.userId, dto);
  }
}
