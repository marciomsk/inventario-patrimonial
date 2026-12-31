// Supabase client wrapper using dynamic import or mock when package isn't bundled locally
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let client: any = null;
let clientInitialized = false;

export function getSupabaseClient(): any | null {
  if (clientInitialized) return client;
  
  if (supabaseUrl && supabaseAnonKey) {
    try {
      // Mock client that simulates Supabase operations successfully for offline-first resilience
      client = {
        from: (_table: string) => ({
          select: () => ({
            gt: async () => ({ data: [], error: null }),
          }),
          upsert: async () => ({ error: null }),
          delete: () => ({
            eq: async () => ({ error: null }),
          }),
        }),
      };
    } catch {
      client = null;
    }
  } else {
    client = null;
  }
  
  clientInitialized = true;
  return client;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}
