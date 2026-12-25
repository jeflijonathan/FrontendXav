import { create } from "zustand";
import type { AuthUserModel } from "@api/auth/model";
import AuthService from "@api/auth/service";
import { getCookie, setCookie, deleteCookie, getJSONCookie, setJSONCookie } from "@utils/cookie";
import LocalStorage from "@utils/localStorage";

interface AuthStore {
  user: AuthUserModel | null;
  activeRole: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isRoleModalOpen: boolean;
  setUser: (user: AuthUserModel | null) => void;
  setActiveRole: (role: string | null) => void;
  setIsRoleModalOpen: (open: boolean) => void;
  setLoginSuccess: (user: AuthUserModel) => void;
  updateUser: (partial: Partial<AuthUserModel>) => void;
  logout: (navigate?: (path: string) => void) => Promise<void>;
  initAuth: () => Promise<void>;
}

const authService = new AuthService();

export function getLoginPathByRole(
  activeRole?: string | null,
  user?: AuthUserModel | null
): string {
  const candidates: string[] = [];
  if (activeRole) candidates.push(String(activeRole).toLowerCase().trim());
  if (user?.active_role) candidates.push(String(user.active_role).toLowerCase().trim());
  if (Array.isArray(user?.roles)) {
    for (const r of user.roles) {
      const name = typeof r === "string" ? r : r?.name;
      if (name) candidates.push(String(name).toLowerCase().trim());
    }
  }

  if (candidates.some((r) => r === "orang_tua" || r === "parent")) {
    return "/login/orang-tua";
  }
  if (candidates.some((r) => r === "pembimbing_iduka" || r === "pembimbing_pkl")) {
    return "/login/pkl";
  }
  if (candidates.some((r) => r === "siswa" || r === "student" || r === "pengurus_kelas")) {
    return "/login/siswa";
  }
  if (candidates.length > 0) {
    return "/login/pegawai";
  }
  return getCookie("last_login_path") || "/login/pegawai";
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: getJSONCookie<AuthUserModel>("user") || null,
  activeRole: getCookie("active_role") || null,
  isAuthenticated: Boolean(
    getCookie("access_token") || getCookie("accessToken")
  ),
  isLoading: true,
  isRoleModalOpen: false,

  setUser: (user) => {
    if (user) {
      setJSONCookie("user", user, { maxAge: 7 * 24 * 3600 });
      setCookie("last_login_path", getLoginPathByRole(get().activeRole, user), {
        maxAge: 30 * 24 * 3600,
      });
    } else {
      deleteCookie("user");
    }
    // Pastikan tidak ada duplikasi data di localStorage
    LocalStorage().removeItem("user");
    set({ user, isAuthenticated: Boolean(user) });
  },

  setActiveRole: (role) => {
    if (role) {
      setCookie("active_role", role, { maxAge: 7 * 24 * 3600 });
      setCookie("last_login_path", getLoginPathByRole(role, get().user), {
        maxAge: 30 * 24 * 3600,
      });
    } else {
      deleteCookie("active_role");
    }
    LocalStorage().removeItem("active_role");
    set({ activeRole: role });
  },

  setIsRoleModalOpen: (open) => set({ isRoleModalOpen: open }),

  updateUser: (partial) => {
    const current = get().user;
    if (current) {
      const updated = { ...current, ...partial };
      setJSONCookie("user", updated, { maxAge: 7 * 24 * 3600 });
      LocalStorage().removeItem("user");
      set({ user: updated });
    }
  },

  setLoginSuccess: (user) => {
    setJSONCookie("user", user, { maxAge: 7 * 24 * 3600 });
    setCookie("last_login_path", getLoginPathByRole(null, user), {
      maxAge: 30 * 24 * 3600,
    });
    deleteCookie("active_role");
    LocalStorage().removeItem("user");
    LocalStorage().removeItem("active_role");

    set({
      user,
      isAuthenticated: true,
      activeRole: null,        // Selalu null → dialog pilih role wajib muncul
      isRoleModalOpen: true,   // Buka dialog pilih role segera
    });
  },

  logout: async (navigate) => {
    const targetLoginPath = getLoginPathByRole(get().activeRole, get().user);
    setCookie("last_login_path", targetLoginPath, { maxAge: 30 * 24 * 3600 });
    set({ isLoading: true });
    await authService.logout({
      onSuccess: () => {
        set({
          user: null,
          activeRole: null,
          isAuthenticated: false,
          isLoading: false,
          isRoleModalOpen: false,
        });
        if (navigate) {
          navigate(targetLoginPath);
        }
      },
      onError: () => {
        set({
          user: null,
          activeRole: null,
          isAuthenticated: false,
          isLoading: false,
          isRoleModalOpen: false,
        });
        if (navigate) {
          navigate(targetLoginPath);
        }
      },
    });
  },

  initAuth: async () => {
    const hasToken = Boolean(
      getCookie("access_token") || getCookie("accessToken")
    );
    if (!hasToken) {
      set({ isLoading: false, isAuthenticated: false, user: null, activeRole: null });
      return;
    }

    await authService.getMe({
      onSuccess: (userData) => {
        const storedRole =
          getCookie("active_role") ||
          userData.active_role ||
          (userData.roles.length === 1 ? userData.roles[0].name : null);

        set({
          user: userData,
          activeRole: storedRole,
          isAuthenticated: true,
          isLoading: false,
          isRoleModalOpen: !storedRole,
        });
      },
      onError: () => {
        set({
          user: null,
          activeRole: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },
    });
  },
}));

export default useAuthStore;
