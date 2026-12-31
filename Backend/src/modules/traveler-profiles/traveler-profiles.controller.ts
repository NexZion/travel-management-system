import {
  Controller,
  Get,
  Put,
  Post,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';

import { TravelerProfilesService } from './traveler-profiles.service';
import { UpdateTravelerProfileDto } from './dto/update-traveler-profile.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class TravelerProfilesController {
  constructor(
    private readonly travelerProfilesService: TravelerProfilesService,
  ) {}

  @Get(['traveler/profile', 'traveler-profiles/me'])
  getMyProfile(@CurrentUser() user: any) {
    return this.travelerProfilesService.getMyProfile(user.id ?? user.sub);
  }

  @Put(['traveler/profile', 'traveler-profiles/me'])
  updateMyProfile(
    @CurrentUser() user: any,
    @Body() dto: UpdateTravelerProfileDto,
  ) {
    return this.travelerProfilesService.updateMyProfile(
      user.id ?? user.sub,
      dto,
    );
  }

  @Post('traveler/onboarding/complete')
  completeOnboardingPost(
    @CurrentUser() user: any,
    @Body() dto?: UpdateTravelerProfileDto,
  ) {
    return this.travelerProfilesService.completeOnboarding(
      user.id ?? user.sub,
      dto,
    );
  }

  @Patch('traveler-profiles/me/onboarding')
  completeOnboardingPatch(
    @CurrentUser() user: any,
    @Body() dto?: UpdateTravelerProfileDto,
  ) {
    return this.travelerProfilesService.completeOnboarding(
      user.id ?? user.sub,
      dto,
    );
  }
}
