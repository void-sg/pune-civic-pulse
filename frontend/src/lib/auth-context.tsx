"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type RoleType = "citizen" | "field_worker" | "department_admin" | "super_admin";

export interface AuthUser {
  user_id: string;
  full_name: string;
  email: string;
  role: RoleType;
  department_name?: string;
  ward_name?: string;
}

export const DEMO_PROFILES: Record<RoleType, AuthUser> = {
  citizen: {
    user_id: "demo-citizen-id",
    full_name: "Aarav Sharma",
    email: "citizen@pune.gov",
    role: "citizen",
    ward_name: "Shivajinagar - Ghole Road",
  },
  field_worker: {
    user_id: "demo-worker-id",
    full_name: "Ramesh Shinde (Junior Engineer)",
    email: "fieldworker@pune.gov",
    role: "field_worker",
    department_name: "Roads & Pavements Department",
    ward_name: "Shivajinagar - Ghole Road",
  },
  department_admin: {
    user_id: "demo-admin-id",
    full_name: "Kavita Deshmukh (Dept Head)",
    email: "admin.roads@pune.gov",
    role: "department_admin",
    department_name: "Roads & Pavements Department",
  },
  super_admin: {
    user_id: "demo-super-id",
    full_name: "PMC Municipal Commissioner",
    email: "superadmin@pune.gov",
    role: "super_admin",
  },
};

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loginAs: (role: RoleType) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loginAs: () => {},
  logout: () => {},
  isAuthenticated: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(DEMO_PROFILES.citizen);
  const [token, setToken] = useState<string | null>("mock-demo-token");

  useEffect(() => {
    const saved = localStorage.getItem("cep_active_role");
    if (saved && saved in DEMO_PROFILES) {
      setUser(DEMO_PROFILES[saved as RoleType]);
    }
  }, []);

  const loginAs = (role: RoleType) => {
    const profile = DEMO_PROFILES[role];
    setUser(profile);
    setToken(`demo-token-${role}`);
    localStorage.setItem("cep_active_role", role);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("cep_active_role");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loginAs,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
