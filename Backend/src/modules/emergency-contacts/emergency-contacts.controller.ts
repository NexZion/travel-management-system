import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from 'src/common/decorators/public.decorator';
import { GetEmergencyContactsDto } from './dto/get-emergency-contacts.dto';
import { EmergencyContactsService } from './emergency-contacts.service';

@ApiTags('emergency-contacts')
@Public()
@Controller('emergency-contacts')
export class EmergencyContactsController {
  constructor(
    private readonly emergencyContactsService: EmergencyContactsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List district-specific and national emergency contacts',
  })
  @ApiQuery({
    name: 'district_id',
    required: true,
    type: String,
    format: 'uuid',
  })
  @ApiOkResponse({
    description:
      'Contacts for the requested district, plus national contacts with a null district_id',
  })
  @ApiBadRequestResponse({ description: 'district_id must be a UUID' })
  @ApiNotFoundResponse({ description: 'District not found' })
  list(@Query() query: GetEmergencyContactsDto) {
    return this.emergencyContactsService.listForDistrict(
      query.district_id,
    );
  }
}
