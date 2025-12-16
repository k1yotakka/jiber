import { create } from "zustand";
import { persist } from "zustand/middleware";

export type User = {
  id: string;
  username: string;
  email: string;
};

type AuthState = {
  token: string | null;
  user: User | null;
  hasHydrated: boolean;

  setAuth: (token: string, user: User) => void;
  logout: () => void;
  setHasHydrated: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      hasHydrated: false,

      setAuth: (token, user) =>
        set({
          token,
          user,
        }),

      logout: () =>
        set({
          token: null,
          user: null,
        }),

      setHasHydrated: () =>
        set({
          hasHydrated: true,
        }),
    }),
    {
      name: "auth-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated();
      },
    }
  )
);
