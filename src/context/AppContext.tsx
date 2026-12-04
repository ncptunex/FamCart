import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Family, Member } from '../types/database';

type AppStatus = 'loading' | 'unauthenticated' | 'onboarding' | 'ready';

type AppState = {
  status: AppStatus;
  session: Session | null;
  family: Family | null;
  members: Member[] | null;
  refreshFamily: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

async function loadFamilyData(userId: string): Promise<{ family: Family | null; members: Member[] | null }> {
  const { data: memberRow, error: memberError } = await supabase
    .from('members')
    .select('family_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (memberError) throw memberError;
  if (!memberRow) return { family: null, members: null };

  const familyId = memberRow.family_id;

  const [familyResult, membersResult] = await Promise.all([
    supabase.from('families').select('*').eq('id', familyId).maybeSingle(),
    supabase
      .from('members')
      .select('id, family_id, user_id, role, joined_at')
      .eq('family_id', familyId)
      .order('joined_at', { ascending: true }),
  ]);

  if (familyResult.error) throw familyResult.error;
  if (membersResult.error) throw membersResult.error;

  const members = (membersResult.data ?? []) as Member[];

  // Attach each member's profile email so the dashboard shows readable labels.
  if (members.length > 0) {
    const { data: profileRows, error: profileError } = await supabase
      .from('profiles')
      .select('user_id, email')
      .in('user_id', members.map((m) => m.user_id));
    if (!profileError && profileRows) {
      const emailByUser = new Map(profileRows.map((p: { user_id: string; email: string | null }) => [p.user_id, p.email]));
      for (const m of members) {
        m.email = emailByUser.get(m.user_id) ?? null;
      }
    }
  }

  return { family: (familyResult.data as Family) ?? null, members };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AppStatus>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<Member[] | null>(null);

  const refreshFamily = useCallback(async () => {
    const current = await supabase.auth.getSession();
    const s = current.data.session;
    setSession(s);
    if (!s) {
      setFamily(null);
      setMembers(null);
      setStatus('unauthenticated');
      return;
    }
    try {
      const data = await loadFamilyData(s.user.id);
      setFamily(data.family);
      setMembers(data.members);
      setStatus(data.family ? 'ready' : 'onboarding');
    } catch (err) {
      console.error('Failed to load family data', err);
      // Data failed to load, but the session is valid — treat as onboarding
      // so the user isn't locked out; the onboarding page will show the error.
      setStatus('onboarding');
    }
  }, []);

  useEffect(() => {
    void refreshFamily();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (newSession) {
        void refreshFamily();
      } else {
        setSession(null);
        setFamily(null);
        setMembers(null);
        setStatus('unauthenticated');
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [refreshFamily]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setFamily(null);
    setMembers(null);
    setStatus('unauthenticated');
  }, []);

  return (
    <AppContext.Provider value={{ status, session, family, members, refreshFamily, signOut }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
