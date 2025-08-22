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

const supabaseUrl = 'https://uoepvxfrjzuegsnawjus.supabase.co';
const supabaseKey = process.env.REACT_APP_SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvZXB2eGZyanp1ZWdzbmF3anVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4NjQ1MTMsImV4cCI6MjA3MTQ0MDUxM30.iFv-xZDzE-eVvXX_eYw9VSINy9dRUUimS7b87GKU6NY';

// Validate configuration
if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase configuration missing');
}

console.log('Supabase client initializing with URL:', supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseKey);

export type { Database, SavingsRecord };
