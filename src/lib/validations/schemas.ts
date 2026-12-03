import { z } from 'zod';

export const participantInputSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  nationality: z.string().trim().max(80).optional().nullable(),
  dietary_notes: z.string().trim().max(200).optional().nullable(),
});

export const createBookingSchema = z.object({
  packageId: z.string().uuid('Invalid tour package selection'),
  departureId: z.string().uuid('Invalid departure date selection'),
  participantCount: z.coerce.number().int().min(1).max(20),
  currency: z.enum(['IDR', 'USD']),
  customerName: z.string().trim().min(2, 'Full name is required').max(120),
  customerEmail: z.string().trim().email('Valid email is required').max(160),
  customerWhatsapp: z
    .string()
    .trim()
    .min(7, 'WhatsApp number is required')
    .max(30),
  emergencyContact: z.string().trim().max(160).optional().nullable(),
  specialRequests: z.string().trim().max(1000).optional().nullable(),
  participants: z.array(participantInputSchema).optional(),
});

export const lookupBookingSchema = z.object({
  bookingCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^WAK-\d{4}-\d{5}$/, 'Booking code format must be WAK-YYYY-NNNNN'),
  token: z.string().trim().min(16, 'Valid private access token is required'),
});

export const paymentProofMetadataSchema = z.object({
  bookingCode: z.string().trim().toUpperCase().regex(/^WAK-\d{4}-\d{5}$/),
  token: z.string().trim().optional().nullable(),
  bankName: z.string().trim().min(2, 'Sender bank name is required').max(100),
  accountHolder: z
    .string()
    .trim()
    .min(2, 'Sender account holder name is required')
    .max(120),
  transferDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid transfer date (YYYY-MM-DD) is required'),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  whatsapp: z.string().trim().max(30).optional().nullable(),
  subject: z.string().trim().min(2).max(180),
  message: z.string().trim().min(10).max(3000),
  locale: z.enum(['id', 'en']).default('en'),
});

export const ALLOWED_PROOF_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export const MAX_PROOF_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateProofFile(file: { type: string; size: number }): {
  valid: boolean;
  error?: string;
} {
  if (
    !ALLOWED_PROOF_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_PROOF_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: 'Unsupported file type. Upload JPG, PNG, WebP, or PDF.',
    };
  }
  if (file.size <= 0 || file.size > MAX_PROOF_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File size must be between 1 byte and 5 MB.',
    };
  }
  return { valid: true };
}
