import React from 'react';

export default function LocaleLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-8">
        <div className="h-6 w-40 rounded-full bg-sage" />
        <div className="h-12 w-2/3 rounded-2xl bg-sage/70" />
        <div className="grid gap-8 md:grid-cols-3">
          <div className="h-72 rounded-2xl bg-sage/50" />
          <div className="h-72 rounded-2xl bg-sage/50" />
          <div className="h-72 rounded-2xl bg-sage/50" />
        </div>
      </div>
    </div>
  );
}
