import prisma from '../config/prisma.js';

export class RideRepository {
    static async createRequest(data: any) {
        return prisma.rideRequest.create({
            data: {
                userId: data.userId,
                pickupLat: data.pickupLat,
                pickupLng: data.pickupLng,
                dropLat: data.dropLat,
                dropLng: data.dropLng,
                seats: data.seats,
                luggage: data.luggage,
                detourTolerance: data.detourTolerance,
                status: 'PENDING'
            }
        });
    }

    static async findPendingRequests() {
        return prisma.rideRequest.findMany({
            where: { status: 'PENDING' }
        });
    }

    static async updateRequestStatus(id: string, status: string, poolId?: string) {
        return prisma.rideRequest.update({
            where: { id },
            data: { status, poolId }
        });
    }

    static async createPool(cabId: string, estimatedPrice: number) {
        return prisma.ridePool.create({
            data: {
                cabId,
                estimatedPrice,
                status: 'OPEN'
            }
        });
    }

    static async addRequestToPool(poolId: string, requestId: string) {
        return prisma.$transaction([
            prisma.rideRequest.update({
                where: { id: requestId },
                data: { poolId, status: 'MATCHED' }
            }),
            // Logic to update pool price if needed could go here
        ]);
    }

    static async getAvailableCabs() {
        return prisma.cab.findMany({
            where: { status: 'AVAILABLE' },
            include: {
                pools: {
                    where: { status: 'OPEN' },
                    include: {
                        requests: true
                    }
                }
            }
        });
    }

    static async cancelRequest(requestId: string) {
        const request = await prisma.rideRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) return null;

        return prisma.rideRequest.update({
            where: { id: requestId },
            data: { status: 'CANCELLED', poolId: null }
        });
    }

    static async getPoolById(poolId: string) {
        return prisma.ridePool.findUnique({
            where: { id: poolId },
            include: { requests: true, cab: true }
        });
    }
}
