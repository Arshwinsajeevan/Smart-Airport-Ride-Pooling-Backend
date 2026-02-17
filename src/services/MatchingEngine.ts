import * as h3 from 'h3-js';

export interface Location {
    lat: number;
    lng: number;
}

export interface RideRequest {
    id: string;
    pickup: Location;
    drop: Location;
    seats: number;
    luggage: number;
    detourTolerance: number;
}

export interface Cab {
    id: string;
    currentLocation: Location;
    seatCapacity: number;
    luggageCapacity: number;
    activeRequests: RideRequest[];
}

/**
 * MatchingEngine handles the grouping of passengers into cabs.
 */
export class MatchingEngine {
    private static H3_RESOLUTION = 7; // Approx 1.2km edge length

    static getH3Cell(lat: number, lng: number): string {
        return h3.latLngToCell(lat, lng, this.H3_RESOLUTION);
    }

    /**
     * Groups a new request into an existing cab or suggests a new one.
     * Uses H3 spatial indexing for fast proximity lookup.
     */
    static findBestCab(request: RideRequest, availableCabs: Cab[]): Cab | null {
        const pickupIndex = h3.latLngToCell(request.pickup.lat, request.pickup.lng, this.H3_RESOLUTION);

        // Filter cabs by spatial proximity (same or neighboring H3 cell)
        const candidates = availableCabs.filter((cab) => {
            const cabIndex = h3.latLngToCell(cab.currentLocation.lat, cab.currentLocation.lng, this.H3_RESOLUTION);
            return h3.areNeighborCells(pickupIndex, cabIndex) || pickupIndex === cabIndex;
        });

        for (const cab of candidates) {
            if (this.canJoinPool(request, cab)) {
                return cab;
            }
        }

        return null;
    }

    /**
     * Checks if a request can join a cab's current pool based on constraints.
     */
    private static canJoinPool(request: RideRequest, cab: Cab): boolean {
        const totalSeats = cab.activeRequests.reduce((sum, r) => sum + r.seats, 0) + request.seats;
        const totalLuggage = cab.activeRequests.reduce((sum, r) => sum + r.luggage, 0) + request.luggage;

        if (totalSeats > cab.seatCapacity || totalLuggage > cab.luggageCapacity) {
            return false;
        }

        // Detour check: Simplification using Haversine distance for this task
        // Real implementation would use a routing engine like OSRM or Google Maps
        for (const existingRequest of cab.activeRequests) {
            const directDist = this.getHaversineDistance(existingRequest.pickup, existingRequest.drop);
            const sharedDist = this.calculateSharedPathDistance(existingRequest, request);

            if (sharedDist - directDist > existingRequest.detourTolerance) {
                return false;
            }
        }

        return true;
    }

    private static getHaversineDistance(l1: Location, l2: Location): number {
        const R = 6371; // km
        const dLat = (l2.lat - l1.lat) * (Math.PI / 180);
        const dLng = (l2.lng - l1.lng) * (Math.PI / 180);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(l1.lat * (Math.PI / 180)) *
            Math.cos(l2.lat * (Math.PI / 180)) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    private static calculateSharedPathDistance(r1: RideRequest, r2: RideRequest): number {
        // Simplified shared path: r1.pickup -> r2.pickup -> r2.drop -> r1.drop
        // This assumes the cab visits all points in a greedy sequence.
        return (
            this.getHaversineDistance(r1.pickup, r2.pickup) +
            this.getHaversineDistance(r2.pickup, r2.drop) +
            this.getHaversineDistance(r2.drop, r1.drop)
        );
    }
}
