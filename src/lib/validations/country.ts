// lib/validations/country.ts

import { z } from 'zod';

export const countrySchema = z.object({
  code: z
    .string()
    .length(2, 'Country code must be exactly 2 characters')
    .regex(/^[A-Z]{2}$/, 'Country code must be uppercase letters only'),
  name: z
    .string()
    .min(2, 'Country name must be at least 2 characters')
    .max(100, 'Country name must be less than 100 characters'),
  flag: z
    .string()
    .optional()
    .default('🌍'),
  region: z
    .enum(['Africa', 'North America', 'South America', 'Europe', 'Asia', 'Oceania', 'Global']),
  is_active: z.boolean().default(true),
  is_popular: z.boolean().default(false),
  is_supported: z.boolean().default(true),
});

export type CountryFormData = z.infer<typeof countrySchema>;