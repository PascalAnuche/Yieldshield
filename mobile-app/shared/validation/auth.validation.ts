/**
 * Auth validation schemas (Zod) — shared between client (UX) and server (security boundary).
 * The server is always the authority (.agent/rules/security.md). Strings are trimmed; unknown
 * fields are stripped by `.strict()` where used.
 */

import { z } from 'zod';

import { DiagnosisCategory, Language, UserRole } from '../constants/ENUMS';

/** Valid E.164 phone or email. */
const phoneOrEmail = z
  .string()
  .trim()
  .min(1)
  .refine(
    (value) => /^\+[1-9]\d{6,14}$/.test(value) || z.string().email().safeParse(value).success,
    { message: 'Enter a valid phone number (+234...) or email address.' }
  );

export const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    phone_or_email: phoneOrEmail,
    role: z.nativeEnum(UserRole),
    location: z.string().trim().max(255).optional(),
    language: z.nativeEnum(Language).default(Language.EN),
    farm_types: z.array(z.nativeEnum(DiagnosisCategory)).default([]),
  })
  .strict();

export const otpRequestSchema = z
  .object({
    phone_or_email: phoneOrEmail,
  })
  .strict();

export const otpVerifySchema = z
  .object({
    phone_or_email: phoneOrEmail,
    otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code.'),
  })
  .strict();

/** App password policy: 8+ chars, starts with a capital, includes a number and a special char. */
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(128)
  .regex(/^[A-Z]/, 'Password must start with a capital letter.')
  .regex(/\d/, 'Password must include a number.')
  .regex(/[^A-Za-z0-9\s]/, 'Password must include a special character.');

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s-]{7,14}$/, 'Enter a valid phone number.');

export const emailRegisterSchema = z
  .object({
    name: z.string().trim().min(2).max(255),
    email: z.string().trim().toLowerCase().email(),
    phone: phone.optional(),
    password,
  })
  .strict();

export const emailLoginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1),
  })
  .strict();

export const socialSignInSchema = z
  .object({
    provider: z.enum(['google', 'apple']),
    /** Provider identity token — verified server-side once the provider SDKs land (YS-121). */
    id_token: z.string().min(1).optional(),
    /** Display name from the provider. Apple only returns it (via `fullName`) on the first
     *  authorization and never puts it in the token, so the client forwards it here. */
    name: z.string().trim().min(1).max(255).optional(),
  })
  .strict();

export const passwordResetRequestSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
  })
  .strict();

export const refreshSchema = z
  .object({
    refresh_token: z.string().min(1),
  })
  .strict();

export const deleteAccountSchema = z
  .object({
    confirmation: z.literal('DELETE MY ACCOUNT'),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type OtpRequestInput = z.infer<typeof otpRequestSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type EmailRegisterInput = z.infer<typeof emailRegisterSchema>;
export type EmailLoginInput = z.infer<typeof emailLoginSchema>;
export type SocialSignInInput = z.infer<typeof socialSignInSchema>;
