import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

/** One basket line, exactly as the website keeps it. */
export class CartLineDto {
  @ApiProperty() @IsString() @MaxLength(1000) id: string;
  /** The product's slug. */
  @ApiProperty() @IsString() @MaxLength(200) productId: string;
  @ApiProperty() @IsString() @MaxLength(300) name: string;
  @ApiProperty() @IsString() @MaxLength(200) slug: string;
  @ApiProperty() @IsString() @MaxLength(300) sku: string;
  @ApiProperty() @IsInt() @Min(1) @Max(10000) quantity: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(1000000) price: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(500) image?: string;
  @ApiProperty() @IsObject() options: Record<string, string>;
  @ApiProperty({ required: false }) @IsOptional() @IsObject() config?: Record<string, unknown>;
}

export class SaveCartDto {
  @ApiProperty({ type: [CartLineDto] })
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CartLineDto)
  items: CartLineDto[];
}

export class AddressDto {
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(100) firstName: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(100) lastName: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(200) company?: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(200) line1: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(200) line2?: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(100) city: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(100) county?: string;
  @ApiProperty() @IsString() @MinLength(2) @MaxLength(12) postcode: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(60) country?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() isDefault?: boolean;
}

export const DELIVERY_OPTIONS = {
  standard: { name: 'Standard Delivery', price: 0, workingDays: 7 },
  express: { name: 'Express Delivery', price: 9.99, workingDays: 3 },
  'next-day': { name: 'Next Day Delivery', price: 19.99, workingDays: 1 },
} as const;
export type DeliveryOptionId = keyof typeof DELIVERY_OPTIONS;

export class PlaceOrderDto {
  @ApiProperty({ type: AddressDto })
  @ValidateNested()
  @Type(() => AddressDto)
  shipping: AddressDto;

  @ApiProperty({ enum: Object.keys(DELIVERY_OPTIONS) })
  @IsIn(Object.keys(DELIVERY_OPTIONS))
  deliveryOption: DeliveryOptionId;

  @ApiProperty({ type: [CartLineDto] })
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CartLineDto)
  items: CartLineDto[];

  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(1000) customerNotes?: string;

  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(50) discountCode?: string;
}

export class CheckDiscountDto {
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(50) code: string;
  @ApiProperty() @IsNumber() @Min(0) subtotal: number;
}

export class CreateQuoteDto {
  @ApiProperty({ type: [CartLineDto] })
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CartLineDto)
  items: CartLineDto[];

  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(1000) notes?: string;
}
