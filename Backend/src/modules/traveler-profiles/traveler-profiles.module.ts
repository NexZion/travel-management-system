
import { Module } from '@nestjs/common';

import { TravelerProfilesController } from './traveler-profiles.controller';
import { TravelerProfilesService } from './traveler-profiles.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [TravelerProfilesController],
  providers: [TravelerProfilesService],
  exports: [TravelerProfilesService],
})
export class TravelerProfilesModule {}
