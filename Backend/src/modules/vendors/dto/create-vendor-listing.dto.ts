import { VendorListingCategory } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateVendorListingDto {
  @IsEnum(VendorListingCategory)
  category!: VendorListingCategory;

  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsObject()
  attributes!: Record<string, unknown>;
}
