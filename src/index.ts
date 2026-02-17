import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import dotenv from 'dotenv';
import { setupSwagger } from './config/swagger.js';
import { rideRoutes } from './routes/ride.routes.js';

dotenv.config();

const fastify = Fastify({
    logger: true,
}).withTypeProvider<ZodTypeProvider>();

fastify.setValidatorCompiler(validatorCompiler);
fastify.setSerializerCompiler(serializerCompiler);

const start = async () => {
    try {
        await setupSwagger(fastify);

        // Health check
        fastify.get('/health', {
            schema: {
                description: 'Health check endpoint',
                response: {
                    200: z.object({
                        status: z.string(),
                        timestamp: z.string(),
                    }),
                },
            },
        }, async () => {
            return { status: 'ok', timestamp: new Date().toISOString() };
        });

        await fastify.register(rideRoutes, { prefix: '/ride' });

        await fastify.listen({ port: Number(process.env.PORT) || 3000, host: '0.0.0.0' });
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
