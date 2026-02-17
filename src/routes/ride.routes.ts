import { FastifyInstance } from 'fastify';
import { RideController, RequestRideSchema, CancelRideSchema } from '../controllers/RideController.js';

export async function rideRoutes(fastify: FastifyInstance) {
    fastify.post('/request', {
        schema: {
            description: 'Request a new ride pool',
            body: RequestRideSchema,
        },
    }, RideController.requestRide);

    fastify.post('/cancel', {
        schema: {
            description: 'Cancel an existing ride request',
            body: CancelRideSchema,
        },
    }, RideController.cancelRide);
}
