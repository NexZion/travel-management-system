import { Module } from '@nestjs/common';
import { VendorsController } from './vendors.controller';
import { VendorsService } from './vendors.service';
import { AuthModule } from '../auth/auth.module';
import { VendorProfileController } from './vendor-profile.controller';
import { VendorProfileService } from './vendor-profile.service';
import { VendorDocumentStorageService } from './vendor-document-storage.service';
import { VendorListingController } from './vendor-listing.controller';
import { VendorListingService } from './vendor-listing.service';

@Module({
  imports: [AuthModule],
  controllers: [
    VendorsController,
    VendorProfileController,
    VendorListingController,
  ],
  providers: [
    VendorsService,
    VendorProfileService,
    VendorDocumentStorageService,
    VendorListingService,
  ],
})
export class VendorsModule {}
