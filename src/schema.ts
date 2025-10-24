/**
 * Zod schemas and validators for all collected fields
 */

import { z } from 'zod';
import {
  normalizeName,
  normalizeInsuranceNumber,
  normalizeLicensePlate,
  normalizeLocation,
} from './utils.js';

/**
 * Regex for validating name fields (letters, accents, apostrophes, dashes)
 */
const NAME_REGEX = /^[A-Za-zÀ-ÿ' -]+$/;

/**
 * Regex for validating insurance numbers (A or AN + 8 or 10 digits)
 */
const INSURANCE_REGEX = /^(A|AN)(\d{8}|\d{10})$/;

/**
 * Regex for validating license plates (5-10 alphanumeric + dash, uppercase)
 */
const LICENSE_PLATE_REGEX = /^[A-Z0-9-]{5,10}$/;

/**
 * Schema for first name
 */
export const firstNameSchema = z
  .string()
  .min(2, 'First name must be at least 2 characters')
  .max(30, 'First name too long')
  .transform(normalizeName)
  .refine((val) => NAME_REGEX.test(val), {
    message: "That doesn't look right. Please enter only letters (e.g., Ana or John).",
  });

/**
 * Schema for last name
 */
export const lastNameSchema = z
  .string()
  .min(2, 'Last name must be at least 2 characters')
  .max(30, 'Last name too long')
  .transform(normalizeName)
  .refine((val) => NAME_REGEX.test(val), {
    message: "That doesn't look right. Please enter only letters (e.g., García or Smith).",
  });

/**
 * Schema for insurance number
 */
export const insuranceNumberSchema = z
  .string()
  .min(1, 'Insurance number cannot be empty')
  .transform(normalizeInsuranceNumber)
  .refine((val) => INSURANCE_REGEX.test(val), {
    message: "That doesn't match the required format. Try again like AN12345678.",
  });

/**
 * Schema for license plate
 */
export const licensePlateSchema = z
  .string()
  .min(1, 'License plate cannot be empty')
  .transform(normalizeLicensePlate)
  .refine((val) => LICENSE_PLATE_REGEX.test(val), {
    message: 'Please enter 5–10 letters or numbers (dash allowed).',
  });

/**
 * Schema for location
 */
export const locationSchema = z
  .string()
  .min(1, 'Location cannot be empty')
  .transform(normalizeLocation)
  .refine((val) => val.length >= 2, {
    message: 'Location must be at least 2 characters.',
  })
  .refine((val) => val.length <= 180, {
    message: 'Location is too long (max 180 characters).',
  });

/**
 * Complete payload schema
 */
export const payloadSchema = z.object({
  first_name: firstNameSchema,
  last_name: lastNameSchema,
  insurance_number: insuranceNumberSchema,
  license_plate: licensePlateSchema,
  location: locationSchema,
});

/**
 * Type-safe validator functions
 */

export function validateFirstName(
  input: string
): { success: true; data: string } | { success: false; error: string } {
  const result = firstNameSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error.errors[0].message };
}

export function validateLastName(
  input: string
): { success: true; data: string } | { success: false; error: string } {
  const result = lastNameSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error.errors[0].message };
}

export function validateInsuranceNumber(
  input: string
): { success: true; data: string } | { success: false; error: string } {
  const result = insuranceNumberSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error.errors[0].message };
}

export function validateLicensePlate(
  input: string
): { success: true; data: string } | { success: false; error: string } {
  const result = licensePlateSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error.errors[0].message };
}

export function validateLocation(
  input: string
): { success: true; data: string } | { success: false; error: string } {
  const result = locationSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error.errors[0].message };
}

export function validatePayload(
  data: unknown
): { success: true; data: z.infer<typeof payloadSchema> } | { success: false; error: string } {
  const result = payloadSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error.errors[0].message };
}
