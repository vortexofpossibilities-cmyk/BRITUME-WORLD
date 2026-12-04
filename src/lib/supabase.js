import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zvmbtfqljkmajjxatqkc.supabase.co';

const supabasePublishableKey =
  'sb_publishable_245jiVB1PwyLglDF9CxlBw_7eMq2-8Z';

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
