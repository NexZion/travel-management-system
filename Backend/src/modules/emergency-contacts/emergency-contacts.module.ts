import { Module } from '@nestjs/common';
import { DistrictsController } from './districts.controller';
import { EmergencyContactsController } from './emergency-contacts.controller';
import { EmergencyContactsService } from './emergency-contacts.service';

@Module({
  controllers: [DistrictsController, EmergencyContactsController],
  providers: [EmergencyContactsService],
})
export class EmergencyContactsModule {}
