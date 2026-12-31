import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class EmergencyContactDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  emergencyContactName!: string;

  @IsString()
  @Matches(/^\+?\d{7,15}$/)
  @MaxLength(20)
  emergencyContactPhone!: string;
}
