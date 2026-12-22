"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Camera, 
  MapPin, 
  Navigation, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Building,
  Vote,
  Lightbulb,
  Search
} from "lucide-react";
import { fetchIssues, Issue, FALLBACK_ISSUES } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();
  const [searchArea, setSearchArea] = useState("");
  const [issues, setIssues] = useState<Issue[]>(FALLBACK_ISSUES);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    fetchIssues().then(setIssues);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchArea.trim()) {
      router.push(`/report?area=${encodeURIComponent(searchArea.trim())}`);
    } else {
      router.push("/report");
    }
  };

  const handleUseCurrentLocation = () => {
    setLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocating(false);
          router.push(`/report?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`);
        },
        () => {
          setLocating(false);
          // Default to Pune center (FC Road/Shivajinagar: 18.5284, 73.8425)
          router.push(`/report?lat=18.5284&lng=73.8425`);
        }
      );
    } else {
      setLocating(false);
      router.push(`/report?lat=18.5284&lng=73.8425`);
    }
  };

  return (
    <div className="w-full">
      
      {/* HERO SECTION - Inspired by FixMyStreet layout, styled in rich Civic Navy & Blue */}
      <section className="bg-gradient-to-b from-[#08274a] via-[#0c3d6f] to-[#0a2f58] text-white py-14 md:py-20 px-4 sm:px-6 lg:px-8 border-b border-blue-900 shadow-xl">
        <div className="max-w-5xl mx-auto">
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-xs font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Pune Municipal Corporation (PMC) Citizen Redressal Portal
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight mb-4">
            Report, view, or discuss local problems
          </h1>
          <p className="text-base sm:text-xl text-blue-100/90 mb-10 max-w-3xl font-medium">
            (like potholes, overflowing garbage, broken paving slabs, or street lighting across Pune)
          </p>

          {/* DUAL INPUT CONTROLS (FixMyStreet Style) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/10 p-4 sm:p-6 rounded-2xl backdrop-blur-md border border-white/15 shadow-2xl mb-6">
            
            {/* Input Option 1: Area / Landmark Search */}
            <div>
              <label htmlFor="area-search" className="block text-sm font-semibold text-white mb-2">
                Enter a nearby Pune area, street name, or landmark:
              </label>
              <div className="text-xs text-blue-200 mb-2">
                e.g. &apos;FC Road&apos;, &apos;Kothrud Stand&apos;, &apos;Baner High St&apos;, &apos;Kasba Peth&apos;
              </div>
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="area-search"
                    type="text"
                    value={searchArea}
                    onChange={(e) => setSearchArea(e.target.value)}
                    placeholder="Search area in Pune..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-slate-900 text-sm font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none shadow-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm transition-all shadow-md hover:shadow-lg flex items-center gap-1.5"
                >
                  <span>Go</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Input Option 2: Start with Photo */}
            <div className="flex flex-col justify-between">
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Or start a report directly with a photo:
                </label>
                <div className="text-xs text-blue-200 mb-2">
                  Take a photo of the pothole or trash to auto-extract GPS coordinates
                </div>
              </div>
              <Link
                href="/report?mode=photo"
                className="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-xl bg-white/90 hover:bg-white text-slate-900 font-bold text-sm transition-all shadow border border-white hover:scale-[1.01]"
              >
                <Camera className="w-5 h-5 text-blue-700" />
                <span>Upload or Snap Photo</span>
              </Link>
            </div>

          </div>

          {/* Quick GPS Button */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-all backdrop-blur"
            >
              <Navigation className={`w-4 h-4 ${locating ? "animate-spin" : ""}`} />
              <span>{locating ? "Detecting GPS..." : "📍 Use my current location"}</span>
            </button>
            <span className="text-xs text-blue-200">
              Auto-detects your PMC Ward (Shivajinagar, Kothrud, Baner, Kasba Peth)
            </span>
          </div>

        </div>
      </section>

      {/* DEDICATED PERSONA & DATABASE SELECTOR SECTION */}
      <section className="bg-white border-b border-slate-200 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 uppercase tracking-wider">
              Tailored User Portals
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#08274a] mt-2">
              Who is using Pune Civic Pulse?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Explore dedicated interfaces designed specifically for citizens, ground repair crews, municipal ward officers, or inspect the underlying PostGIS database.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* 1. Citizen Portal Card */}
            <Link
              href="/citizen"
              className="group p-6 rounded-2xl border-2 border-blue-200 hover:border-blue-600 bg-gradient-to-b from-blue-50/50 to-white shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow group-hover:scale-110 transition-transform">
                  🧑
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 group-hover:text-blue-600 transition-colors">
                    Common Citizen Hub
                  </h3>
                  <div className="text-xs font-bold text-blue-600">Residents of Pune</div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Track your reported grievances in real-time, review photo proof during the <strong>72-hour verification grace window</strong>, and vote on local ward budget schemes.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                <span>Open Citizen Portal</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 2. Field Worker Console Card */}
            <Link
              href="/worker"
              className="group p-6 rounded-2xl border-2 border-emerald-200 hover:border-emerald-600 bg-gradient-to-b from-emerald-50/50 to-white shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xl shadow group-hover:scale-110 transition-transform">
                  👷
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 group-hover:text-emerald-700 transition-colors">
                    Field Worker Console
                  </h3>
                  <div className="text-xs font-bold text-emerald-700">Junior Engineers & Crews</div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Mobile-first task queue with SLA timers, route directions, <strong>100m GPS proximity attestation</strong>, and live camera photo proof submission.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
                <span>Open Field Console</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 3. Municipal Administration Card */}
            <Link
              href="/municipal"
              className="group p-6 rounded-2xl border-2 border-purple-200 hover:border-purple-600 bg-gradient-to-b from-purple-50/50 to-white shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-purple-700 text-white flex items-center justify-center font-bold text-xl shadow group-hover:scale-110 transition-transform">
                  🏢
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 group-hover:text-purple-700 transition-colors">
                    Municipal Ward Office
                  </h3>
                  <div className="text-xs font-bold text-purple-700">Ward Officers & Dept Heads</div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Kanban triage board, 1-click worker dispatch, SLA breach escalation radar, and comparative ward resolution leaderboard.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-purple-700">
                <span>Open Ward Console</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 4. Database & PostGIS Explorer Card */}
            <Link
              href="/database"
              className="group p-6 rounded-2xl border-2 border-slate-300 hover:border-[#08274a] bg-gradient-to-b from-slate-100 to-white shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#08274a] text-white flex items-center justify-center font-bold text-xl shadow group-hover:scale-110 transition-transform">
                  🗄️
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 group-hover:text-blue-900 transition-colors">
                    Database & PostGIS
                  </h3>
                  <div className="text-xs font-bold text-slate-600">Schema & Live Tables</div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Inspect all 8 PostgreSQL tables, view PostGIS POINT & POLYGON geometries, and execute live spatial queries (<code className="font-mono text-[10px] bg-slate-200 px-1 py-0.5 rounded">ST_Contains</code>, <code className="font-mono text-[10px] bg-slate-200 px-1 py-0.5 rounded">ST_DistanceSphere</code>).
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-950">
                <span>Inspect Database</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

          </div>
        </div>
      </section>


      {/* 2-COLUMN LOWER SECTION (How to Report + Recently Reported) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: How to Report a Problem (Numbered 1-4) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
            <h2 className="text-xl font-extrabold text-[#08274a] mb-6">
              How to report a problem
            </h2>

            <div className="space-y-6">
              
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-black text-lg flex items-center justify-center shrink-0 border border-blue-200">
                  1
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Enter a nearby Pune street or area</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Search by landmark or let your device GPS locate you within the city.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-black text-lg flex items-center justify-center shrink-0 border border-blue-200">
                  2
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Pin the problem on the map</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Our PostGIS engine automatically identifies which PMC Ward office governs that exact spot.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-black text-lg flex items-center justify-center shrink-0 border border-blue-200">
                  3
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Enter details &amp; upload photo</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Select department (Roads, Waste, Lighting, Water) and see real-time SLA completion timers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-black text-lg flex items-center justify-center shrink-0 border border-blue-200">
                  4
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">We send it to the PMC department</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Field workers must upload GPS-verified photo proof within 100 meters before closing the ticket.
                  </p>
                </div>
              </div>

            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <Link
                href="/report"
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <span>Start a New Report</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>


          {/* RIGHT COLUMN: Recently Reported Problems */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-[#08274a]">
                  Recently reported problems
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Live feed of civic issues registered in Pune</p>
              </div>
              <Link
                href="/issues"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
              >
                <span>View all reports</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {issues.slice(0, 4).map((issue) => {
                const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
                  submitted: { bg: "bg-blue-50 border-blue-200", text: "text-blue-700", label: "Submitted" },
                  in_progress: { bg: "bg-amber-50 border-amber-200", text: "text-amber-800", label: "In Progress" },
                  assigned: { bg: "bg-purple-50 border-purple-200", text: "text-purple-700", label: "Assigned" },
                  resolved: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-800", label: "Resolved" },
                  escalated: { bg: "bg-rose-50 border-rose-200", text: "text-rose-800", label: "SLA Escalated" },
                };

                const style = statusStyles[issue.status] || statusStyles.submitted;

                return (
                  <Link
                    key={issue.issue_id}
                    href={`/issues/${issue.issue_id}`}
                    className="py-4 flex items-start gap-4 hover:bg-slate-50 rounded-xl px-3 -mx-3 transition-colors group"
                  >
                    {/* Media thumbnail */}
                    <div className="w-20 h-16 rounded-lg bg-slate-100 shrink-0 overflow-hidden border border-slate-200 relative">
                      {issue.media && issue.media.length > 0 ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={issue.media[0].media_url}
                          alt={issue.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <MapPin className="w-6 h-6" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${style.bg} ${style.text}`}>
                          {style.label}
                        </span>
                        <span className="text-xs text-slate-400 font-medium truncate">
                          {issue.ward_name || "Pune"}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                        {issue.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {issue.address_text || issue.description}
                      </p>
                    </div>

                    {/* Upvotes */}
                    <div className="shrink-0 text-right">
                      <div className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-md">
                        ▲ {issue.upvotes_count}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

          </div>

        </div>
      </section>


      {/* STATS COUNTER STRIP (FixMyStreet Style) */}
      <section className="bg-slate-100 border-y border-slate-200 py-10 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          
          <div className="p-4">
            <div className="text-4xl sm:text-5xl font-black text-[#08274a] tracking-tight">
              1,420
            </div>
            <div className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-500 mt-2">
              Reports in past week
            </div>
          </div>

          <div className="p-4 border-y md:border-y-0 md:border-x border-slate-200">
            <div className="text-4xl sm:text-5xl font-black text-emerald-600 tracking-tight">
              94.2%
            </div>
            <div className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-500 mt-2">
              Resolved within Department SLA
            </div>
          </div>

          <div className="p-4">
            <div className="text-4xl sm:text-5xl font-black text-blue-600 tracking-tight">
              6 Wards
            </div>
            <div className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-500 mt-2">
              Active PostGIS Coverage in Pune
            </div>
          </div>

        </div>
      </section>

      {/* TWO-WAY PARTICIPATION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold mb-4">
              <Vote className="w-3.5 h-3.5" />
              Two-Way Governance
            </div>
            <h2 className="text-2xl sm:text-4xl font-black leading-tight mb-3">
              Don&apos;t just complain. Shape your city&apos;s budget and schemes.
            </h2>
            <p className="text-sm sm:text-base text-blue-200">
              Vote on proposed municipal feeder bus routes, solar street lights, and pedestrian pathways. Citizen proposals that cross 50+ upvotes are formally reviewed by the PMC Urban Committee.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/polls"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-blue-500 hover:bg-blue-400 text-white transition-all shadow-md text-center"
            >
              Vote on Active Schemes
            </Link>
            <Link
              href="/proposals"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all text-center"
            >
              Submit an Idea
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
