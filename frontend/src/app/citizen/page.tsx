"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  User, 
  MapPin, 
  PlusCircle, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  ThumbsUp, 
  Vote, 
  Camera, 
  ChevronRight, 
  Sparkles, 
  HelpCircle,
  FileCheck,
  MessageSquare
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface CitizenIssue {
  id: string;
  title: string;
  category: string;
  address: string;
  status: "submitted" | "assigned" | "in_progress" | "pending_verification" | "resolved";
  priority: "low" | "medium" | "high" | "emergency";
  submittedAt: string;
  slaRemainingHours: number;
  assignedWorker?: string;
  workerProofPhoto?: string;
  workerAttestationDistance?: number;
  originalPhoto?: string;
}

const INITIAL_CITIZEN_ISSUES: CitizenIssue[] = [
  {
    id: "PULSE-8910",
    title: "Deep pothole crater near Goodluck Chowk corner",
    category: "Roads & Pavements",
    address: "Fergusson College Road, Shivajinagar, Pune 411004",
    status: "pending_verification",
    priority: "high",
    submittedAt: "2 days ago",
    slaRemainingHours: 14,
    assignedWorker: "Ramesh Shinde (Junior Engineer)",
    workerProofPhoto: "https://images.unsplash.com/photo-1578965874220-4e3146440c83?auto=format&fit=crop&w=600&q=80",
    workerAttestationDistance: 12.4,
    originalPhoto: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "PULSE-8924",
    title: "Broken stormwater drain slab causing ankle hazard",
    category: "Water Supply & Drainage",
    address: "Near Deccan Gymkhana Bus Stop, Pune",
    status: "in_progress",
    priority: "medium",
    submittedAt: "1 day ago",
    slaRemainingHours: 26,
    assignedWorker: "Pravin Patil (Sanitation Operative)",
    originalPhoto: "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "PULSE-8802",
    title: "Dead streetlights outside Model Colony Park",
    category: "Electrical & Street Lighting",
    address: "Model Colony, Shivajinagar",
    status: "resolved",
    priority: "low",
    submittedAt: "5 days ago",
    slaRemainingHours: 0,
    assignedWorker: "Amit Kulkarni",
  },
];

