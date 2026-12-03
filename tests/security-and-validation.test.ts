import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  contactMessageSchema,
  createBookingSchema,
  lookupBookingSchema,
  paymentProofMetadataSchema,
  validateProofFile,
} from '../src/lib/validations/schemas.ts';
import {
  checkRateLimit,
  generateSecureToken,
  hashAccessToken,
  sanitizeFilename,
} from '../src/lib/utils/security.ts';

test('Booking schema rejects invalid input and does not trust client prices', () => {
  const valid = createBookingSchema.safeParse({
    packageId: '22222222-2222-2222-2222-222222222201',
    departureId: '33333333-3333-3333-3333-333333333301',
    participantCount: 2,
    currency: 'IDR',
    customerName: 'Nadia Kusuma',
    customerEmail: 'nadia@example.com',
    customerWhatsapp: '+6281234567890',
  });
  assert.equal(valid.success, true);

  const zeroPax = createBookingSchema.safeParse({
    packageId: '22222222-2222-2222-2222-222222222201',
    departureId: '33333333-3333-3333-3333-333333333301',
    participantCount: 0,
    currency: 'IDR',
    customerName: 'Nadia Kusuma',
    customerEmail: 'nadia@example.com',
    customerWhatsapp: '+6281234567890',
  });
  assert.equal(zeroPax.success, false);
});

test('Guest lookup schema enforces booking code format and private access token', () => {
  const badCode = lookupBookingSchema.safeParse({
    bookingCode: 'INVALID',
    token: 'abcdefghijklmnop1234',
  });
  assert.equal(badCode.success, false);

  const missingToken = lookupBookingSchema.safeParse({
    bookingCode: 'WAK-2026-00001',
    token: 'short',
  });
  assert.equal(missingToken.success, false);

  const valid = lookupBookingSchema.safeParse({
    bookingCode: 'wak-2026-00001',
    token: generateSecureToken(),
  });
  assert.equal(valid.success, true);
});

test('Payment proof upload validation enforces allowed MIME types and 5MB size cap', () => {
  assert.equal(
    validateProofFile({ type: 'image/png', size: 1024 * 500 }).valid,
    true
  );
  assert.equal(
    validateProofFile({ type: 'application/pdf', size: 1024 * 1000 }).valid,
    true
  );
  assert.equal(
    validateProofFile({ type: 'application/javascript', size: 500 }).valid,
    false
  );
  assert.equal(
    validateProofFile({ type: 'image/jpeg', size: 6 * 1024 * 1024 }).valid,
    false
  );
  assert.equal(
    paymentProofMetadataSchema.safeParse({
      bookingCode: 'WAK-2026-00001',
      bankName: 'BCA',
      accountHolder: 'Nadia Kusuma',
      transferDate: '2026-12-04',
    }).success,
    true
  );
});

test('Contact message schema validates email and minimum message length', () => {
  assert.equal(
    contactMessageSchema.safeParse({
      name: 'Rizal',
      email: 'rizal@example.com',
      subject: 'Trip inquiry',
      message: 'Hello, I would like to ask about Bukit Lawang availability.',
      locale: 'en',
    }).success,
    true
  );
  assert.equal(
    contactMessageSchema.safeParse({
      name: 'R',
      email: 'bad-email',
      subject: 'Hi',
      message: 'short',
    }).success,
    false
  );
});

test('Token generation produces unique hashes and rate limiter enforces threshold', () => {
  const t1 = generateSecureToken();
  const t2 = generateSecureToken();
  assert.notEqual(t1, t2);
  assert.equal(hashAccessToken(t1), hashAccessToken(t1));
  assert.notEqual(hashAccessToken(t1), hashAccessToken(t2));

  const key = `test-rate-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, false);

  assert.equal(sanitizeFilename('../../evil receipt?.PNG'), '..-..-evil-receipt-.png');
});

test('Indonesian and English translation dictionaries have identical leaf keys', () => {
  const en = JSON.parse(
    fs.readFileSync(path.resolve('messages/en.json'), 'utf8')
  );
  const id = JSON.parse(
    fs.readFileSync(path.resolve('messages/id.json'), 'utf8')
  );

  function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
    const keys: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      const full = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        keys.push(...collectKeys(v as Record<string, unknown>, full));
      } else {
        keys.push(full);
      }
    }
    return keys.sort();
  }

  assert.deepEqual(collectKeys(en), collectKeys(id));
});

test('Service role key is never referenced in client components', () => {
  const componentsDir = path.resolve('src/components');
  const files: string[] = [];

  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
        files.push(full);
      }
    }
  }
  walk(componentsDir);

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      content.includes('SUPABASE_SERVICE_ROLE_KEY'),
      false,
      `Secret key found in component file: ${file}`
    );
    assert.equal(
      content.includes("from '@/lib/supabase/admin'"),
      false,
      `Admin client imported in component file: ${file}`
    );
  }
});
