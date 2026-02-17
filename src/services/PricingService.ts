export class PricingService {
    private static BASE_FARE = 100;
    private static PER_KM_RATE = 15;
    private static POOL_DISCOUNT_FACTOR = 0.2; // 20% discount per additional rider

    static calculatePrice(distance: number, passengerCount: number, demandFactor: number): number {
        const rawFare = this.BASE_FARE + distance * this.PER_KM_RATE;
        const multipliedFare = rawFare * demandFactor;

        // Apply pool discount: 1 rider = 0% off, 2 riders = 20% off, 3 riders = 40% off total
        const discount = multipliedFare * (passengerCount - 1) * this.POOL_DISCOUNT_FACTOR;

        return Math.max(this.BASE_FARE, multipliedFare - discount);
    }

    /**
     * Demand factor could be calculated based on real-time Redis data
     */
    static getDemandFactor(h3Cell: string): number {
        // In a real system, this would query a Redis heat map or similar
        // For this task, we return a mock value based on "rush hour" simulation
        const hour = new Date().getHours();
        if (hour >= 8 && hour <= 10) return 1.5; // Morning rush
        if (hour >= 17 && hour <= 20) return 1.8; // Evening rush
        return 1.0;
    }
}
