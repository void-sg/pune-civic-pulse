"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  MapPin, 
  PlusCircle, 
  ListFilter, 
  Vote, 
  Lightbulb, 
  ShieldCheck, 
  User, 
  Menu, 
  X,
  ChevronDown,
  Database,
  Wrench,
  Building2
} from "lucide-react";
import { useAuth, RoleType } from "@/lib/auth-context";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loginAs } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const navLinks = [
    { href: "/report", label: "Report Issue", icon: PlusCircle, highlight: true },
    { href: "/citizen", label: "🧑 Citizen Hub", icon: User },
    { href: "/worker", label: "👷 Field Worker", icon: Wrench },
    { href: "/municipal", label: "🏢 Ward Office", icon: Building2 },
    { href: "/database", label: "🗄️ Database", icon: Database },
    { href: "/issues", label: "All Reports", icon: ListFilter },
  ];

  const roleLabels: Record<RoleType, { title: string; color: string; route: string }> = {
    citizen: { title: "Citizen", color: "bg-blue-100 text-blue-800 border-blue-300", route: "/citizen" },
    field_worker: { title: "Field Worker", color: "bg-emerald-100 text-emerald-800 border-emerald-300", route: "/worker" },
    department_admin: { title: "Dept Admin", color: "bg-purple-100 text-purple-800 border-purple-300", route: "/municipal" },
    super_admin: { title: "Super Admin", color: "bg-amber-100 text-amber-800 border-amber-300", route: "/admin" },
  };

  return (
    <header className="sticky top-0 z-50 bg-[#08274a] text-white shadow-md border-b border-blue-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Pune Branding */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow group-hover:bg-blue-500 transition-colors">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="font-extrabold text-lg sm:text-xl tracking-tight text-white flex items-center gap-2">
                Pune Civic Pulse
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-500/30 text-blue-200 border border-blue-400/40">
                  PMC
                </span>
              </div>
              <div className="text-xs text-blue-200 hidden sm:block">
                Two-Way Civic Engagement & Governance
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              if (link.highlight) {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow transition-all hover:scale-[1.02] mr-1"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{link.label}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-blue-800 text-white font-bold"
                      : "text-blue-100 hover:bg-blue-900/80 hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right side: Role Switcher & Sign In */}
          <div className="hidden md:flex items-center gap-2">
            {/* Quick Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-900/80 hover:bg-blue-800 border border-blue-700 text-blue-100 transition-colors"
                title="Switch active user role"
              >
                <User className="w-3.5 h-3.5" />
                <span>Role: {user ? roleLabels[user.role].title : "Guest"}</span>
                <ChevronDown className="w-3 h-3 text-blue-300" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white shadow-2xl py-2 border border-slate-200 text-slate-800 z-50">
                  <div className="px-3 py-1.5 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Interactive Persona Switcher
                  </div>
                  {(["citizen", "field_worker", "department_admin", "super_admin"] as RoleType[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        loginAs(r);
                        setRoleDropdownOpen(false);
                        router.push(roleLabels[r].route);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-blue-50 transition-colors ${
                        user?.role === r ? "font-bold text-blue-700 bg-blue-50/50" : "text-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{roleLabels[r].title}</span>
                        <span className="text-[10px] text-slate-400 font-normal font-mono">({roleLabels[r].route})</span>
                      </div>
                      {user?.role === r && <span className="text-blue-600 font-bold">✓ Active</span>}
                    </button>
                  ))}
                  <div className="border-t border-slate-100 mt-1 pt-1.5 px-3 py-1 text-[11px] text-slate-400 leading-tight">
                    Switching roles automatically redirects you to that persona&apos;s tailored dashboard.
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/login"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-blue-400/40 hover:bg-blue-800 text-blue-100 transition-colors"
            >
              Sign In
            </Link>
          </div>

          {/* Mobile hamburger menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-blue-200 hover:text-white hover:bg-blue-900"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#07213e] border-t border-blue-900 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-blue-800"
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
          
          <div className="pt-2 border-t border-blue-900/80">
            <div className="text-xs font-semibold text-blue-300 px-3 py-1">Switch Persona Dashboard:</div>
            <div className="grid grid-cols-2 gap-1.5 px-3 pt-1">
              {(["citizen", "field_worker", "department_admin", "super_admin"] as RoleType[]).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    loginAs(r);
                    setMobileMenuOpen(false);
                    router.push(roleLabels[r].route);
                  }}
                  className={`text-left px-2.5 py-1.5 rounded text-xs font-medium border ${
                    user?.role === r 
                      ? "bg-blue-600 text-white border-blue-400 font-bold" 
                      : "bg-blue-950/60 text-blue-200 border-blue-800"
                  }`}
                >
                  {roleLabels[r].title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
