import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { RideRepository } from '../repositories/RideRepository.js';
import { MatchingEngine } from '../services/MatchingEngine.js';
import { PricingService } from '../services/PricingService.js';

export const RequestRideSchema = z.object({
    userId: z.string().uuid(),
    pickupLat: z.number(),
    pickupLng: z.number(),
    dropLat: z.number(),
    dropLng: z.number(),
    seats: z.number().int().min(1),
    luggage: z.number().int().min(0),
    detourTolerance: z.number().min(0.5),
});

export const CancelRideSchema = z.object({
    requestId: z.string().uuid(),
});

export class RideController {
    static async requestRide(request: FastifyRequest<{ Body: z.infer<typeof RequestRideSchema> }>, reply: FastifyReply) {
        const rideRequest = await RideRepository.createRequest(request.body);

        // Attempt real-time matching
        const availableCabs = await RideRepository.getAvailableCabs();

        // Map DB cabs to MatchingEngine format
        const engineCabs = availableCabs.map((c: any) => ({
            id: c.id,
            currentLocation: { lat: c.currentLat, lng: c.currentLng },
            seatCapacity: c.seatCapacity,
            luggageCapacity: c.luggageCapacity,
            activeRequests: c.pools[0]?.requests.map((r: any) => ({
                id: r.id,
                pickup: { lat: r.pickupLat, lng: r.pickupLng },
                drop: { lat: r.dropLat, lng: r.dropLng },
                seats: r.seats,
                luggage: r.luggage,
                detourTolerance: r.detourTolerance
            })) || []
        }));

        const bestCab = MatchingEngine.findBestCab({
            id: rideRequest.id,
            pickup: { lat: rideRequest.pickupLat, lng: rideRequest.pickupLng },
            drop: { lat: rideRequest.dropLat, lng: rideRequest.dropLng },
            seats: rideRequest.seats,
            luggage: rideRequest.luggage,
            detourTolerance: rideRequest.detourTolerance
        }, engineCabs);

        if (bestCab) {
            // Find or create pool
            const dbCab = availableCabs.find((c: any) => c.id === bestCab.id)!;
            let poolId = dbCab.pools[0]?.id;
            let price = dbCab.pools[0]?.estimatedPrice || 0;

            if (!poolId) {
                const h3Cell = MatchingEngine.getH3Cell(rideRequest.pickupLat, rideRequest.pickupLng);
                const demand = PricingService.getDemandFactor(h3Cell);
                // Assume 10km for simplicity in this demo match
                price = PricingService.calculatePrice(10, bestCab.activeRequests.length + 1, demand);
                const newPool = await RideRepository.createPool(bestCab.id, price);
                poolId = newPool.id;
            }

            await RideRepository.addRequestToPool(poolId, rideRequest.id);
            return reply.send({ status: 'MATCHED', poolId, price });
        }

        return reply.send({ status: 'PENDING', requestId: rideRequest.id, message: 'Looking for a shared ride...' });
    }

    static async cancelRide(request: FastifyRequest<{ Body: z.infer<typeof CancelRideSchema> }>, reply: FastifyReply) {
        const { requestId } = request.body;
        const result = await RideRepository.cancelRequest(requestId);

        if (!result) {
            return reply.code(404).send({ error: 'Request not found' });
        }

        return reply.send({ status: 'CANCELLED', requestId });
    }
}
