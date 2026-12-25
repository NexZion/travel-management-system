import { VendorDocumentStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export class ReviewVendorDocumentDto {
  @IsEnum(VendorDocumentStatus)
  status: VendorDocumentStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reviewNote?: string;
}
