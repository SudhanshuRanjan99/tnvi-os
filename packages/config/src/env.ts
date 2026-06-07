import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),

  JWT_PRIVATE_KEY: z.string().min(1),
  JWT_PUBLIC_KEY: z.string().min(1),
  JWT_ACCESS_TTL: z.coerce.number().default(900),
  JWT_REFRESH_TTL: z.coerce.number().default(604800),

  MFA_ENCRYPTION_KEY: z.string().min(1),

  MINIO_ENDPOINT: z.string().min(1),
  MINIO_ACCESS_KEY: z.string().min(1),
  MINIO_SECRET_KEY: z.string().min(1),
  MINIO_BUCKET: z.string().min(1),

  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().default(1025),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),

  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  MICROSOFT_CLIENT_ID: z.string().optional(),
  MICROSOFT_CLIENT_SECRET: z.string().optional(),

  ANTHROPIC_API_KEY: z.string().optional(),
  NEXTAUTH_SECRET: z.string().optional(),

  NEXT_PUBLIC_API_URL: z.string().default('http://localhost:3000'),
  NEXT_PUBLIC_SHELL_URL: z.string().default('http://localhost:3001'),
  NEXT_PUBLIC_ADMIN_URL: z.string().default('http://localhost:3002'),
  NEXT_PUBLIC_CRM_URL: z.string().default('http://localhost:3003'),
  NEXT_PUBLIC_INVENTORY_URL: z.string().default('http://localhost:3004'),
  NEXT_PUBLIC_FINANCE_URL: z.string().default('http://localhost:3005'),
  NEXT_PUBLIC_DOCUMENTS_URL: z.string().default('http://localhost:3006'),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ Missing or invalid environment variables:');
    result.error.issues.forEach((issue) => {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    });
    process.exit(1);
  }

  return result.data;
}