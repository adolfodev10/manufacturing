import { queryClient } from "@/query-provider";
import { create } from "zustand";
import { api } from "../api/axios";
import Cookies from "js-cookie";
import type { User } from "@/lib/types";

const TOKEN_COOKIE = "authManufacturing-token";
const USER_COOKIE = "authManufacturing-user";
const COOKIES_EXPIRE_DAYS = 1;

type AuthState = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateAvatar: (avatar: string | null) => void;
  setAvatar: (avatar: string | null) => Promise<void>;
};

const readCookieUser = (): User | null => {
  try {
    const raw = Cookies.get(USER_COOKIE);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

const setUserCookie = (user: User | null) => {
  if (!user) {
    Cookies.remove(USER_COOKIE);
    return;
  }
  const { avatar, ...userWithoutAvatar } = user;

  Cookies.set(USER_COOKIE, JSON.stringify(userWithoutAvatar), {
    expires: COOKIES_EXPIRE_DAYS,
    sameSite: "lax",
  });
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: readCookieUser(),
  token: Cookies.get(TOKEN_COOKIE) || null,
  isAuthenticated: !!Cookies.get(TOKEN_COOKIE),

  login: (user, token) => {
    Cookies.set(TOKEN_COOKIE, token, {
      expires: COOKIES_EXPIRE_DAYS,
      sameSite: "lax",
    });
    setUserCookie(user);
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    Cookies.remove(TOKEN_COOKIE);
    Cookies.remove(USER_COOKIE);
    Cookies.remove("manufacturing-token");
    Cookies.remove("manufacturing-role");
    setUserCookie(null);
    set({ user: null, token: null, isAuthenticated: false });
    queryClient.clear();
  },

  updateAvatar: (avatar) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, avatar };
    setUserCookie(updated);
    set({ user: updated });
  },

  setAvatar: async (avatar) => {
    await api.patch("/auth/avatar", { avatar });
    get().updateAvatar(avatar);
    queryClient.invalidateQueries({ queryKey: ["user-info"] });
  },
}));