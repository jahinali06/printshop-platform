import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';
import { PrismaService } from '../prisma.service';

/** The "Unsubscribe from offers" link at the bottom of promotion emails. */
@ApiTags('email')
@Controller('email')
export class UnsubscribeController {
  constructor(private jwt: JwtService, private prisma: PrismaService, private config: ConfigService) {}

  @Get('unsubscribe')
  @ApiOperation({ summary: 'Stop promotion emails for the person the link was sent to' })
  async unsubscribe(@Query('token') token: string | undefined, @Res() res: Response) {
    const site = this.config.get<string>('FRONTEND_URL', 'http://localhost:3000');
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; purpose: string }>(token ?? '');
      if (payload.purpose !== 'unsubscribe') throw new Error('wrong token');
      await this.prisma.user.updateMany({ where: { id: payload.sub }, data: { marketingEmails: false } });
      return res.redirect(`${site}/unsubscribed`);
    } catch {
      return res.redirect(`${site}/unsubscribed?error=1`);
    }
  }
}
