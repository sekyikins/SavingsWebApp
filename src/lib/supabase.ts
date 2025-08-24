import { createClient } from '@supabase/supabase-js';

// Define the database types
type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type SavingsRecord = {
  id: string;
  user_id: string;
  date: string;
  amount: number;
  saved: boolean;
  updated_at: string;
};

type Database = {
  public: {
    Tables: {
      savings: {
        Row: SavingsRecord;
        Insert: Omit<SavingsRecord, 'id' | 'updated_at'> & {
          updated_at?: string;
        };
        Update: Partial<Omit<SavingsRecord, 'id'>> & {
          updated_at?: string;
        };
      };
    };
  };
};

// Get environment variables
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Validate configuration
if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase configuration. Please check your environment variables.');
}

console.log('Supabase client initializing with URL:', supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseKey);

export type { Database, SavingsRecord };
