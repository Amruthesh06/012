import { supabase } from "./supabaseClient";
import type { Employee, ActivityLog } from "./types";

export async function getSession() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getCurrentEmployee(userId: string): Promise<{ data: Employee | null; error: unknown }> {
  const { data, error } = await supabase
    .from("employees")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  return { data, error };
}

export async function logActivity(
  entry: Omit<ActivityLog, "id" | "created_at">
) {
  const { error } = await supabase.from("activity_logs").insert(entry);
  return { error };
}
