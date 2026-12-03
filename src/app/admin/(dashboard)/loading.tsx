import React from 'react';

export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-9 w-64 rounded-xl bg-sage" />
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="h-28 rounded-2xl bg-white border border-forest/10" />
        <div className="h-28 rounded-2xl bg-white border border-forest/10" />
        <div className="h-28 rounded-2xl bg-white border border-forest/10" />
        <div className="h-28 rounded-2xl bg-white border border-forest/10" />
      </div>
      <div className="h-80 rounded-2xl bg-white border border-forest/10" />
    </div>
  );
}
