import { FastifyInstance } from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { jsonSchemaTransform } from 'fastify-type-provider-zod';

export async function setupSwagger(fastify: FastifyInstance) {
    await fastify.register(swagger, {
        openapi: {
            info: {
                title: 'Smart Airport Ride Pooling API',
                description: 'Backend API for matching and pricing shared airport rides.',
                version: '1.0.0',
            },
            servers: [{ url: 'http://localhost:3000' }],
        },
        transform: jsonSchemaTransform,
    });

    await fastify.register(swaggerUi, {
        routePrefix: '/docs',
    });
}
