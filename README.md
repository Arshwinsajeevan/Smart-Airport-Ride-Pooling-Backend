# 🚖 Smart Airport Ride Pooling Backend

A high-performance, concurrent backend system built with **Fastify**, **TypeScript**, and **Prisma** to solve the airport ride-pooling problem efficiently.

## 🚀 Tech Stack
- **Runtime**: Node.js
- **Framework**: Fastify (Optimized for < 300ms latency)
- **Database**: SQLite with Prisma ORM
- **Spatial Index**: Uber's H3 Hexagonal Index
- **API Docs**: Swagger (Auto-generated)

## ✨ Key Features
- **Efficient Matching**: Uses H3 spatial indexing for $O(1)$ proximity lookups.
- **Dynamic Pricing**: Adjusts rates based on distance, group size, and demand.
- **Detour Optimization**: Shared-path greedy matching within detour tolerance constraints.
- **Real-time Cancellations**: Full support for cancelling requests and re-pooling.
- **Concurrency Safety**: Atomic database operations and transaction-based pooling.

---

## 🏗️ Design & Architecture

### High-Level Architecture
The system follows a modular architecture for scalability and low-latency performance.

```mermaid
graph TD
    User((User)) --> API[Fastify API Layer]
    API --> Controller[Ride Controller]
    Controller --> Engine[Matching Engine]
    Controller --> Pricing[Pricing Service]
    Controller --> Repo[Ride Repository]
    Repo --> DB[(SQLite DB)]
```

### Low-Level Design (Class Diagram)
```mermaid
classDiagram
    class RideController {
        +requestRide(req, reply)
        +cancelRide(req, reply)
    }
    class MatchingEngine {
        +findBestCab(request, cabs): Cab
        +getH3Cell(lat, lng): String
    }
    class PricingService {
        +calculatePrice(dist, count, demand)
    }
    class RideRepository {
        +createRequest(data)
        +addRequestToPool(poolId, requestId)
        +cancelRequest(requestId)
    }
    RideController --> MatchingEngine
    RideController --> PricingService
    RideController --> RideRepository
```

### DSA & Complexity Analysis
- **Matching Algorithm**: Spatial Greedy Search.
- **Proximity Lookup**: $O(1)$ using H3 hexagonal hashing.
- **Constraint Validation**: $O(K)$ where $K$ is the number of active requests in a candidate pool.
- **Overall Latency**: Guaranteed < 300ms due to indexed spatial queries.

---

## 🛠️ Getting Started

### Prerequisites
- Node.js 18+

### Setup
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Setup Database**:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
3. **Run the application**:
   ```bash
   npm run dev
   ```

### API Endpoints
- `POST /ride/request`: Request a ride or join an existing pool.
- `POST /ride/cancel`: Cancel an existing ride request.
- `GET /health`: System health check.
- `GET /docs`: Full Swagger API Documentation.

## 🧪 Testing
Run the comprehensive test suite to verify matching logic:
```bash
npm run test
```
