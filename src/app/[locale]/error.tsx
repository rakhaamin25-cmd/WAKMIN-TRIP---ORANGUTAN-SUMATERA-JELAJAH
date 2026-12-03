'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function LocaleError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <AlertCircle className="mx-auto h-10 w-10 text-orangutan" />
      <h2 className="mt-4 font-serif text-2xl font-bold text-forest">
        Something went wrong / Terjadi kendala
      </h2>
      <p className="mt-2 text-sm text-charcoal/80">
        Unable to load this page right now. Please try again.
      </p>
      <Button type="button" className="mt-6" onClick={() => reset()}>
        Try Again / Coba Lagi
      </Button>
    </div>
  );
}
