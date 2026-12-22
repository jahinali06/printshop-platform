import { Body, Controller, Headers, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtService } from '@nestjs/jwt';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { EmailsService } from '../../common/mail/emails.service';
import { PrismaService } from '../../common/prisma.service';

const TYPES = ['GENERAL', 'SUPPORT', 'BUSINESS_ACCOUNT', 'TRADE_PRICING', 'RESELLER', 'API_ACCESS', 'CAREERS', 'DESIGN'] as const;

export class ContactMessageDto {
  @ApiProperty({ enum: TYPES, required: false }) @IsOptional() @IsIn(TYPES) type?: (typeof TYPES)[number];
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(120) name: string;
  @ApiProperty() @IsEmail() @MaxLength(200) email: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(200) company?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(200) subject?: string;
  @ApiProperty() @IsString() @MinLength(5) @MaxLength(5000) message: string;
}

/** Contact page and Business enquiry forms: saved to contact_messages for the team to answer. */
@ApiTags('contact')
@Controller('contact')
export class ContactController {
  constructor(private prisma: PrismaService, private jwt: JwtService, private emails: EmailsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send a message or enquiry (no sign-in needed)' })
  async send(@Body() dto: ContactMessageDto, @Headers('authorization') auth?: string) {
    // Link the message to the account when the sender is signed in.
    let userId: string | null = null;
    if (auth?.startsWith('Bearer ')) {
      try {
        userId = (await this.jwt.verifyAsync<{ sub: string }>(auth.slice(7))).sub;
      } catch {
        userId = null;
      }
    }
    const opt = (v?: string) => v?.trim() || null;
    const row = await this.prisma.contactMessage.create({
      data: {
        type: dto.type ?? 'GENERAL',
        name: dto.name.trim(),
        email: dto.email.trim().toLowerCase(),
        phone: opt(dto.phone),
        company: opt(dto.company),
        subject: opt(dto.subject),
        message: dto.message.trim(),
        userId,
      },
    });
    this.emails.messageReceived(row);
    this.emails.adminNewMessage(row);
    return { id: row.id, received: true };
  }
}
