import { createClient } from '@supabase/supabase-js';
const supabase = createClient('SUPABASE_URL', 'SUPABASE_ANON_KEY');

async function subscribe(email) {
  const { error } = await supabase.from('subscribers').insert({ email });
  if (error) { /* show "Failed to fetch"-style message */ }
}
