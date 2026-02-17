import { describe, it, expect } from 'vitest';
import { MatchingEngine, RideRequest, Cab } from '../services/MatchingEngine.js';

describe('MatchingEngine', () => {
    const cab: Cab = {
        id: 'cab1',
        currentLocation: { lat: 12.9716, lng: 77.5946 }, // Bangalore
        seatCapacity: 4,
        luggageCapacity: 2,
        activeRequests: [],
    };

    const request: RideRequest = {
        id: 'req1',
        pickup: { lat: 12.9716, lng: 77.5946 },
        drop: { lat: 12.9352, lng: 77.6245 },
        seats: 2,
        luggage: 1,
        detourTolerance: 5,
    };

    it('should match a compatible ride request', () => {
        const bestCab = MatchingEngine.findBestCab(request, [cab]);
        expect(bestCab).not.toBeNull();
        expect(bestCab?.id).toBe('cab1');
    });

    it('should not match if seat capacity is exceeded', () => {
        const tightCab = { ...cab, seatCapacity: 1 };
        const bestCab = MatchingEngine.findBestCab(request, [tightCab]);
        expect(bestCab).toBeNull();
    });

    it('should not match if too far away', () => {
        const farCab = { ...cab, currentLocation: { lat: 13.0827, lng: 80.2707 } }; // Chennai
        const bestCab = MatchingEngine.findBestCab(request, [farCab]);
        expect(bestCab).toBeNull();
    });
});
