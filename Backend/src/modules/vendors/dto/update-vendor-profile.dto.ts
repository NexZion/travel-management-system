import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  IsUrl,
  Matches,
  Min,
  MaxLength,
} from 'class-validator';
import { VendorBusinessType } from '@prisma/client';

export enum VendorProfileCategory {
  ACCOMMODATION = 'accommodation',
  RESTAURANT = 'restaurant',
  TRANSPORT = 'transport',
  ACTIVITY = 'activity',
  GUIDE = 'guide',
}

export class UpdateVendorProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  businessName?: string;

  @IsOptional()
  @IsEnum(VendorBusinessType)
  businessType?: VendorBusinessType;

  @IsOptional()
  @IsArray()
  @IsEnum(VendorProfileCategory, { each: true })
  categories?: VendorProfileCategory[];

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @Matches(/^(?:\+?[1-9]\d{6,14}|0\d{9})$/, {
    message: 'contactPhone must be a valid phone number',
  })
  contactPhone?: string;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @IsOptional()
  @IsString()
  whatsapp?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  website?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  districtId?: string;

  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
}
