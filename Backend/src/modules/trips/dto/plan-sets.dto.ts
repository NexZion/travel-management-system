import {
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

export const TRANSPORT_MODES = [
  'train',
  'bus',
  'tuk_tuk',
  'private_car',
  'van',
  'taxi',
  'bike',
  'walk',
  'flight',
] as const;

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

const TIME_HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

// --- T6 Accommodation ---
export class CreateAccommodationDto {
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsUUID()
  destinationId?: string;

  @IsDateString()
  checkInDate!: string;

  @IsDateString()
  checkOutDate!: string;

  @IsInt()
  @Min(1, { message: 'Rooms must be at least 1' })
  @Max(50)
  rooms!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedCost?: number;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class UpdateAccommodationDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string | null;

  @IsOptional()
  @IsDateString()
  checkInDate?: string;

  @IsOptional()
  @IsDateString()
  checkOutDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  rooms?: number;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber()
  @Min(0)
  estimatedCost?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string | null;
}

// --- T7 Transport ---
export class CreateTransportDto {
  @IsUUID()
  dayId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  fromLabel!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  toLabel!: string;

  @IsOptional()
  @IsUUID()
  fromPlaceId?: string;

  @IsOptional()
  @IsUUID()
  toPlaceId?: string;

  @IsString()
  @IsIn([...TRANSPORT_MODES])
  mode!: string;

  @IsOptional()
  @IsDateString()
  departsAt?: string;

  @IsOptional()
  @IsDateString()
  arrivesAt?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  distanceKm?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  durationMin?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedCost?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class UpdateTransportDto {
  @IsOptional()
  @IsUUID()
  dayId?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  fromLabel?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  toLabel?: string;

  @IsOptional()
  @IsString()
  @IsIn([...TRANSPORT_MODES])
  mode?: string;

  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== '')
  @IsDateString()
  departsAt?: string | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== '')
  @IsDateString()
  arrivesAt?: string | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber()
  @Min(0)
  distanceKm?: number | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  @Max(1440)
  durationMin?: number | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber()
  @Min(0)
  estimatedCost?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string | null;
}

// --- T8 Meals ---
export class CreateMealDto {
  @IsUUID()
  dayId!: string;

  @IsString()
  @IsIn([...MEAL_TYPES])
  mealType!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsOptional()
  @IsUUID()
  destinationId?: string;

  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== '')
  @Matches(TIME_HHMM_REGEX, { message: 'Planned time must be HH:MM' })
  plannedTime?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedCost?: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  dietaryNotes?: string;
}

export class UpdateMealDto {
  @IsOptional()
  @IsUUID()
  dayId?: string;

  @IsOptional()
  @IsString()
  @IsIn([...MEAL_TYPES])
  mealType?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name?: string;

  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== '')
  @Matches(TIME_HHMM_REGEX, { message: 'Planned time must be HH:MM' })
  plannedTime?: string | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber()
  @Min(0)
  estimatedCost?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  dietaryNotes?: string | null;
}

// --- T9 Activities ---
export class CreateActivityDto {
  @IsUUID()
  dayId!: string;

  @IsString()
  @MinLength(2, { message: 'Activity title is required' })
  @MaxLength(160)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  category?: string;

  @IsOptional()
  @IsUUID()
  destinationId?: string;

  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== '')
  @Matches(TIME_HHMM_REGEX, { message: 'Start time must be HH:MM' })
  startTime?: string;

  @IsOptional()
  @IsInt()
  @Min(15, { message: 'Duration must be at least 15 minutes' })
  @Max(720, { message: 'Duration cannot exceed 12 hours (720 minutes)' })
  durationMin?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  participants?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedCost?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class UpdateActivityDto {
  @IsOptional()
  @IsUUID()
  dayId?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  category?: string | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== '')
  @Matches(TIME_HHMM_REGEX, { message: 'Start time must be HH:MM' })
  startTime?: string | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(15)
  @Max(720)
  durationMin?: number | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsInt()
  @Min(1)
  @Max(50)
  participants?: number | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @IsNumber()
  @Min(0)
  estimatedCost?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string | null;
}
