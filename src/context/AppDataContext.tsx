import { createContext, useContext, type ReactNode } from 'react';
import { usePersistedState } from '@hook-sdk/sdk';

/**
 * Domain state context skeleton.
 *
 * G43/G118: every domain `useState` should be `usePersistedState` unless
 * declared volatile-by-design in business-rules.md §5. The Phase F
 * reviewer flags any `useState` in *Context.tsx that mutates async data
 * but doesn't persist.
 *
 * Add slices here as the product grows. Each persisted slice uses a
 * snake_case key (G46) — UPPER/camelCase keys break backend regex.
 */

type Profile = {
  name: string;
  // extend as needed
} | null;

type Preferences = {
  notificationsEnabled: boolean;
};

const DEFAULT_PREFERENCES: Preferences = {
  notificationsEnabled: false,
};

interface AppDataValue {
  profile: Profile;
  setProfile: (p: Profile) => void;
  preferences: Preferences;
  setPreferences: (p: Preferences | ((prev: Preferences) => Preferences)) => void;
}

const AppDataContext = createContext<AppDataValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = usePersistedState<Profile>('profile', null);
  const [preferences, setPreferences] = usePersistedState<Preferences>(
    'preferences',
    DEFAULT_PREFERENCES
  );

  return (
    <AppDataContext.Provider value={{ profile, setProfile, preferences, setPreferences }}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be inside <AppDataProvider>');
  return ctx;
}
