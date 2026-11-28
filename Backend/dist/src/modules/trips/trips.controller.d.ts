import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { FilterTripsDto } from './dto/filter-trips.dto';
import { AddTripDestinationDto } from './dto/add-destinations.dto';
import { UpdateTripDto } from './dto/update-trip.dto';
import { UpdateTripDestinationDto } from './dto/update-trip-destination.dto';
export declare class TripsController {
    private readonly tripsService;
    constructor(tripsService: TripsService);
    createTrip(dto: CreateTripDto, req: any, user: any): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.TripStatus;
        userId: string;
        createdAt: Date;
        description: string | null;
        updatedAt: Date;
        isPublic: boolean;
        title: string;
        travelStyleId: string;
        vibeId: string;
        budgetRange: import("@prisma/client").$Enums.BudgetRange;
        travelerCount: number;
        startDate: Date | null;
        endDate: Date | null;
        notes: string | null;
        totalDays: number | null;
        shareToken: string | null;
        slug: string;
        tripType: string;
        budgetTotal: import("@prisma/client-runtime-utils").Decimal | null;
        currency: string;
        coverImage: string | null;
        deletedAt: Date | null;
        clonedFromTripId: string | null;
    }>;
    getUserTrips(user: any, filters: FilterTripsDto): Promise<any>;
    getTripById(id: string, user: any): Promise<import("./responses/trip.response").TripResponse>;
    addDestination(tripId: string, dto: AddTripDestinationDto, user: any): Promise<{
        id: string;
        createdAt: Date;
        arrivalDate: Date | null;
        departureDate: Date | null;
        notes: string | null;
        visitOrder: number;
        tripId: string;
        destinationId: string;
        nights: number | null;
    }>;
    reorder(tripId: string, body: {
        orderedIds: string[];
    }, user: any): Promise<void>;
    duplicate(tripId: string, user: any): Promise<{
        message: string;
        newTripId: string;
    }>;
    shareTrip(tripId: string, user: any): Promise<{
        shareToken: string;
        shareUrl: string;
    }>;
    getSharedTrip(token: string): Promise<{
        tripDestinations: ({
            destination: {
                id: string;
                name: string;
                createdAt: Date;
                description: string | null;
                updatedAt: Date;
                slug: string;
                coverImage: string | null;
                districtId: string;
                latitude: number;
                longitude: number;
                isActive: boolean;
                placeId: string | null;
                address: string | null;
                rating: number | null;
                reviewCount: number | null;
                source: string;
                translations: import("@prisma/client/runtime/client").JsonValue | null;
                averageVisitDurationMinutes: number;
                entryFee: import("@prisma/client-runtime-utils").Decimal | null;
                openingHours: import("@prisma/client/runtime/client").JsonValue | null;
                bestSeason: import("@prisma/client/runtime/client").JsonValue | null;
                popularityScore: number;
            };
        } & {
            id: string;
            createdAt: Date;
            arrivalDate: Date | null;
            departureDate: Date | null;
            notes: string | null;
            visitOrder: number;
            tripId: string;
            destinationId: string;
            nights: number | null;
        })[];
    } & {
        id: string;
        status: import("@prisma/client").$Enums.TripStatus;
        userId: string;
        createdAt: Date;
        description: string | null;
        updatedAt: Date;
        isPublic: boolean;
        title: string;
        travelStyleId: string;
        vibeId: string;
        budgetRange: import("@prisma/client").$Enums.BudgetRange;
        travelerCount: number;
        startDate: Date | null;
        endDate: Date | null;
        notes: string | null;
        totalDays: number | null;
        shareToken: string | null;
        slug: string;
        tripType: string;
        budgetTotal: import("@prisma/client-runtime-utils").Decimal | null;
        currency: string;
        coverImage: string | null;
        deletedAt: Date | null;
        clonedFromTripId: string | null;
    }>;
    updateTrip(tripId: string, dto: UpdateTripDto, user: any): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.TripStatus;
        userId: string;
        createdAt: Date;
        description: string | null;
        updatedAt: Date;
        isPublic: boolean;
        title: string;
        travelStyleId: string;
        vibeId: string;
        budgetRange: import("@prisma/client").$Enums.BudgetRange;
        travelerCount: number;
        startDate: Date | null;
        endDate: Date | null;
        notes: string | null;
        totalDays: number | null;
        shareToken: string | null;
        slug: string;
        tripType: string;
        budgetTotal: import("@prisma/client-runtime-utils").Decimal | null;
        currency: string;
        coverImage: string | null;
        deletedAt: Date | null;
        clonedFromTripId: string | null;
    }>;
    deleteTrip(tripId: string, user: any): Promise<{
        message: string;
    }>;
    updateTripDestination(tripId: string, stopId: string, dto: UpdateTripDestinationDto, user: any): Promise<{
        id: string;
        createdAt: Date;
        arrivalDate: Date | null;
        departureDate: Date | null;
        notes: string | null;
        visitOrder: number;
        tripId: string;
        destinationId: string;
        nights: number | null;
    }>;
    removeTripDestination(tripId: string, stopId: string, user: any): Promise<{
        message: string;
    }>;
}
