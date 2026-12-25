import { VendorListingStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateVendorListingStatusDto {
  @IsEnum(VendorListingStatus)
  status!: VendorListingStatus;
}
