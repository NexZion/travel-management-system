import {
  IsOptional,
  IsString,
  IsInt,
  Min,
  Max,
  MaxLength,
  MinLength,
  IsDateString,
  IsEnum,
  IsUUID,
  IsNumber,
  IsIn,
} from 'class-validator';
import { TripStatus, BudgetRange } from '@prisma/client';
import { TRIP_TYPES } from './create-trip.dto';

export class UpdateTripDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsString()
  @IsIn([...TRIP_TYPES, 'solo', 'couple', 'family', 'friends', 'group'])
  tripType?: string;

  @IsOptional()
  @IsEnum(TripStatus)
  status?: TripStatus;

  @IsOptional()
  @IsUUID()
  travelStyleId?: string;

  @IsOptional()
  @IsUUID()
  vibeId?: string;

  @IsOptional()
  @IsEnum(BudgetRange)
  budgetRange?: BudgetRange;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  travelerCount?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  groupSize?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  budgetTotal?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  coverImage?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string | null;
}
