"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Building2, 
  ShieldCheck, 
  UserCheck, 
  Users, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  MapPin, 
  BarChart3, 
  ArrowUpRight, 
  Filter, 
  Lightbulb, 
  ThumbsUp, 
  Send,
  Plus
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface TriageTicket {
  id: string;
  title: string;
  department: string;
  ward: string;
  priority: "emergency" | "high" | "medium" | "low";
  status: "unassigned" | "assigned" | "in_progress" | "pending_verification" | "resolved";
  assignedWorkerName?: string;
  slaRemainingHours: number;
  reportedAgo: string;
}

const INITIAL_TRIAGE_TICKETS: TriageTicket[] = [
  {
    id: "PMC-TKT-991",
    title: "Crater pothole causing traffic jam near Sancheti Hospital",
    department: "Roads & Pavements",
    ward: "Shivajinagar - Ghole Road",
    priority: "emergency",
    status: "unassigned",
    slaRemainingHours: 6,
    reportedAgo: "30 mins ago",
  },
  {
    id: "PMC-TKT-988",
    title: "Broken water main valve spewing potable water",
    department: "Water Supply & Drainage",
    ward: "Shivajinagar - Ghole Road",
    priority: "high",
    status: "assigned",
    assignedWorkerName: "Pravin Patil (Sanitation Team)",
    slaRemainingHours: 12,
    reportedAgo: "2 hours ago",
  },
  {
    id: "PMC-TKT-972",
    title: "Deep asphalt sinkhole near Goodluck Chowk corner",
    department: "Roads & Pavements",
    ward: "Shivajinagar - Ghole Road",
    priority: "high",
    status: "in_progress",
    assignedWorkerName: "Ramesh Shinde (JE)",
    slaRemainingHours: 18,
    reportedAgo: "1 day ago",
  },
  {
    id: "PMC-TKT-961",
    title: "Stormwater drain slab repaired and asphalt compacted",
    department: "Roads & Pavements",
    ward: "Shivajinagar - Ghole Road",
    priority: "medium",
    status: "pending_verification",
    assignedWorkerName: "Ramesh Shinde (JE)",
    slaRemainingHours: 32,
    reportedAgo: "2 days ago",
  },
  {
    id: "PMC-TKT-940",
    title: "Overhead streetlight fuse replacement",
    department: "Electrical & Street Lighting",
    ward: "Shivajinagar - Ghole Road",
    priority: "low",
    status: "resolved",
    assignedWorkerName: "Amit Kulkarni",
    slaRemainingHours: 0,
    reportedAgo: "4 days ago",
  },
];

const AVAILABLE_WORKERS = [
  "Ramesh Shinde (Junior Engineer - Roads)",
  "Pravin Patil (Sanitation Operative)",
  "Sunita Kadam (Drainage Supervisor)",
  "Amit Kulkarni (Electrical Lineman)",
];

const WARD_LEADERBOARD = [
  { ward: "Shivajinagar - Ghole Road", resolved: 88, total: 95, score: 92.6, rank: 1 },
  { ward: "Kothrud - Bavdhan", resolved: 74, total: 82, score: 90.2, rank: 2 },
  { ward: "Aundh - Baner", resolved: 65, total: 75, score: 86.7, rank: 3 },
  { ward: "Kasba - Vishrambaug Wada", resolved: 52, total: 64, score: 81.3, rank: 4 },
  { ward: "Hadapsar - Mundhwa", resolved: 48, total: 63, score: 76.2, rank: 5 },
];

