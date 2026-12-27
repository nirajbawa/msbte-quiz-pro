"use client";
import { create } from "zustand";

const STORAGE_KEY = "reset_password_token";

const useResetPasswordStore = create((set) => ({
  token: "",
  setToken: (data: string) => {
    if (typeof window !== "undefined") {
      if (data) {
        sessionStorage.setItem(STORAGE_KEY, data);
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    }
    set({ token: data });
  },
  hydrateToken: () => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem(STORAGE_KEY) || "";
      if (saved) {
        set({ token: saved });
      }
      return saved;
    }
    return "";
  },
}));

export default useResetPasswordStore;
