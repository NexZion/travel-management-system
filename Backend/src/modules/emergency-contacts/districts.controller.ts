import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from 'src/common/decorators/public.decorator';
import { EmergencyContactsService } from './emergency-contacts.service';

@ApiTags('districts')
@Public()
@Controller('districts')
export class DistrictsController {
  constructor(
    private readonly emergencyContactsService: EmergencyContactsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List districts available for public selection' })
  @ApiOkResponse({ description: 'Districts ordered by province and name' })
  list() {
    return this.emergencyContactsService.listDistricts();
  }
}