export default function MunicipalPortalPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TriageTicket[]>(INITIAL_TRIAGE_TICKETS);
  const [selectedTicket, setSelectedTicket] = useState<TriageTicket | null>(null);
  const [selectedWorker, setSelectedWorker] = useState<string>(AVAILABLE_WORKERS[0]);
  const [notification, setNotification] = useState<string | null>(null);

  const handleAssignWorker = (ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, status: "assigned", assignedWorkerName: selectedWorker }
          : t
      )
    );
    setNotification(`Dispatched Ticket #${ticketId} to ${selectedWorker}. SMS and App notification delivered.`);
    setTimeout(() => setNotification(null), 5000);
  };

  const columns = [
    { key: "unassigned", label: "1. Triage & Dispatch", status: "unassigned", count: tickets.filter((t) => t.status === "unassigned").length },
    { key: "assigned", label: "2. Worker Dispatched", status: "assigned", count: tickets.filter((t) => t.status === "assigned").length },
    { key: "in_progress", label: "3. In Field Work", status: "in_progress", count: tickets.filter((t) => t.status === "in_progress").length },
    { key: "pending_verification", label: "4. Citizen Grace (72h)", status: "pending_verification", count: tickets.filter((t) => t.status === "pending_verification").length },
    { key: "resolved", label: "5. Formally Closed", status: "resolved", count: tickets.filter((t) => t.status === "resolved").length },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      
      {/* Municipal Official Banner */}
      <section className="bg-[#2e1065] text-white border-b-4 border-purple-500 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-purple-400 text-purple-950 uppercase tracking-wider flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  PMC Municipal Administration Portal
                </span>
                <span className="text-xs text-purple-200">
                  Ward Officer Console • Ghole Road Office
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {user?.full_name || "Kavita Deshmukh (Dept Head)"}
              </h1>
              <p className="text-xs text-purple-200 mt-1 flex items-center gap-2">
                <span>Department: <strong>Roads, Infrastructure & Public Works</strong></span>
                <span>•</span>
                <span>Jurisdiction: <strong>Shivajinagar - Ghole Road Ward #1</strong></span>
              </p>
            </div>

            {/* Quick Portal Switchers */}
            <div className="flex items-center gap-2">
              <Link
                href="/citizen"
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all"
              >
                🧑 Citizen View
              </Link>
              <Link
                href="/worker"
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow"
              >
                👷 Field Worker View
              </Link>
              <Link
                href="/database"
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all shadow"
              >
                🗄️ Database View
              </Link>
            </div>
          </div>

          {/* Quick Metrics KPI row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-purple-800/80">
            <div className="p-3.5 rounded-xl bg-purple-950/60 border border-purple-800">
              <div className="text-xs text-purple-300 font-semibold">Active Workload</div>
              <div className="text-2xl font-black text-white mt-0.5">38 Tickets</div>
              <div className="text-[11px] text-emerald-300">▲ 4 new in last hour</div>
            </div>
            <div className="p-3.5 rounded-xl bg-purple-950/60 border border-purple-800">
              <div className="text-xs text-purple-300 font-semibold">SLA Compliance</div>
              <div className="text-2xl font-black text-emerald-400 mt-0.5">94.2%</div>
              <div className="text-[11px] text-purple-300">Target &gt; 90%</div>
            </div>
            <div className="p-3.5 rounded-xl bg-purple-950/60 border border-purple-800">
              <div className="text-xs text-purple-300 font-semibold">Field Staff Deployed</div>
              <div className="text-2xl font-black text-white mt-0.5">24 Operatives</div>
              <div className="text-[11px] text-emerald-300">Live GPS tracking active</div>
            </div>
            <div className="p-3.5 rounded-xl bg-purple-950/60 border border-purple-800">
              <div className="text-xs text-purple-300 font-semibold">Avg Fix Turnaround</div>
              <div className="text-2xl font-black text-amber-300 mt-0.5">18.4 Hours</div>
              <div className="text-[11px] text-purple-300">PMC benchmark: 48h</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-8">

        {/* Action Notification */}
        {notification && (
          <div className="p-4 rounded-xl bg-purple-100 border border-purple-300 text-purple-950 font-bold text-sm shadow flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-purple-700 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* SECTION 1: TRIAGE & DISPATCH BOARD (KANBAN) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Ward Grievance Triage & Field Dispatch Board
              </h2>
              <p className="text-xs text-slate-500">
                Assign reports to field engineers, monitor live field progress, and verify citizen satisfaction grace windows.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
              Auto-updating via PostgreSQL CDC & WebSockets
            </div>
          </div>

          {/* Kanban Columns */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {columns.map((col) => {
              const colTickets = tickets.filter((t) => t.status === col.status);

              return (
                <div
                  key={col.key}
                  className="bg-slate-100/90 rounded-2xl p-3 border border-slate-200 flex flex-col min-h-[480px]"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-3 px-1">
                    <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">
                      {col.label}
                    </span>
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white text-slate-700 shadow-sm">
                      {colTickets.length}
                    </span>
                  </div>

                  {/* Ticket Cards */}
                  <div className="space-y-3 flex-1 overflow-y-auto">
                    {colTickets.map((t) => (
                      <div
                        key={t.id}
                        className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-2 hover:border-purple-400 transition-all cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold text-purple-700">#{t.id}</span>
                          <span className={`text-[9px] uppercase font-black px-1.5 py-0.5 rounded ${
                            t.priority === "emergency" ? "bg-rose-100 text-rose-800" :
                            t.priority === "high" ? "bg-amber-100 text-amber-800" :
                            "bg-slate-100 text-slate-700"
                          }`}>
                            {t.priority}
                          </span>
                        </div>

                        <h3 className="font-bold text-xs text-slate-900 leading-snug line-clamp-2">
                          {t.title}
                        </h3>

                        <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                          <span>{t.department}</span>
                          <span className="font-mono text-slate-700 font-semibold">{t.slaRemainingHours}h SLA</span>
                        </div>

                        {t.assignedWorkerName && (
                          <div className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-1 rounded flex items-center gap-1">
                            <UserCheck className="w-3 h-3 text-emerald-600" />
                            <span className="truncate">{t.assignedWorkerName}</span>
                          </div>
                        )}

                        {/* Dispatch Button if Unassigned */}
                        {t.status === "unassigned" && (
                          <div className="pt-2 border-t border-slate-100 space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-600 block">
                              Assign Field Operative:
                            </label>
                            <select
                              value={selectedWorker}
                              onChange={(e) => setSelectedWorker(e.target.value)}
                              className="w-full text-[11px] p-1.5 rounded-lg border border-slate-300 font-sans focus:ring-1 focus:ring-purple-500 bg-white"
                            >
                              {AVAILABLE_WORKERS.map((w, wIdx) => (
                                <option key={wIdx} value={w}>
                                  {w}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => handleAssignWorker(t.id)}
                              className="w-full py-1.5 rounded-lg bg-purple-700 hover:bg-purple-600 text-white text-[11px] font-bold transition-colors flex items-center justify-center gap-1"
                            >
                              <Send className="w-3 h-3" />
                              Dispatch Work Order
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                    {colTickets.length === 0 && (
                      <div className="text-center py-10 text-xs text-slate-400">
                        No tickets in this column
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: WARD LEADERBOARD & CITIZEN PROPOSAL PIPELINE */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Ward Performance Leaderboard */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-purple-600" />
                  Pune City Ward SLA Leaderboard
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time municipal performance benchmark across all 6 administrative wards.
                </p>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Weekly Rank
              </span>
            </div>

            <div className="space-y-3">
              {WARD_LEADERBOARD.map((item) => (
                <div
                  key={item.ward}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                    item.rank === 1
                      ? "bg-purple-50 border-purple-300 shadow-sm"
                      : "bg-slate-50/60 border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                      item.rank === 1 ? "bg-purple-700 text-white" :
                      item.rank === 2 ? "bg-purple-200 text-purple-900" :
                      "bg-slate-200 text-slate-700"
                    }`}>
                      #{item.rank}
                    </span>
                    <div>
                      <div className="font-bold text-xs text-slate-900">{item.ward}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.resolved} resolved of {item.total} reported
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-black text-purple-900">{item.score}%</div>
                    <div className="text-[10px] text-emerald-600 font-bold">Compliant</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Citizen Community Proposals Under Review */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  Grassroots Citizen Proposals for FY27
                </h3>
                <p className="text-xs text-slate-500">
                  Review and adopt public proposals supported by resident endorsements.
                </p>
              </div>
              <Link
                href="/proposals"
                className="text-xs font-bold text-purple-700 hover:underline"
              >
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    Water Harvesting
                  </span>
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5 text-blue-600" />
                    312 Citizen Upvotes
                  </span>
                </div>
                <h4 className="font-bold text-xs text-slate-900">
                  Rainwater Harvesting Infiltration Wells along Mutha Riverfront
                </h4>
                <p className="text-xs text-slate-600">
                  Dr. Ananya Joshi proposed setting up recharge borewells along riverside road to tackle monsoon flooding and ground water recharge.
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <button className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow">
                    ✓ Adopt for Ward Budget
                  </button>
                  <button className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[11px]">
                    Request Technical Feasibility
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    Smart Lighting
                  </span>
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5 text-blue-600" />
                    189 Citizen Upvotes
                  </span>
                </div>
                <h4 className="font-bold text-xs text-slate-900">
                  Automated Sensor Streetlights along Pashan-Sus Link Road
                </h4>
                <p className="text-xs text-slate-600">
                  Motion-activated solar LED fixtures to save energy and enhance female night commute safety.
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <span className="text-[11px] font-bold text-purple-800 bg-purple-100 px-2 py-1 rounded">
                    Status: Approved & Scheduled for Tender
                  </span>
                </div>
              </div>
            </div>
          </div>

        </section>

      </main>

    </div>
  );
}
