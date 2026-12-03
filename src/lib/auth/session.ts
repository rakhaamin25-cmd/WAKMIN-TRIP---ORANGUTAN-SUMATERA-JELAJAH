import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/types/database';

export async function getCurrentUserProfile(): Promise<Profile | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (profile) return profile as Profile;

    return {
      id: user.id,
      email: user.email ?? '',
      full_name: (user.user_metadata?.full_name as string | undefined) ?? null,
      phone: null,
      whatsapp: null,
      role: 'customer',
      avatar_url: null,
      created_at: user.created_at,
      updated_at: user.created_at,
    };
  } catch {
    return null;
  }
}

export async function requireAdminProfile(): Promise<Profile> {
  const profile = await getCurrentUserProfile();
  if (!profile || profile.role !== 'admin') {
    throw new Error('UNAUTHORIZED_ADMIN');
  }
  return profile;
}
