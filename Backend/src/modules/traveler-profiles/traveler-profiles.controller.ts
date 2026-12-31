
import {
  Controller,
  Get,
  Put,
  Patch,
  Delete,
  Body,
  UseGuards,
} from '@nestjs/common';

import { TravelerProfilesService } from './traveler-profiles.service';
import { UpdateTravelerProfileDto } from './dto/update-traveler-profile.dto';
import { EmergencyContactDto } from './dto/emergency-contact.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('traveler-profiles')
@UseGuards(JwtAuthGuard)
export class TravelerProfilesController {
  constructor(
    private readonly travelerProfilesService: TravelerProfilesService,
  ) {}

  @Get('me')
  getMyProfile(@CurrentUser() user: any) {
    return this.travelerProfilesService.getMyProfile(
      user.id ?? user.sub,
    );
  }

  @Put('me')
  updateMyProfile(
    @CurrentUser() user: any,
    @Body() dto: UpdateTravelerProfileDto,
  ) {
    return this.travelerProfilesService.updateMyProfile(
      user.id ?? user.sub,
      dto,
    );
  }

  @Get('me/emergency-contact')
  getEmergencyContact(@CurrentUser() user: any) {
    return this.travelerProfilesService.getEmergencyContact(
      user.id ?? user.sub,
    );
  }

  @Put('me/emergency-contact')
  upsertEmergencyContact(
    @CurrentUser() user: any,
    @Body() dto: EmergencyContactDto,
  ) {
    return this.travelerProfilesService.upsertEmergencyContact(
      user.id ?? user.sub,
      dto,
    );
  }

  @Delete('me/emergency-contact')
  clearEmergencyContact(@CurrentUser() user: any) {
    return this.travelerProfilesService.clearEmergencyContact(
      user.id ?? user.sub,
    );
  }

  @Patch('me/onboarding')
  completeOnboarding(@CurrentUser() user: any) {
    return this.travelerProfilesService.completeOnboarding(
      user.id ?? user.sub,
    );
  }
}

