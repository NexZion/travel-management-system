import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateReviewReportDto } from './dto/create-review-report.dto';
import { ListReviewReportsDto } from './dto/list-review-reports.dto';
import { ModerateReviewReportDto } from './dto/moderate-review-report.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('reviews/:reviewId')
  submitReport(
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
    @CurrentUser() user: { id?: string; sub?: string },
    @Body() dto: CreateReviewReportDto,
  ) {
    return this.reportsService.submitReport(
      reviewId,
      user.id ?? user.sub!,
      dto,
    );
  }

  @Get('me')
  getMyReports(
    @CurrentUser() user: { id?: string; sub?: string },
    @Query() query: ListReviewReportsDto,
  ) {
    return this.reportsService.findMyReports(
      user.id ?? user.sub!,
      query,
    );
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MODERATOR')
  getReports(@Query() query: ListReviewReportsDto) {
    return this.reportsService.findAllReports(query);
  }

  @Get('admin/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MODERATOR')
  getReport(@Param('id', ParseUUIDPipe) id: string) {
    return this.reportsService.findReportById(id);
  }

  @Patch('admin/:id/moderate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MODERATOR')
  moderateReport(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id?: string; sub?: string },
    @Body() dto: ModerateReviewReportDto,
  ) {
    return this.reportsService.moderateReport(
      id,
      user.id ?? user.sub!,
      dto,
    );
  }
}
