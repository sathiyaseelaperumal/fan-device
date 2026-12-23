import { createContext, useContext, useEffect, useState } from "react";
import { requireSupabase, supabaseConfigured } from "../lib/supabase.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false);
      return undefined;
    }
    const sb = requireSupabase();
    let active = true;
    const load = async (nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setProfile(null);
      setProfileError("");
      if (!nextSession?.user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data, error } = await sb.from("user_profiles").select("id, full_name, mobile_number, role, approval_status").eq("id", nextSession.user.id).maybeSingle();
      if (!active) return;
      if (error) setProfileError(error.message);
      else setProfile(data);
      setLoading(false);
    };
    sb.auth.getSession().then(({ data }) => load(data.session));
    const { data: { subscription } } = sb.auth.onAuthStateChange((_event, nextSession) => {
      window.setTimeout(() => load(nextSession), 0);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const value = { session, user: session?.user ?? null, profile, loading, profileError };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}
