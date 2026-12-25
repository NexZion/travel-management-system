import { VendorProfileStatus } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';

export class ListVendorProfilesDto {
  @IsOptional()
  @IsEnum(VendorProfileStatus)
  status = VendorProfileStatus.PENDING;
}
