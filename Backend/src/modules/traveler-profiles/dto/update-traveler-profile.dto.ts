import {
  IsOptional,
  IsString,
  IsArray,
  MaxLength,
  MinLength,
  Matches,
  ValidateIf,
} from 'class-validator';

const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export class UpdateTravelerProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(120)
  fullName?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @IsString()
  avatar?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  bio?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  homeCity?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @IsString()
  @MaxLength(30)
  @Matches(PHONE_REGEX, {
    message: 'Please enter a valid phone number (7 to 20 digits)',
  })
  phone?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  travelStyles?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interests?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  languages?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryPreferences?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(150)
  emergencyContactName?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== '')
  @IsString()
  @MaxLength(30)
  @Matches(PHONE_REGEX, {
    message: 'Please enter a valid emergency contact phone number',
  })
  emergencyContactPhone?: string;
}
