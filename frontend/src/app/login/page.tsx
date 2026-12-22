"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MapPin, Shield, Lock, Mail, ArrowRight, UserCheck } from "lucide-react";
import { useAuth, RoleType, DEMO_PROFILES } from "@/lib/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { loginAs } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      loginAs("citizen");
      router.push("/");
    }, 500);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      loginAs("citizen");
      router.push("/");
    }, 500);
  };

  const handleDemoLogin = (role: RoleType) => {
    loginAs(role);
    if (role === "super_admin" || role === "department_admin") {
      router.push("/admin");
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="max-w-md w-full">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 text-white shadow-lg mb-4">
            <MapPin className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-[#08274a] tracking-tight">
            Pune Civic Pulse
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pune Municipal Corporation Two-Way Governance Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
          
          {/* Google OAuth Button */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm shadow-sm flex items-center justify-center gap-3 transition-all hover:scale-[1.01]"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full"></div>
            <span className="bg-white px-3 text-xs text-slate-400 font-semibold uppercase">Or Email</span>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleCustomLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@pune.gov or personal email"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow transition-all"
            >
              Sign In
            </button>
          </form>

          {/* PRE-SEEDED DEMO ACCOUNTS 1-CLICK SELECTOR */}
          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-black uppercase tracking-wider text-[#08274a] mb-2 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>1-Click Demo Accounts (Instant Test)</span>
            </div>
            <p className="text-[11px] text-slate-500 mb-3">
              Click any role to test verification workflows, photo proof, or admin scorecards immediately:
            </p>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin("citizen")}
                className="w-full p-2.5 text-left rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-blue-900">Aarav Sharma (Citizen)</div>
                  <div className="text-[11px] text-blue-700">citizen@pune.gov</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-200 text-blue-800">Login</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("field_worker")}
                className="w-full p-2.5 text-left rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-emerald-900">Ramesh Shinde (Roads Field Worker)</div>
                  <div className="text-[11px] text-emerald-700">fieldworker@pune.gov (Has 100m proof access)</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-200 text-emerald-800">Login</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("department_admin")}
                className="w-full p-2.5 text-left rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-purple-900">Kavita Deshmukh (Roads Dept Head)</div>
                  <div className="text-[11px] text-purple-700">admin.roads@pune.gov (Triages tickets)</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-200 text-purple-800">Login</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("super_admin")}
                className="w-full p-2.5 text-left rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-amber-900">PMC Commissioner (Super Admin)</div>
                  <div className="text-[11px] text-amber-700">superadmin@pune.gov (City Scorecard &amp; Invites)</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-800">Login</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
