import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://nultftqwuflykjwsyanh.supabase.co'
const supabaseAnonKey = 'sb_publishable_cXDG5FTrBUV5KnATgCsO5w_VBUmR1F4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)