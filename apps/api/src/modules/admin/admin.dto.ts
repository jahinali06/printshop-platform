import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsString, IsUrl, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';

export const ORDER_STATUSES = [
  'PENDING_PAYMENT', 'PAID', 'PROCESSING', 'ARTWORK_REQUIRED', 'ARTWORK_APPROVED',
  'IN_PRODUCTION', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'REFUNDED', 'FAILED',
] as const;

export class UpdateOrderDto {
  @ApiProperty({ enum: ORDER_STATUSES }) @IsIn(ORDER_STATUSES) status: (typeof ORDER_STATUSES)[number];
  /** Extra words added to the customer's email. */
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(1000) message?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(60) carrier?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(80) trackingNumber?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsUrl({ require_protocol: true }) @MaxLength(500) trackingUrl?: string;
  /** Email the customer about the change (default yes). */
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() notify?: boolean;
}

export class CreatePromotionDto {
  @ApiProperty() @IsString() @MinLength(2) @MaxLength(100) name: string;
  @ApiProperty() @IsString() @Matches(/^[A-Za-z0-9_-]{3,30}$/, { message: 'The code can use letters, numbers, - and _ (3 to 30 characters)' }) code: string;
  @ApiProperty({ enum: ['PERCENTAGE', 'FIXED_AMOUNT', 'FREE_SHIPPING'] }) @IsIn(['PERCENTAGE', 'FIXED_AMOUNT', 'FREE_SHIPPING']) type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING';
  @ApiProperty() @Type(() => Number) @IsNumber() @Min(0) @Max(10000) value: number;
  @ApiProperty({ required: false }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) minOrder?: number;
  @ApiProperty({ required: false }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) usageLimit?: number;
  @ApiProperty() @IsDateString() validUntil: string;
  /** Email the offer to every customer who asked for special offers. */
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() sendEmail?: boolean;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(150) subject?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(3000) message?: string;
}

export class SetPromotionActiveDto {
  @ApiProperty() @IsBoolean() active: boolean;
}
