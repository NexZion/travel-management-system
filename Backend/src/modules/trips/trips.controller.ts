import {
  Controller,
  Post,
  Body,
  UseGuards,
  Delete,
  Get,
  Query,
  Param,
  Put,
  Patch,
} from '@nestjs/common';
import { TripsService } from './trips.service';
import { TripPlacesService } from './trip-places.service';
import { TripPlanSetsService } from './trip-plan-sets.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from 'src/common/decorators/public.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { FilterTripsDto } from './dto/filter-trips.dto';
import { AddTripDestinationDto } from './dto/add-destinations.dto';
import { UpdateTripDto } from './dto/update-trip.dto';
import { UpdateTripDestinationDto } from './dto/update-trip-destination.dto';
import { UpdateTripDayDto } from './dto/update-trip-day.dto';
import { AddTripPlaceDto, UpdateTripPlaceDto } from './dto/trip-places.dto';
import {
  CreateAccommodationDto,
  CreateActivityDto,
  CreateMealDto,
  CreateTransportDto,
  UpdateAccommodationDto,
  UpdateActivityDto,
  UpdateMealDto,
  UpdateTransportDto,
} from './dto/plan-sets.dto';

@Controller('trips')
@UseGuards(JwtAuthGuard)
export class TripsController {
  constructor(
    private readonly tripsService: TripsService,
    private readonly tripPlacesService: TripPlacesService,
    private readonly tripPlanSetsService: TripPlanSetsService,
  ) {}

  @Public()
  @Get('public')
  getPublicTrips() {
    return this.tripsService.getPublicTrips();
  }

  @Public()
  @Get('public/:slug')
  getPublicTripBySlug(@Param('slug') slug: string) {
    return this.tripsService.getPublicTripBySlug(slug);
  }

  @Public()
  @Get('share/:token')
  getSharedTrip(@Param('token') token: string) {
    return this.tripsService.getSharedTrip(token);
  }

  @Post()
  createTrip(@Body() dto: CreateTripDto, @CurrentUser() user: any) {
    return this.tripsService.create(dto, user);
  }

  @Get()
  getUserTrips(@CurrentUser() user: any, @Query() filters: FilterTripsDto) {
    return this.tripsService.findAll(user.id ?? user.sub, filters);
  }

  @Get(':id')
  getTripById(@Param('id') id: string, @CurrentUser() user: any) {
    return this.tripsService.findOne(id, user.id ?? user.sub);
  }

  @Put(':id')
  updateTrip(
    @Param('id') tripId: string,
    @Body() dto: UpdateTripDto,
    @CurrentUser() user: any,
  ) {
    return this.tripsService.updateTrip(tripId, dto, user.id ?? user.sub);
  }

  @Delete(':id')
  deleteTrip(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripsService.deleteTrip(tripId, user.id ?? user.sub);
  }

  @Post(':id/duplicate')
  duplicate(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripsService.duplicateTrip(tripId, user.id ?? user.sub);
  }

  @Post(':id/cancel')
  cancel(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripsService.cancelTrip(tripId, user.id ?? user.sub);
  }

  @Get(':id/days')
  getTripDays(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripsService.getDays(tripId, user.id ?? user.sub);
  }

  @Put(':id/days/:dayId')
  updateTripDay(
    @Param('id') tripId: string,
    @Param('dayId') dayId: string,
    @Body() dto: UpdateTripDayDto,
    @CurrentUser() user: any,
  ) {
    return this.tripsService.updateDay(
      tripId,
      dayId,
      dto,
      user.id ?? user.sub,
    );
  }

  @Get(':id/places')
  getTripPlaces(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripPlacesService.getTripPlaces(tripId, user.id ?? user.sub);
  }

