import { Module } from '@nestjs/common';
import { TripsController } from './trips.controller';
import { TripsService } from './trips.service';
import { TripPlacesService } from './trip-places.service';
import { TripPlanSetsService } from './trip-plan-sets.service';
import { PrismaModule } from 'src/database/prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [PrismaModule, AuthModule, RedisModule],
  controllers: [TripsController],
  providers: [TripsService, TripPlacesService, TripPlanSetsService],
  exports: [TripsService, TripPlacesService, TripPlanSetsService],
})
export class TripsModule {}
