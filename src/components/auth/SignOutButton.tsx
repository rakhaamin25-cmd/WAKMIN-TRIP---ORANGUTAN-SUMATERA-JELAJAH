'use client';

import React from 'react';
import { LogOut } from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';

export function SignOutButton({ label }: { label: string }) {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleSignOut}>
      <LogOut className="h-4 w-4" />
      {label}
    </Button>
  );
}
