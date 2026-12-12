"use client";

import { create } from "zustand";
import { User } from "@/types/user";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  hydrated: boolean;
  setAuth: (user: User, accessToken: string) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  hydrated: false,
  setAuth: (user, accessToken) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ajp_token", accessToken);
      localStorage.setItem("ajp_user", JSON.stringify(user));
    }
    set({ user, accessToken, hydrated: true });
  },
  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ajp_token");
      localStorage.removeItem("ajp_user");
    }
    set({ user: null, accessToken: null, hydrated: true });
  },
  hydrate: () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("ajp_token");
    const rawUser = localStorage.getItem("ajp_user");
    try {
      const user = rawUser ? (JSON.parse(rawUser) as User) : null;
      set({ user, accessToken: token, hydrated: true });
    } catch {
      set({ user: null, accessToken: null, hydrated: true });
    }
  },
}));