  @Post(':id/places')
  addTripPlace(
    @Param('id') tripId: string,
    @Body() dto: AddTripPlaceDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlacesService.addTripPlace(
      tripId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Patch(':id/places/:tripPlaceId')
  updateTripPlace(
    @Param('id') tripId: string,
    @Param('tripPlaceId') tripPlaceId: string,
    @Body() dto: UpdateTripPlaceDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlacesService.updateTripPlace(
      tripId,
      tripPlaceId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Delete(':id/places/:tripPlaceId')
  removeTripPlace(
    @Param('id') tripId: string,
    @Param('tripPlaceId') tripPlaceId: string,
    @CurrentUser() user: any,
  ) {
    return this.tripPlacesService.removeTripPlace(
      tripId,
      tripPlaceId,
      user.id ?? user.sub,
    );
  }

  // --- T6 Accommodations ---
  @Get(':id/accommodations')
  getAccommodations(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripPlanSetsService.getAccommodations(
      tripId,
      user.id ?? user.sub,
    );
  }

  @Post(':id/accommodations')
  createAccommodation(
    @Param('id') tripId: string,
    @Body() dto: CreateAccommodationDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.createAccommodation(
      tripId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Put(':id/accommodations/:itemId')
  updateAccommodation(
    @Param('id') tripId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateAccommodationDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.updateAccommodation(
      tripId,
      itemId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Delete(':id/accommodations/:itemId')
  deleteAccommodation(
    @Param('id') tripId: string,
    @Param('itemId') itemId: string,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.deleteAccommodation(
      tripId,
      itemId,
      user.id ?? user.sub,
    );
  }

  // --- T7 Transports ---
  @Get(':id/transports')
  getTransports(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripPlanSetsService.getTransports(tripId, user.id ?? user.sub);
  }

  @Post(':id/transports')
  createTransport(
    @Param('id') tripId: string,
    @Body() dto: CreateTransportDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.createTransport(
      tripId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Put(':id/transports/:itemId')
  updateTransport(
    @Param('id') tripId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateTransportDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.updateTransport(
      tripId,
      itemId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Delete(':id/transports/:itemId')
  deleteTransport(
    @Param('id') tripId: string,
    @Param('itemId') itemId: string,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.deleteTransport(
      tripId,
      itemId,
      user.id ?? user.sub,
    );
  }

  // --- T8 Meals ---
  @Get(':id/meals')
  getMeals(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripPlanSetsService.getMeals(tripId, user.id ?? user.sub);
  }

  @Post(':id/meals')
  createMeal(
    @Param('id') tripId: string,
    @Body() dto: CreateMealDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.createMeal(
      tripId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Put(':id/meals/:itemId')
  updateMeal(
    @Param('id') tripId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateMealDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.updateMeal(
      tripId,
      itemId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Delete(':id/meals/:itemId')
  deleteMeal(
    @Param('id') tripId: string,
    @Param('itemId') itemId: string,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.deleteMeal(
      tripId,
      itemId,
      user.id ?? user.sub,
    );
  }

  // --- T9 Activities ---
  @Get(':id/activities')
  getActivities(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripPlanSetsService.getActivities(tripId, user.id ?? user.sub);
  }

  @Post(':id/activities')
  createActivity(
    @Param('id') tripId: string,
    @Body() dto: CreateActivityDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.createActivity(
      tripId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Put(':id/activities/:itemId')
  updateActivity(
    @Param('id') tripId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateActivityDto,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.updateActivity(
      tripId,
      itemId,
      user.id ?? user.sub,
      dto,
    );
  }

  @Delete(':id/activities/:itemId')
  deleteActivity(
    @Param('id') tripId: string,
    @Param('itemId') itemId: string,
    @CurrentUser() user: any,
  ) {
    return this.tripPlanSetsService.deleteActivity(
      tripId,
      itemId,
      user.id ?? user.sub,
    );
  }

  @Post(':id/share')
  shareTrip(@Param('id') tripId: string, @CurrentUser() user: any) {
    return this.tripsService.generateShareLink(tripId, user.id ?? user.sub);
  }

  @Post(':id/destinations')
  addDestination(
    @Param('id') tripId: string,
    @Body() dto: AddTripDestinationDto,
    @CurrentUser() user: any,
  ) {
    return this.tripsService.addDestination(tripId, user.id ?? user.sub, dto);
  }

  @Post(':id/destinations/reorder')
  reorder(
    @Param('id') tripId: string,
    @Body() body: { orderedIds: string[] },
    @CurrentUser() user: any,
  ) {
    return this.tripsService.reorder(
      tripId,
      body.orderedIds,
      user.id ?? user.sub,
    );
  }

  @Put(':tripId/destinations/:stopId')
  updateTripDestination(
    @Param('tripId') tripId: string,
    @Param('stopId') stopId: string,
    @Body() dto: UpdateTripDestinationDto,
    @CurrentUser() user: any,
  ) {
    return this.tripsService.updateTripDestination(
      tripId,
      stopId,
      dto,
      user.id ?? user.sub,
    );
  }

  @Delete(':tripId/destinations/:stopId')
  removeTripDestination(
    @Param('tripId') tripId: string,
    @Param('stopId') stopId: string,
    @CurrentUser() user: any,
  ) {
    return this.tripsService.removeTripDestination(
      tripId,
      stopId,
      user.id ?? user.sub,
    );
  }
}
