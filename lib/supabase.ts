import "react-native-url-polyfill/auto";

import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const memoryStorage = new Map<string, string>();

const hasUsableWebStorage = () => {
  if (Platform.OS !== "web") {
    return false;
  }

  const maybeStorage = (globalThis as { localStorage?: unknown }).localStorage;

  return (
    typeof maybeStorage === "object" &&
    maybeStorage !== null &&
    typeof (maybeStorage as Storage).getItem === "function" &&
    typeof (maybeStorage as Storage).setItem === "function" &&
    typeof (maybeStorage as Storage).removeItem === "function"
  );
};

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase env vars. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.",
  );
}

if (supabaseAnonKey.startsWith("sb_secret_")) {
  throw new Error(
    "Invalid Supabase client key: EXPO_PUBLIC_SUPABASE_ANON_KEY cannot be an sb_secret key. Use the project's anon or publishable key from Supabase API settings.",
  );
}

const storage = {
  getItem: async (key: string) => {
    if (hasUsableWebStorage()) {
      return globalThis.localStorage.getItem(key);
    }

    if (Platform.OS === "web") {
      return memoryStorage.get(key) ?? null;
    }

    return SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: string) => {
    if (hasUsableWebStorage()) {
      globalThis.localStorage.setItem(key, value);
      return;
    }

    if (Platform.OS === "web") {
      memoryStorage.set(key, value);
      return;
    }

    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string) => {
    if (hasUsableWebStorage()) {
      globalThis.localStorage.removeItem(key);
      return;
    }

    if (Platform.OS === "web") {
      memoryStorage.delete(key);
      return;
    }

    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
