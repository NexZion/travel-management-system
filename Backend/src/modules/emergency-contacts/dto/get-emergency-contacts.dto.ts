import { IsUUID } from 'class-validator';

export class GetEmergencyContactsDto {
  @IsUUID()
  district_id!: string;
}
