import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV:        z.enum(['development', 'production', 'test']).default('development'),
  PORT:            z.string().default('3000'),
  MONGODB_URI:     z.string().min(1),
  REDIS_URL:       z.string().default('redis://localhost:6379'),
  JWT_SECRET:      z.string().min(32),
  REFRESH_SECRET:  z.string().min(32),
  ALLOWED_ORIGIN:  z.string().default('http://localhost:4200'),
  AWS_REGION:      z.string().optional(),
  S3_BUCKET:       z.string().optional(),
});

function validateEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
    process.exit(1);
  }
  return parsed.data;
}

export const env = validateEnv();
