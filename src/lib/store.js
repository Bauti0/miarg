"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { transitionView } from "./viewTransition";

export const useSession = create(
  persist(
    (set, get) => ({
      view: "login",
      user: null,
      isLoading: false,
      error: null,
      _hasHydrated: false,
      setView: (view, options) => transitionView(get().view, view, options, () => set({ view, error: null })),
      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error, isLoading: false }),
      logout: (options) =>
        transitionView(get().view, "login", options, () => set({ view: "login", user: null, error: null })),
      setHasHydrated: (_hasHydrated) => set({ _hasHydrated }),
      updateDni: (patch) =>
        set((state) => ({
          user: state.user
            ? { ...state.user, dni: state.user.dni ? { ...state.user.dni, ...patch } : patch }
            : null,
        })),
      menuOpen: false,
      setMenuOpen: (menuOpen) => set({ menuOpen }),
    }),
    {
      name: "mi-argentina-session",
      version: 3,
      migrate: (persisted) => {
        const view = persisted.view === "install-guide" ? "home" : (persisted.view ?? "login");
        return persisted.user
          ? {
              view,
              user: {
                ...persisted.user,
                dni: persisted.user.dni ? { ...persisted.user.dni, foto: null, firma: null } : null,
              },
            }
          : { view, user: null };
      },
      partialize: (state) => ({
        view: state.view === "install-guide" ? "home" : state.view,
        user: state.user
          ? {
              ...state.user,
              dni: state.user.dni ? { ...state.user.dni, foto: null, firma: null } : null,
            }
          : null,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
