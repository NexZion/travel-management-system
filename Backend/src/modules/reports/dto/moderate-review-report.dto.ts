import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ReviewReportStatus } from './list-review-reports.dto';

export enum ReviewModerationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  HIDDEN = 'HIDDEN',
}

export class ModerateReviewReportDto {
  @IsEnum(ReviewReportStatus)
  status!: ReviewReportStatus;

  @IsEnum(ReviewModerationStatus)
  reviewStatus!: ReviewModerationStatus;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(500)
  reason?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(500)
  resolutionNote?: string;
}
