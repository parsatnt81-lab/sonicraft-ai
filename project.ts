import {z} from 'zod';

export const projectInput = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional().default('')
});

export const projectPatch = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(['active', 'archived']).optional()
}).refine((value) => Object.keys(value).length > 0);
