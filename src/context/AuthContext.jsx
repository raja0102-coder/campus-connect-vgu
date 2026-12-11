import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../database/supabaseClient';
import { fetchUserProfile } from '../services/authService';
import { fetchPartnerProfile } from '../services/deliveryService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [partnerProfile, setPartnerProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [profileError, setProfileError] = useState(null);

  const loadUserData = useCallback(async (user) => {
    if (!user) {
      setProfile(null);
      setPartnerProfile(null);
      setProfileError(null);
      return;
    }

    try {
      setProfileError(null);
      const [userProf, partnerProf] = await Promise.all([
        fetchUserProfile(user.id),
        fetchPartnerProfile(user.id),
      ]);
      setProfile(userProf);
      setPartnerProfile(partnerProf);
    } catch (err) {
      setProfileError(err.message);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentSession = data?.session ?? null;
      setSession(currentSession);
      setAuthUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        await loadUserData(currentSession.user);
      }
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setAuthUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        await loadUserData(nextSession.user);
      } else {
        setProfile(null);
        setPartnerProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadUserData]);

  const refreshProfile = useCallback(async () => {
    if (authUser) {
      await loadUserData(authUser);
    }
  }, [authUser, loadUserData]);

  const refreshPartnerProfile = useCallback(async () => {
    if (authUser) {
      const partnerProf = await fetchPartnerProfile(authUser.id);
      setPartnerProfile(partnerProf);
    }
  }, [authUser]);

  const isAuthenticated = Boolean(authUser);
  const isEmailVerified = Boolean(authUser?.email_confirmed_at || profile?.email_verified);
  const isAdmin = profile?.role === 'admin' && !profile?.is_suspended;
  const isCampusApproved = profile?.verification_status === 'verified' && !profile?.is_suspended;
  const isVerifiedMember = isAdmin || (isEmailVerified && isCampusApproved);

  return (
    <AuthContext.Provider
      value={{
        session,
        authUser,
        profile,
        partnerProfile,
        loading,
        profileError,
        isSupabaseConfigured,
        isAuthenticated,
        isEmailVerified,
        isCampusApproved,
        isVerifiedMember,
        isAdmin,
        refreshProfile,
        refreshPartnerProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
