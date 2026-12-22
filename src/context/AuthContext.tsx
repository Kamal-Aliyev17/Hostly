import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type UserRole = 'guest' | 'host';
export type VerificationStatus = 'verified' | 'pending';

export interface AuthUser {
  id: string;
  fullName: string;
  contact: string;
  role: UserRole;
  verificationStatus: VerificationStatus;
  passportNumber: string;
  documentName?: string;
  avatar?: string;
}

interface StoredAccount {
  id: string;
  fullName: string;
  contact: string;
  role: UserRole;
  verificationStatus: VerificationStatus;
  passportNumber: string;
  documentName?: string;
  avatar?: string;
  passCheck: string;
}

interface RegisterPayload {
  fullName: string;
  contact: string;
  password: string;
  role: UserRole;
  passportNumber: string;
  documentName: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (contact: string, password: string, preferredRole?: UserRole) => { ok: boolean; user: AuthUser };
  register: (payload: RegisterPayload) => AuthUser;
  demoLogin: (role: UserRole) => AuthUser;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const LEGACY_SESSION_KEY = 'hostly-auth-session';
const LEGACY_ACCOUNTS_KEY = 'hostly-demo-accounts';
const SESSION_KEY = 'hostly-auth-session_v2';
const ACCOUNTS_KEY = 'hostly-demo-accounts_v2';

function purgeLegacyAuthStorage() {
  try {
    localStorage.removeItem(LEGACY_SESSION_KEY);
    localStorage.removeItem(LEGACY_ACCOUNTS_KEY);
  } catch {
    // ignore storage errors
  }
}

// Lightweight client-side fingerprint for demo login matching (not a production password store)
function demoFingerprint(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash) ^ input.charCodeAt(i);
  }
  return `demo_${(hash >>> 0).toString(36)}`;
}

function generateDemoPassport(): string {
  const num = Math.floor(1000000 + Math.random() * 8999999);
  return `AZE ${num}`;
}

function deriveDisplayName(rawContact: string, role: UserRole): string {
  const cleaned = rawContact.trim();
  if (!cleaned) return role === 'host' ? 'Demo Host' : 'Guest';
  const base = cleaned.includes('@') ? cleaned.split('@')[0] : cleaned;
  const words = base
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const hasLetters = /[a-zA-Z\u00C0-\u024F\u0400-\u04FF]/.test(base);
  if (words.length === 0 || !hasLetters) {
    return role === 'host' ? 'Demo Host' : 'Guest';
  }
  return words
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const SEED_ACCOUNTS: StoredAccount[] = [
  {
    id: 'demo-guest-1',
    fullName: 'David Novak',
    contact: 'guest@hostly.az',
    role: 'guest',
    verificationStatus: 'verified',
    passportNumber: 'AZE 4829104',
    documentName: 'passport_david.jpg',
    avatar: 'https://i.pravatar.cc/150?img=33',
    passCheck: demoFingerprint('demo123'),
  },
  {
    id: 'demo-host-1',
    fullName: 'Samira Mammadova',
    contact: 'host@hostly.az',
    role: 'host',
    verificationStatus: 'verified',
    passportNumber: 'AZE 9051723',
    documentName: 'id_card_samira.jpg',
    avatar: 'https://i.pravatar.cc/150?img=47',
    passCheck: demoFingerprint('demo123'),
  },
];

function readStoredSession(): AuthUser | null {
  purgeLegacyAuthStorage();
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function readStoredAccounts(): StoredAccount[] {
  purgeLegacyAuthStorage();
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return SEED_ACCOUNTS;
    const parsed = JSON.parse(raw) as StoredAccount[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_ACCOUNTS;
  } catch {
    return SEED_ACCOUNTS;
  }
}

function toAuthUser(acc: StoredAccount): AuthUser {
  return {
    id: acc.id,
    fullName: acc.fullName,
    contact: acc.contact,
    role: acc.role,
    verificationStatus: acc.verificationStatus,
    passportNumber: acc.passportNumber,
    documentName: acc.documentName,
    avatar: acc.avatar,
  };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(readStoredSession);
  const [accounts, setAccounts] = useState<StoredAccount[]>(readStoredAccounts);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore storage quota errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // ignore storage quota errors
    }
  }, [accounts]);

  const login = useCallback(
    (contact: string, password: string, preferredRole?: UserRole): { ok: boolean; user: AuthUser } => {
      const normalized = contact.trim().toLowerCase();
      const existing = normalized
        ? accounts.find(
            (a) =>
              a.contact.trim().toLowerCase() === normalized ||
              a.fullName.trim().toLowerCase() === normalized
          )
        : undefined;

      if (existing) {
        const nextRole = preferredRole ?? existing.role;
        const updatedAcc: StoredAccount = { ...existing, role: nextRole };
        if (nextRole !== existing.role) {
          setAccounts((prev) => prev.map((a) => (a.id === existing.id ? updatedAcc : a)));
        }
        const nextUser = toAuthUser(updatedAcc);
        setUser(nextUser);
        return { ok: true, user: nextUser };
      }

      const role: UserRole = preferredRole ?? 'guest';
      const displayName = deriveDisplayName(contact, role);
      const storedContact = contact.trim() || `${displayName.toLowerCase().replace(/\s+/g, '.')}@example.com`;
      const instantAccount: StoredAccount = {
        id: `demo-user-${Date.now()}`,
        fullName: displayName,
        contact: storedContact,
        role,
        verificationStatus: 'verified',
        passportNumber: generateDemoPassport(),
        documentName: 'sample_id_card.png',
        passCheck: demoFingerprint(password || 'demo'),
      };
      setAccounts((prev) => [instantAccount, ...prev]);
      const nextUser = toAuthUser(instantAccount);
      setUser(nextUser);
      return { ok: true, user: nextUser };
    },
    [accounts]
  );

  const register = useCallback((payload: RegisterPayload): AuthUser => {
    const cleanName = payload.fullName.trim() || (payload.role === 'host' ? 'Demo Host' : 'Guest');
    const cleanContact =
      payload.contact.trim() || `${cleanName.toLowerCase().replace(/\s+/g, '.')}@example.com`;
    const cleanPassport = payload.passportNumber.trim().toUpperCase() || generateDemoPassport();
    const newAccount: StoredAccount = {
      id: `user-${Date.now()}`,
      fullName: cleanName,
      contact: cleanContact,
      role: payload.role,
      verificationStatus: 'verified',
      passportNumber: cleanPassport,
      documentName: payload.documentName || 'sample_id_card.png',
      passCheck: demoFingerprint(payload.password || 'demo'),
    };
    setAccounts((prev) => [
      newAccount,
      ...prev.filter((a) => a.contact.toLowerCase() !== newAccount.contact.toLowerCase()),
    ]);
    const authUser = toAuthUser(newAccount);
    setUser(authUser);
    return authUser;
  }, []);

  const demoLogin = useCallback((role: UserRole): AuthUser => {
    const seed = role === 'host' ? SEED_ACCOUNTS[1] : SEED_ACCOUNTS[0];
    const demoUser = toAuthUser(seed);
    setUser(demoUser);
    return demoUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const switchRole = useCallback((role: UserRole) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated: AuthUser = { ...prev, role };
      setAccounts((accs) => accs.map((a) => (a.id === prev.id ? { ...a, role } : a)));
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({ user, login, register, demoLogin, logout, switchRole }),
    [user, login, register, demoLogin, logout, switchRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
