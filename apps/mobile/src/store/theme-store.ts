import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Scheme = 'light' | 'dark';

interface ThemeState {
  scheme: Scheme;
  hasHydrated: boolean;
  setScheme: (scheme: Scheme) => void;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      scheme: 'light',
      hasHydrated: false,
      setScheme: (scheme) => set({ scheme }),
      toggle: () => set({ scheme: get().scheme === 'dark' ? 'light' : 'dark' }),
    }),
    {
      name: 'austa-theme',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ scheme: state.scheme }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hasHydrated = true;
      },
    },
  ),
);
