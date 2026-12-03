'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
      <AlertCircle className="mx-auto h-10 w-10 text-red-700" />
      <h2 className="mt-3 font-serif text-2xl font-bold text-forest">
        Admin View Error
      </h2>
      <p className="mt-2 text-sm text-charcoal/75">
        Unable to load operations data. Check your Supabase connection and retry.
      </p>
      <Button type="button" className="mt-6" onClick={() => reset()}>
        Retry
      </Button>
    </div>
  );
}
