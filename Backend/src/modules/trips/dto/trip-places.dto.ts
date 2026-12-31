import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class AddTripPlaceDto {
  @IsUUID('4', { message: 'Valid destinationId is required' })
  destinationId!: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @IsUUID('4', { message: 'Valid dayId is required' })
  dayId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @IsOptional()
  @IsString()
  @IsIn(['MANUAL', 'AI', 'manual', 'ai'])
  source?: string;
}

export class UpdateTripPlaceDto {
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @IsUUID('4', { message: 'Valid dayId is required' })
  dayId?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
