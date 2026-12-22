import React from "react";
import Link from "next/link";
import { Users, Building2, Wrench, Shield, CheckCircle2 } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#08274a] text-white pt-16 pb-12 border-t border-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 3-Card Value Proposition Grid (FixMyStreet Style in Shades of Blue) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          
          {/* Card 1: For Citizens */}
          <div className="bg-[#0c3d6f] rounded-2xl p-6 border border-blue-800/80 shadow-md flex flex-col justify-between hover:border-blue-500 transition-colors">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">For Citizens</h3>
              <p className="text-sm text-blue-200 leading-relaxed mb-6">
                Pin potholes, garbage, or broken lights on the Pune map in seconds. Track repair progress with package-style SLA timers and vote on local neighborhood schemes.
              </p>
            </div>
            <Link
              href="/report"
              className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-500 text-white transition-all shadow"
            >
              Report an Issue Now
            </Link>
          </div>

          {/* Card 2: For Councils & Wards */}
          <div className="bg-[#0c3d6f] rounded-2xl p-6 border border-blue-800/80 shadow-md flex flex-col justify-between hover:border-blue-500 transition-colors">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">For PMC Ward Offices</h3>
              <p className="text-sm text-blue-200 leading-relaxed mb-6">
                PostGIS automatically assigns complaints to the correct administrative ward (Kothrud, Shivajinagar, Baner, Kasba Peth). Triage tickets and track departmental SLA compliance.
              </p>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl font-semibold text-sm bg-slate-800 hover:bg-slate-700 text-blue-100 border border-blue-700 transition-all shadow"
            >
              Access Ward Dashboard
            </Link>
          </div>

          {/* Card 3: For Field Workers */}
          <div className="bg-[#0c3d6f] rounded-2xl p-6 border border-blue-800/80 shadow-md flex flex-col justify-between hover:border-blue-500 transition-colors">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center mb-4">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">For Field Workers</h3>
              <p className="text-sm text-blue-200 leading-relaxed mb-6">
                Receive prioritized tasks on your route. Upload proof-of-work photos verified within 100 meters via GPS coordinates to guarantee transparent closure.
              </p>
            </div>
            <Link
              href="/issues"
              className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl font-semibold text-sm bg-slate-800 hover:bg-slate-700 text-blue-100 border border-blue-700 transition-all shadow"
            >
              View Active Tasks
            </Link>
          </div>

        </div>

        {/* Bottom Details */}
        <div className="border-t border-blue-900/80 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-blue-300 gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-400" />
            <span>Pune Civic Pulse &bull; Municipal Corporation Smart Governance Initiative</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/issues" className="hover:text-white transition-colors">All Reports</Link>
            <Link href="/polls" className="hover:text-white transition-colors">Public Polls</Link>
            <Link href="/proposals" className="hover:text-white transition-colors">Proposals</Link>
            <Link href="/admin" className="hover:text-white transition-colors">Admin Portal</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
