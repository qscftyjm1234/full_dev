import { z } from 'zod';

export const UserSchemas = {
  create: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email address'),
  }),
  update: z.object({
    id: z.number().or(z.string().regex(/^\d+$/).transform(Number)),
    name: z.string().optional(),
    role: z.string().optional(),
  }),
  delete: z.object({
    id: z.number().or(z.string().regex(/^\d+$/).transform(Number)),
  }),
};
