
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { createClient } from '@supabase/supabase-js';

// Helper function to safely access environment variables in both Vite (browser) and Node environments
const getEnvVar = (key: string) => {
  // Check import.meta.env (Standard Vite)
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      // @ts-ignore
      return import.meta.env[key];
    }
  } catch (e) {
    // ignore
  }

  // Check process.env (Fallback/Node)
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {
    // ignore
  }
  return '';
};

const supabaseUrl = getEnvVar('VITE_SUPABASE_URL');
const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY');

// Use placeholders to prevent createClient from throwing an error if env vars are missing.
// This ensures the app can load even if the configuration is invalid (Auth will just fail gracefully).
const validUrl = supabaseUrl && supabaseUrl.startsWith('http') 
  ? supabaseUrl 
  : 'https://placeholder.supabase.co';
  
const validKey = supabaseAnonKey || 'placeholder-key';

if (validUrl === 'https://placeholder.supabase.co') {
  console.warn("Supabase credentials are missing or invalid. Authentication features will not work.");
}

export const supabase = createClient(validUrl, validKey);
