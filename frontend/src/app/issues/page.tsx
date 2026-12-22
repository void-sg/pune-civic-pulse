"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Search, 
  MapPin, 
  Filter, 
  Clock, 
  ArrowRight, 
  ThumbsUp,
  AlertCircle,
  Building2,
  CheckCircle2
} from "lucide-react";
import { fetchIssues, fetchWards, fetchDepartments, Issue, Ward, Department, FALLBACK_ISSUES, FALLBACK_WARDS, FALLBACK_DEPARTMENTS } from "@/lib/api";

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>(FALLBACK_ISSUES);
  const [wards, setWards] = useState<Ward[]>(FALLBACK_WARDS);
  const [departments, setDepartments] = useState<Department[]>(FALLBACK_DEPARTMENTS);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedWard, setSelectedWard] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  useEffect(() => {
    fetchIssues().then(setIssues);
    fetchWards().then(setWards);
    fetchDepartments().then(setDepartments);
  }, []);

  const handleUpvote = (issueId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIssues((prev) =>
      prev.map((i) =>
        i.issue_id === issueId ? { ...i, upvotes_count: i.upvotes_count + 1 } : i
      )
    );
  };

  const filtered = issues.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      (i.address_text && i.address_text.toLowerCase().includes(search.toLowerCase())) ||
      i.description.toLowerCase().includes(search.toLowerCase());

    const matchesWard = selectedWard === "all" || i.ward_name?.toLowerCase().includes(selectedWard.toLowerCase());
    const matchesStatus = selectedStatus === "all" || i.status === selectedStatus;

    return matchesSearch && matchesWard && matchesStatus;
  });

  const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
    submitted: { bg: "bg-blue-50 border-blue-200", text: "text-blue-700", label: "Submitted" },
    in_progress: { bg: "bg-amber-50 border-amber-200", text: "text-amber-800", label: "In Progress" },
    assigned: { bg: "bg-purple-50 border-purple-200", text: "text-purple-700", label: "Assigned" },
    pending_verification: { bg: "bg-indigo-50 border-indigo-200", text: "text-indigo-800", label: "Proof Uploaded" },
    resolved: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-800", label: "Resolved" },
    escalated: { bg: "bg-rose-50 border-rose-200", text: "text-rose-800", label: "SLA Escalated" },
    disputed: { bg: "bg-orange-50 border-orange-200", text: "text-orange-800", label: "Disputed" },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Page Title & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-[#08274a] tracking-tight">
            All Reported Problems in Pune
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse active tickets, verify worker photo proof, and track SLA countdowns.
          </p>
        </div>
        <Link
          href="/report"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow transition-all shrink-0 self-start md:self-auto"
        >
          <span>+ Report New Problem</span>
        </Link>
      </div>

      {/* Filter Strip */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, street, or description..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          {/* Ward filter */}
          <div>
            <select
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white"
            >
              <option value="all">All PMC Administrative Wards (6)</option>
              {wards.map((w) => (
                <option key={w.ward_id} value={w.ward_name}>
                  Ward {w.ward_number}: {w.ward_name}
                </option>
              ))}
            </select>
          </div>

          {/* Status filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white"
            >
              <option value="all">All Ticket Statuses</option>
              <option value="submitted">Submitted (Awaiting Triage)</option>
              <option value="in_progress">In Progress</option>
              <option value="assigned">Assigned to Field Worker</option>
              <option value="pending_verification">Pending Citizen Verification</option>
              <option value="resolved">Resolved (Completed)</option>
              <option value="escalated">SLA Escalated (Breached)</option>
            </select>
          </div>

        </div>

        {/* Quick status pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-semibold">Quick Filter:</span>
          {["all", "submitted", "in_progress", "resolved", "escalated"].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                selectedStatus === st
                  ? "bg-[#08274a] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st === "all" ? "All" : st.replace("_", " ").toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Issues Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((issue) => {
          const style = statusStyles[issue.status] || statusStyles.submitted;

          return (
            <Link
              key={issue.issue_id}
              href={`/issues/${issue.issue_id}`}
              className="bg-white rounded-2xl border border-slate-200 hover:border-blue-400 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
            >
              {/* Media Image */}
              <div className="h-48 w-full bg-slate-100 relative overflow-hidden">
                {issue.media && issue.media.length > 0 ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={issue.media[0].media_url}
                    alt={issue.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                    <MapPin className="w-8 h-8" />
                  </div>
                )}
                
                {/* Status chip over image */}
                <div className="absolute top-3 left-3">
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shadow-sm backdrop-blur-md bg-white/95 ${style.text} ${style.bg}`}>
                    {style.label}
                  </span>
                </div>

                {/* Priority Chip */}
                {issue.priority === "emergency" && (
                  <div className="absolute top-3 right-3">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-600 text-white shadow">
                      Emergency
                    </span>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold mb-1.5">
                    <Building2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>{issue.ward_name || "Pune"}</span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 text-base">
                    {issue.title}
                  </h3>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {issue.description}
                  </p>
                </div>

                {/* Footer details */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {new Date(issue.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <button
                    onClick={(e) => handleUpvote(issue.issue_id, e)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-700 font-bold text-xs transition-colors"
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>{issue.upvotes_count}</span>
                  </button>
                </div>

              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700">No matching issues found</h3>
          <p className="text-xs text-slate-500 mt-1">Try relaxing your search terms or selecting another ward.</p>
        </div>
      )}

    </div>
  );
}
