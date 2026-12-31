import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsUUID,
  Min,
  Max,
  MaxLength,
  MinLength,
  IsDateString,
  IsNumber,
  IsIn,
} from 'class-validator';
import { BudgetRange } from '@prisma/client';

export const TRIP_TYPES = ['SOLO', 'COUPLE', 'FAMILY', 'FRIENDS', 'GROUP'] as const;
export type TripTypeValue = (typeof TRIP_TYPES)[number];

export class CreateTripDto {
  @IsString()
  @MinLength(2, { message: 'Trip title must be at least 2 characters' })
  @MaxLength(160, { message: 'Trip title cannot exceed 160 characters' })
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsString()
  @IsIn([...TRIP_TYPES, 'solo', 'couple', 'family', 'friends', 'group'])
  tripType?: string;

  @IsDateString({}, { message: 'Please provide a valid start date' })
  startDate!: string;

  @IsDateString({}, { message: 'Please provide a valid end date' })
  endDate!: string;

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Group size must be at least 1' })
  @Max(50, { message: 'Group size cannot exceed 50' })
  travelerCount?: number;

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Group size must be at least 1' })
  @Max(50, { message: 'Group size cannot exceed 50' })
  groupSize?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Budget must be a valid number' })
  @Min(0, { message: 'Budget cannot be negative' })
  budgetTotal?: number;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  coverImage?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @IsUUID()
  travelStyleId?: string;

  @IsOptional()
  @IsUUID()
  vibeId?: string;

  @IsOptional()
  @IsEnum(BudgetRange)
  budgetRange?: BudgetRange;
}
