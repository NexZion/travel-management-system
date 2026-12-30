import { VendorProfileStatus } from '@prisma/client';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class ReviewVendorProfileDto {
  @IsIn([
    VendorProfileStatus.APPROVED,
    VendorProfileStatus.NEEDS_INFO,
    VendorProfileStatus.REJECTED,
  ])
  status: 'APPROVED' | 'NEEDS_INFO' | 'REJECTED';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
