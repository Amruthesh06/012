"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import type { Employee } from "@/lib/types";

interface AuthContextType {
  employee: Employee | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  employee: null,
  loading: true,
  signOut: async () => {},
});

async function fetchEmployee(userId: string, email?: string | null): Promise<Employee | null> {
  if (email) {
    const { data } = await supabase
      .from("employees")
      .select("*")
      .eq("email", email)
      .maybeSingle();
    if (data) return data;
  }
  const { data } = await supabase
    .from("employees")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  return data;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchEmployee(session.user.id, session.user.email).then((emp) => {
          setEmployee(emp);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      (async () => {
        if (session?.user) {
          const emp = await fetchEmployee(session.user.id, session.user.email);
          setEmployee(emp);
        } else {
          setEmployee(null);
        }
        setLoading(false);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setEmployee(null);
    router.push("/admin/login");
  };

  return (
    <AuthContext.Provider value={{ employee, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