export default function CitizenHubPage() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<CitizenIssue[]>(INITIAL_CITIZEN_ISSUES);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);
  const [pollVoted, setPollVoted] = useState<Record<string, number>>({});

  const handleConfirmResolution = (id: string) => {
    setIssues((prev) =>
      prev.map((iss) => (iss.id === id ? { ...iss, status: "resolved" } : iss))
    );
    setVerificationFeedback("Thank you! You verified the resolution. The ticket is officially closed.");
    setTimeout(() => setVerificationFeedback(null), 5000);
  };

  const handleDisputeResolution = (id: string) => {
    setIssues((prev) =>
      prev.map((iss) => (iss.id === id ? { ...iss, status: "in_progress" } : iss))
    );
    setVerificationFeedback("Ticket reopened with citizen dispute note. Escalated to Ward Supervisor.");
    setTimeout(() => setVerificationFeedback(null), 5000);
  };

  const pendingVerificationIssue = issues.find((i) => i.status === "pending_verification");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      
      {/* Citizen Welcome Banner */}
      <section className="bg-[#08274a] text-white border-b border-blue-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-200 border border-blue-400/30">
                  <User className="w-3.5 h-3.5 text-blue-300" />
                  Resident Persona: Common Citizen
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Aadhaar Verified Citizen
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Namaste, {user?.full_name || "Aarav Sharma"}
              </h1>
              <p className="text-sm text-blue-200 mt-1 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                Registered Ward: <span className="font-semibold text-white">Shivajinagar - Ghole Road (Ward #1)</span>
              </p>
            </div>

            {/* Quick Primary Action */}
            <div className="flex items-center gap-3">
              <Link
                href="/report"
                className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg transition-all hover:scale-105"
              >
                <Camera className="w-4 h-4" />
                Report Civic Problem
              </Link>
              <Link
                href="/database"
                className="px-4 py-3 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all"
              >
                🗄️ Database
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">

        {/* Global Feedback Toast */}
        {verificationFeedback && (
          <div className="p-4 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-sm shadow-md flex items-center gap-2 animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{verificationFeedback}</span>
          </div>
        )}

        {/* 72-HOUR CITIZEN VERIFICATION ACTION BANNER (CRITICAL FEATURE) */}
        {pendingVerificationIssue && (
          <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold">
                  !
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-amber-950">
                    72-Hour Citizen Verification Grace Window Active
                  </h2>
                  <p className="text-xs text-amber-800">
                    Field worker submitted resolution proof. Verify the fix before ticket permanently closes!
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/80 text-amber-900 text-xs font-bold shrink-0">
                <Clock className="w-3.5 h-3.5 text-amber-800 animate-pulse" />
                <span>48h 12m remaining to review</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Issue Details */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Ticket #{pendingVerificationIssue.id} • {pendingVerificationIssue.category}
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {pendingVerificationIssue.title}
                </h3>
                <p className="text-xs text-slate-600 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {pendingVerificationIssue.address}
                </p>

                <div className="p-3 rounded-xl bg-white border border-amber-200 text-xs space-y-1">
                  <div className="font-bold text-slate-800 flex items-center justify-between">
                    <span>Field Worker: {pendingVerificationIssue.assignedWorker}</span>
                    <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[10px]">
                      GPS Verified on-site
                    </span>
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    Photo timestamped via PostGIS spatial attestation: <strong>{pendingVerificationIssue.workerAttestationDistance}m</strong> from reported crater.
                  </div>
                </div>
              </div>

              {/* Photo Proof Comparison */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Your Report Photo</div>
                  <div className="h-32 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                    <img
                      src={pendingVerificationIssue.originalPhoto}
                      alt="Original Issue"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 text-[9px] bg-black/70 text-white px-1.5 py-0.5 rounded">
                      Before
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-emerald-700 uppercase">Worker Resolution Proof</div>
                  <div className="h-32 rounded-xl overflow-hidden border-2 border-emerald-500 bg-slate-100 relative shadow-sm">
                    <img
                      src={pendingVerificationIssue.workerProofPhoto}
                      alt="Work Proof"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 text-[9px] bg-emerald-700 text-white px-1.5 py-0.5 rounded font-bold">
                      Repaired & Filled
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => handleConfirmResolution(pendingVerificationIssue.id)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow transition-all hover:scale-[1.02]"
              >
                <CheckCircle2 className="w-4 h-4" />
                Yes, Satisfactorily Fixed (Confirm Closure)
              </button>
              <button
                onClick={() => handleDisputeResolution(pendingVerificationIssue.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 transition-colors"
              >
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                Dispute / Pothole Still Broken
              </button>
            </div>
          </div>
        )}

        {/* Two Column Layout: My Grievances Tracker & Ward Deliberation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Column: My Active Grievance Radar (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  My Grievance Tracking Radar
                </h2>
                <p className="text-xs text-slate-500">
                  Amazon-style transparent stage tracker for all complaints filed by you.
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800">
                {issues.length} Total Reports
              </span>
            </div>

            <div className="space-y-3">
              {issues.map((iss) => {
                const stages = [
                  { label: "Submitted", done: true },
                  { label: "Assigned", done: iss.status !== "submitted" },
                  { label: "Work In Field", done: iss.status === "in_progress" || iss.status === "pending_verification" || iss.status === "resolved" },
                  { label: "Citizen Verification", done: iss.status === "pending_verification" || iss.status === "resolved" },
                  { label: "Closed", done: iss.status === "resolved" },
                ];

                return (
                  <div
                    key={iss.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 hover:border-blue-300 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-700">#{iss.id}</span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                            {iss.category}
                          </span>
                          <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                            iss.priority === "high" ? "bg-orange-100 text-orange-800" :
                            iss.priority === "emergency" ? "bg-rose-100 text-rose-800" :
                            "bg-slate-100 text-slate-700"
                          }`}>
                            {iss.priority}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-slate-900">{iss.title}</h3>
                        <p className="text-xs text-slate-500">{iss.address}</p>
                      </div>

                      <div className="text-right sm:shrink-0">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold capitalize ${
                          iss.status === "resolved" ? "bg-emerald-100 text-emerald-800" :
                          iss.status === "pending_verification" ? "bg-amber-100 text-amber-800" :
                          iss.status === "in_progress" ? "bg-blue-100 text-blue-800" :
                          "bg-slate-100 text-slate-800"
                        }`}>
                          {iss.status.replace("_", " ")}
                        </span>
                        {iss.slaRemainingHours > 0 && (
                          <div className="text-[11px] text-slate-400 mt-1 flex items-center sm:justify-end gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            SLA: {iss.slaRemainingHours}h remaining
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stage Stepper */}
                    <div className="pt-2 border-t border-slate-100">
                      <div className="grid grid-cols-5 gap-1 text-center">
                        {stages.map((st, sIdx) => (
                          <div key={sIdx} className="space-y-1">
                            <div className={`h-1.5 rounded-full ${st.done ? "bg-blue-600" : "bg-slate-200"}`} />
                            <div className={`text-[10px] font-medium leading-tight ${st.done ? "text-blue-900 font-bold" : "text-slate-400"}`}>
                              {st.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Ward Deliberation & Scheme Voting */}
          <div className="space-y-6">

            {/* Participatory Scheme Ballots */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Vote className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">
                  Ward Scheme Voting (FY27)
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                PMC Ward Budget allocation is directly influenced by verified resident votes.
              </p>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-xs text-slate-800">
                  FC Road Pedestrian Corridor Enhancement:
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    { label: "Option A: Full Weekend Walkway & Street Cafes", pct: 64 },
                    { label: "Option B: Dedicated 2-Way Bicycle Tracks", pct: 28 },
                    { label: "Option C: Retain Current Mixed Traffic Flow", pct: 8 },
                  ].map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      onClick={() => setPollVoted({ ...pollVoted, "fc-road": optIdx })}
                      className={`w-full p-2.5 rounded-lg border text-left text-xs transition-all flex flex-col gap-1 ${
                        pollVoted["fc-road"] === optIdx
                          ? "border-blue-600 bg-blue-50 text-blue-950 font-bold"
                          : "border-slate-200 bg-white hover:border-slate-300 text-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{opt.label}</span>
                        {pollVoted["fc-road"] === optIdx && (
                          <span className="text-blue-600 font-bold">✓ Voted</span>
                        )}
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: `${opt.pct}%` }} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <Link
                href="/polls"
                className="w-full py-2 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 font-bold text-xs text-center block transition-colors"
              >
                View All Ward Polls & Results →
              </Link>
            </div>

            {/* Emergency & Municipal Helpline Card */}
            <div className="bg-[#08274a] text-white p-5 rounded-2xl shadow-sm space-y-3">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                PMC Official Citizen Helplines
              </h3>
              <div className="text-xs space-y-2 text-blue-100">
                <div className="flex justify-between items-center py-1 border-b border-blue-900">
                  <span>PMC 24x7 Toll Free:</span>
                  <span className="font-mono font-bold text-white">1800-1030-222</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-blue-900">
                  <span>WhatsApp Grievance Bot:</span>
                  <span className="font-mono font-bold text-white">+91 96899 00002</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-blue-900">
                  <span>Shivajinagar Ward Office:</span>
                  <span className="font-mono font-bold text-white">020-25501001</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </main>

    </div>
  );
}
