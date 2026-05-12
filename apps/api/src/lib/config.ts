import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().optional(),
  EVOLUTION_API_URL: z.string().url(),
  EVOLUTION_API_KEY: z.string().min(1),
  EVOLUTION_INSTANCE: z.string().min(1),
  BITESHIP_API_KEY: z.string().min(10),
  BITESHIP_BASE_URL: z.string().url().default('https://api.biteship.com'),
  DEV_TENANT_ID: z.string().default('dev-tenant'),
})

export const config = envSchema.parse(process.env)
