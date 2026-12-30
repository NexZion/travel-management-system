import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Put,
  Query,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VendorProfileStatus } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ListVendorProfilesDto } from './dto/list-vendor-profiles.dto';
import { ReviewVendorDocumentDto } from './dto/review-vendor-document.dto';
import { ReviewVendorProfileDto } from './dto/review-vendor-profile.dto';
import { UpdateVendorProfileDto } from './dto/update-vendor-profile.dto';
import { UploadVendorDocumentDto } from './dto/upload-vendor-document.dto';
import { VendorProfileService } from './vendor-profile.service';

const MAX_VENDOR_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;

@Controller()
@UseGuards(JwtAuthGuard)
export class VendorProfileController {
  constructor(private readonly vendorProfileService: VendorProfileService) {}

  @Get('vendor/profile')
  getProfile(@CurrentUser() user: { id?: string; sub?: string }) {
    return this.vendorProfileService.getProfile(user.id ?? user.sub!);
  }

  @Get('vendor/profile/options')
  getProfileOptions() {
    return this.vendorProfileService.getProfileOptions();
  }

  @Put('vendor/profile')
  updateProfile(
    @CurrentUser() user: { id?: string; sub?: string },
    @Body() dto: UpdateVendorProfileDto,
  ) {
    return this.vendorProfileService.updateProfile(user.id ?? user.sub!, dto);
  }

  @Post('vendor/profile/submit')
  submitForVerification(@CurrentUser() user: { id?: string; sub?: string }) {
    return this.vendorProfileService.submitForVerification(
      user.id ?? user.sub!,
    );
  }

  @Get('vendor/profile/verification-history')
  getVerificationHistory(@CurrentUser() user: { id?: string; sub?: string }) {
    return this.vendorProfileService.getVerificationHistory(
      user.id ?? user.sub!,
    );
  }

  @Get('vendor/profile/documents')
  getDocuments(@CurrentUser() user: { id?: string; sub?: string }) {
    return this.vendorProfileService.getDocuments(user.id ?? user.sub!);
  }

  @Post('vendor/profile/documents')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_VENDOR_DOCUMENT_SIZE_BYTES },
    }),
  )
  uploadDocument(
    @CurrentUser() user: { id?: string; sub?: string },
    @Body() dto: UploadVendorDocumentDto,
    @UploadedFile()
    file?: { buffer: Buffer; originalname: string },
  ) {
    if (!file) {
      throw new BadRequestException('A verification document file is required');
    }
    return this.vendorProfileService.uploadDocument(
      user.id ?? user.sub!,
      dto.type,
      file,
    );
  }

  @Delete('vendor/profile/documents/:documentId')
  deleteDocument(
    @CurrentUser() user: { id?: string; sub?: string },
    @Param('documentId') documentId: string,
  ) {
    return this.vendorProfileService.deleteDocument(
      user.id ?? user.sub!,
      documentId,
    );
  }

  @Get('vendor/profile/documents/:documentId/file')
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async downloadOwnerDocument(
    @CurrentUser() user: { id?: string; sub?: string },
    @Param('documentId') documentId: string,
  ) {
    return this.asDownload(
      await this.vendorProfileService.getOwnerDocument(
        user.id ?? user.sub!,
        documentId,
      ),
    );
  }

  @Get('admin/vendor-profiles')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  listProfilesForReview(@Query() query: ListVendorProfilesDto) {
    return this.vendorProfileService.listProfilesForReview(
      query.status ?? VendorProfileStatus.PENDING,
    );
  }

  @Patch('admin/vendor-profiles/:profileId/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  reviewProfile(
    @Param('profileId') profileId: string,
    @CurrentUser() user: { id?: string; sub?: string },
    @Body() dto: ReviewVendorProfileDto,
  ) {
    return this.vendorProfileService.reviewProfile(
      profileId,
      user.id ?? user.sub!,
      dto,
    );
  }

  @Patch('admin/vendor-documents/:documentId/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  reviewDocument(
    @Param('documentId') documentId: string,
    @CurrentUser() user: { id?: string; sub?: string },
    @Body() dto: ReviewVendorDocumentDto,
  ) {
    return this.vendorProfileService.reviewDocument(
      documentId,
      user.id ?? user.sub!,
      dto,
    );
  }

  @Get('admin/vendor-documents/:documentId/file')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async downloadAdminDocument(@Param('documentId') documentId: string) {
    return this.asDownload(
      await this.vendorProfileService.getAdminDocument(documentId),
    );
  }

  private asDownload(file: {
    content: Buffer;
    mimeType: string;
    originalName: string;
  }) {
    const safeName =
      file.originalName.replace(/[^\x20-\x7e]|["\\]/g, '_') || 'document';

    return new StreamableFile(file.content, {
      type: file.mimeType,
      disposition: `attachment; filename="${safeName}"`,
    });
  }
}
