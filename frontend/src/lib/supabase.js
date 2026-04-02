import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// 🔥 DEBUG (important)
console.log("URL:", supabaseUrl)
console.log("KEY:", supabaseAnonKey)

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("❌ Supabase ENV not loaded properly")
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)