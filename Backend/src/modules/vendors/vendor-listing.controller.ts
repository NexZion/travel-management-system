import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateVendorListingDto } from './dto/create-vendor-listing.dto';
import { UpdateVendorListingDto } from './dto/update-vendor-listing.dto';
import { UpdateVendorListingStatusDto } from './dto/update-vendor-listing-status.dto';
import { VendorListingService } from './vendor-listing.service';

@Controller('vendor/listings')
@UseGuards(JwtAuthGuard)
export class VendorListingController {
  constructor(private readonly listingService: VendorListingService) {}

  @Get()
  findAll(@CurrentUser() user: { id?: string; sub?: string }) {
    return this.listingService.findAll(user.id ?? user.sub!);
  }

  @Get(':listingId')
  findOne(
    @CurrentUser() user: { id?: string; sub?: string },
    @Param('listingId') listingId: string,
  ) {
    return this.listingService.findOne(user.id ?? user.sub!, listingId);
  }

  @Post()
  create(
    @CurrentUser() user: { id?: string; sub?: string },
    @Body() dto: CreateVendorListingDto,
  ) {
    return this.listingService.create(user.id ?? user.sub!, dto);
  }

  @Patch(':listingId')
  update(
    @CurrentUser() user: { id?: string; sub?: string },
    @Param('listingId') listingId: string,
    @Body() dto: UpdateVendorListingDto,
  ) {
    return this.listingService.update(user.id ?? user.sub!, listingId, dto);
  }

  @Patch(':listingId/status')
  updateStatus(
    @CurrentUser() user: { id?: string; sub?: string },
    @Param('listingId') listingId: string,
    @Body() dto: UpdateVendorListingStatusDto,
  ) {
    return this.listingService.updateStatus(
      user.id ?? user.sub!,
      listingId,
      dto.status,
    );
  }
}
