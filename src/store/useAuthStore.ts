"use client";

import type { AuthUser } from "@/types/auth";
import { create } from "zustand";

const TOKEN_KEY = "fillnova_auth_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  hydrated: boolean;
  setSession: (token: string, user: AuthUser) => void;
  setUser: (user: AuthUser | null) => void;
  clearSession: () => void;
  markHydrated: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,
  setSession: (token, user) => {
    setStoredToken(token);
    set({ token, user, hydrated: true });
  },
  setUser: (user) => set({ user, hydrated: true }),
  clearSession: () => {
    setStoredToken(null);
    set({ token: null, user: null, hydrated: true });
  },
  markHydrated: () => set({ hydrated: true }),
}));
