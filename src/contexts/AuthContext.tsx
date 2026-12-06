import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { api, getToken, setToken, removeToken, getStoredUser, setStoredUser } from '../lib/api';

interface AuthUser {
  id: string;
  email: string;
  role: 'superadmin' | 'admin' | 'pengurus' | 'pengajar' | 'wali';
  full_name: string;
  unit?: 'all' | 'putra' | 'putri';
}

interface AuthContextType {
  user: AuthUser | null;
  session: null; // kept for interface compat
  loading: boolean;
  role: 'superadmin' | 'admin' | 'pengurus' | 'pengajar' | 'wali' | null;
  unit: 'all' | 'putra' | 'putri';
  activeUnitFilter: 'all' | 'putra' | 'putri';
  setActiveUnitFilter: (unit: 'all' | 'putra' | 'putri') => void;
  isSuperAdmin: boolean;
  canAccessUangJajan: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AuthUser>;
  setUserSession: (user: AuthUser, token: string, rememberMe?: boolean) => void;
  signOut: () => Promise<void>;
  isConfigured: boolean;
  sessionExpired: boolean;
  inactivityWarning: boolean;
  resetInactivityTimer: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

const INACTIVITY_LIMIT = 30 * 60 * 1000;
const WARNING_BEFORE   = 5  * 60 * 1000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,              setUser]              = useState<AuthUser | null>(() => getStoredUser());
  const [loading,           setLoading]           = useState<boolean>(() => !getToken() ? false : true);
  const [role,              setRole]              = useState<AuthContextType['role']>(() => {
    const cached = getStoredUser();
    return cached?.role || null;
  });
  const [activeUnitFilter,  setActiveUnitFilterState] = useState<'all' | 'putra' | 'putri'>(() => {
    const cached = getStoredUser();
    if (cached?.role === 'superadmin' || cached?.unit === 'all') {
      const saved = localStorage.getItem('active_unit_filter');
      return (saved === 'putra' || saved === 'putri') ? saved : 'all';
    }
    return cached?.unit === 'putri' ? 'putri' : 'putra';
  });
  const [sessionExpired,    setSessionExpired]    = useState(false);
  const [inactivityWarning, setInactivityWarning] = useState(false);

  const lastActivity     = useRef(Date.now());
  const warningShown     = useRef(false);
  const timerRef         = useRef<number | null>(null);
  const warningTimerRef  = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current)        { window.clearTimeout(timerRef.current);        timerRef.current = null; }
    if (warningTimerRef.current) { window.clearTimeout(warningTimerRef.current); warningTimerRef.current = null; }
  }, []);

  const scheduleInactivityCheck = useCallback(() => {
    clearTimers();
    warningShown.current = false;
    setInactivityWarning(false);

    const isRemembered = localStorage.getItem('remember_me') !== 'false';
    if (isRemembered) return; // JWT 7 hari, tidak perlu inactivity logout

    const now = Date.now();
    const timeSinceActivity = now - lastActivity.current;
    const timeToWarning     = INACTIVITY_LIMIT - WARNING_BEFORE - timeSinceActivity;
    const timeToExpiry      = INACTIVITY_LIMIT - timeSinceActivity;

    if (timeToWarning <= 0 && timeToExpiry > 0) { setInactivityWarning(true); warningShown.current = true; }
    if (timeToExpiry  <= 0) { setSessionExpired(true); removeToken(); setUser(null); setRole(null); return; }

    if (timeToWarning > 0) {
      warningTimerRef.current = window.setTimeout(() => {
        if (!warningShown.current) { warningShown.current = true; setInactivityWarning(true); }
      }, timeToWarning);
    }
    timerRef.current = window.setTimeout(() => {
      setSessionExpired(true); removeToken(); setUser(null); setRole(null);
    }, timeToExpiry);
  }, [clearTimers]);

  const resetInactivityTimer = useCallback(() => {
    lastActivity.current = Date.now();
    setSessionExpired(false);
    scheduleInactivityCheck();
  }, [scheduleInactivityCheck]);

  const setUserSession = useCallback((newUser: AuthUser, token: string, rememberMe = true) => {
    setToken(token, rememberMe);
    setStoredUser(newUser, rememberMe);
    setUser(newUser);
    setRole(newUser.role as AuthContextType['role']);
    setLoading(false);
    resetInactivityTimer();
  }, [resetInactivityTimer]);

  const login = useCallback(async (email: string, password: string, rememberMe = true) => {
    const res = await api.login(email, password);
    const u = { ...res.user };
    setUserSession(u, res.token, rememberMe);
    return u;
  }, [setUserSession]);

  // Init: restore session from localStorage/sessionStorage
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    const cached = getStoredUser();
    if (cached) {
      setUser(cached);
      setRole(cached.role);
    }

    // Validate token with server
    api.me()
      .then((profile: AuthUser) => {
        setUser(profile);
        setRole(profile.role as AuthContextType['role']);
        setStoredUser(profile, localStorage.getItem('remember_me') !== 'false');
      })
      .catch(() => {
        const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
        if (!isLocal && !token.startsWith('mock-')) {
          removeToken();
          setUser(null);
          setRole(null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  // Inactivity listener
  useEffect(() => {
    if (!user) return;
    const events: (keyof DocumentEventMap)[] = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    const handler = () => { lastActivity.current = Date.now(); if (inactivityWarning) setInactivityWarning(false); };
    events.forEach(e => document.addEventListener(e, handler, { passive: true }));
    scheduleInactivityCheck();
    return () => { events.forEach(e => document.removeEventListener(e, handler)); clearTimers(); };
  }, [user, scheduleInactivityCheck, clearTimers, inactivityWarning]);

  const isSuperAdmin = role === 'superadmin' || user?.unit === 'all';
  const unit: 'all' | 'putra' | 'putri' = user?.unit || (isSuperAdmin ? 'all' : 'putra');

  const setActiveUnitFilter = useCallback((newFilter: 'all' | 'putra' | 'putri') => {
    if (!isSuperAdmin) {
      setActiveUnitFilterState(unit === 'putri' ? 'putri' : 'putra');
      return;
    }
    setActiveUnitFilterState(newFilter);
    localStorage.setItem('active_unit_filter', newFilter);
  }, [isSuperAdmin, unit]);

  const canAccessUangJajan = unit !== 'putri' && activeUnitFilter !== 'putri';

  const signOut = async () => {
    await api.logout().catch(() => {});
    removeToken();
    localStorage.removeItem('remember_me');
    localStorage.removeItem('last_visited_route');
    localStorage.removeItem('active_unit_filter');
    setUser(null);
    setRole(null);
    setSessionExpired(false);
    clearTimers();
  };

  return (
    <AuthContext.Provider value={{
      user, session: null, loading, role,
      unit, activeUnitFilter, setActiveUnitFilter,
      isSuperAdmin, canAccessUangJajan,
      login, setUserSession, signOut,
      isConfigured: true,
      sessionExpired, inactivityWarning, resetInactivityTimer
    }}>
      <InactivityOverlay expired={sessionExpired} warning={inactivityWarning} onExtend={resetInactivityTimer} onLogout={signOut} />
      {children}
    </AuthContext.Provider>
  );
}

function InactivityOverlay({ expired, warning, onExtend, onLogout }: {
  expired: boolean; warning: boolean; onExtend: () => void; onLogout: () => Promise<void>;
}) {
  if (expired) {
    return (
      <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-xl font-bold">⏱</div>
          <h3 className="text-lg font-bold text-slate-800">Sesi Telah Berakhir</h3>
          <p className="text-sm text-slate-500">Anda telah tidak aktif selama lebih dari 30 menit. Silakan masuk kembali.</p>
          <button onClick={onLogout} className="btn-primary w-full py-2.5">Masuk Kembali</button>
        </div>
      </div>
    );
  }
  if (warning) {
    return (
      <div className="fixed bottom-4 right-4 z-[99999] bg-amber-500 text-white rounded-xl shadow-xl p-4 max-w-xs flex flex-col gap-2 animate-bounce">
        <p className="text-xs font-semibold">⚠️ Anda tidak aktif, sesi akan berakhir dalam 5 menit.</p>
        <button onClick={onExtend} className="bg-white text-amber-700 font-bold text-xs py-1.5 px-3 rounded-lg hover:bg-amber-50 transition-colors">
          Tetap Masuk
        </button>
      </div>
    );
  }
  return null;
}
