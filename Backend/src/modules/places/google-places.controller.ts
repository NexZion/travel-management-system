import { Controller, Get, Query, Param, Post } from '@nestjs/common';
import { GetDestinationsDto } from '../destinations/dto/get-destinations.dto';
import { GooglePlacesService } from './google-places.service';

@Controller('places')
export class GooglePlacesController {
  constructor(private readonly placesService: GooglePlacesService) {}

  @Get()
  list(@Query() filters: GetDestinationsDto) {
    return this.placesService.listPlaces(filters);
  }

  @Get('search')
  search(@Query() filters: GetDestinationsDto) {
    return this.placesService.searchPlaces(filters);
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.placesService.getPlaceById(id);
  }

  @Post('import')
  async importPlaces() {
    return this.placesService.importPlaces();
  }
}