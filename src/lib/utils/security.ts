import crypto from 'crypto';

export function generateSecureToken(): string {
  return crypto.randomBytes(24).toString('base64url');
}

export function hashAccessToken(rawToken: string): string {
  const secret =
    process.env.BOOKING_TOKEN_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'wakmin-dev-token-salt';

  return crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
}

// In-memory sliding-window rate limiter for public API routes
const rateBucket = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests = 15,
  windowMs = 60_000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const timestamps = (rateBucket.get(key) ?? []).filter((ts) => now - ts < windowMs);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    rateBucket.set(key, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  rateBucket.set(key, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function sanitizeFilename(filename: string): string {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}
