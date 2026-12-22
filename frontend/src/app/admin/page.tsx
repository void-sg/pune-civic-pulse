"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  Building2, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  UserPlus, 
  TrendingUp, 
  Users, 
  Filter,
  Check,
  Send
} from "lucide-react";
import { fetchIssues, fetchWards, Issue, Ward, FALLBACK_ISSUES, FALLBACK_WARDS } from "@/lib/api";
import { useAuth, RoleType } from "@/lib/auth-context";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>(FALLBACK_ISSUES);
  const [wards, setWards] = useState<Ward[]>(FALLBACK_WARDS);

  // Invite modal state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<RoleType>("field_worker");
  const [inviteSuccess, setInviteSuccess] = useState(false);

  useEffect(() => {
    fetchIssues().then(setIssues);
    fetchWards().then(setWards);
  }, []);

  const handleStatusChange = (issueId: string, newStatus: any) => {
    setIssues((prev) =>
      prev.map((i) =>
        i.issue_id === issueId
          ? {
              ...i,
              status: newStatus,
              timeline: [
                ...i.timeline,
                {
                  timeline_id: "tl-" + Date.now(),
                  previous_status: i.status,
                  new_status: newStatus,
                  comment: `Status shifted to ${newStatus} by PMC Administrator`,
                  created_at: new Date().toISOString(),
                },
              ],
            }
          : i
      )
    );
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteName) return;
    setInviteSuccess(true);
    setTimeout(() => {
      setInviteSuccess(false);
      setShowInviteModal(false);
      setInviteEmail("");
      setInviteName("");
    }, 1500);
  };

  const total = issues.length;
  const resolved = issues.filter((i) => i.status === "resolved").length;
  const inProgress = issues.filter((i) => i.status === "in_progress" || i.status === "assigned").length;
  const escalated = issues.filter((i) => i.status === "escalated" || i.is_sla_breached).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-2 border border-blue-200">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
            <span>PMC Command &amp; Control Centre</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-[#08274a] tracking-tight">
            Pune Municipal Governance Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time SLA resolution monitor, spatial ward leaderboard, and staff task management.
          </p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow transition-all self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite Staff / Field Worker</span>
        </button>
      </div>

      {/* SLA Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Total Complaints
          </div>
          <div className="text-3xl font-black text-[#08274a]">{total}</div>
          <div className="text-xs text-slate-500 mt-2">Active in Pune jurisdiction</div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">
            Resolved On-Time
          </div>
          <div className="text-3xl font-black text-emerald-600">{resolved}</div>
          <div className="text-xs text-slate-500 mt-2">Verified with GPS photo proof</div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
            Active in Field
          </div>
          <div className="text-3xl font-black text-amber-600">{inProgress}</div>
          <div className="text-xs text-slate-500 mt-2">Assigned to junior engineers</div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1">
            SLA Escalated
          </div>
          <div className="text-3xl font-black text-rose-600">{escalated}</div>
          <div className="text-xs text-rose-600 mt-2 font-medium">Alert sent to Ward Commissioner</div>
        </div>

      </div>

      {/* Ward SLA Leaderboard */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-10">
        <h2 className="text-xl font-black text-[#08274a] mb-2 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <span>Pune Administrative Ward SLA Leaderboard</span>
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          Ranking 6 Pune wards based on point-in-polygon PostGIS ticket closure rates.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wards.map((w, idx) => {
            const wardIssues = issues.filter((i) => i.ward_name?.includes(w.ward_name));
            const wTotal = wardIssues.length || 1;
            const wResolved = wardIssues.filter((i) => i.status === "resolved").length;
            const rate = Math.round((wResolved / wTotal) * 100);

            return (
              <div
                key={w.ward_id}
                className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      Ward {w.ward_number}
                    </span>
                    <span className="text-xs font-black text-slate-700">Rank #{idx + 1}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">{w.ward_name}</h3>
                  <div className="text-xs text-slate-500 mt-1">{w.office_address}</div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">SLA Resolution Rate:</span>
                    <span className="font-black text-emerald-700">{rate}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ticket Triage Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm overflow-hidden">
        <h2 className="text-xl font-black text-[#08274a] mb-4">
          Live Ticket Triage &amp; Status Override
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Ticket</th>
                <th className="py-3 px-4">Ward</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Action Override</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {issues.map((i) => (
                <tr key={i.issue_id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 line-clamp-1">{i.title}</div>
                    <div className="text-[11px] text-slate-400">#{i.issue_id.slice(0, 8)}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{i.ward_name}</td>
                  <td className="py-3.5 px-4 text-slate-700">{i.department_name}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border">
                      {i.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={i.status}
                      onChange={(e) => handleStatusChange(i.issue_id, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white font-medium focus:ring-1 focus:ring-blue-400 focus:outline-none"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="in_progress">In Progress</option>
                      <option value="assigned">Assigned</option>
                      <option value="pending_verification">Pending Verification</option>
                      <option value="resolved">Resolved</option>
                      <option value="escalated">Escalated</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      href={`/issues/${i.issue_id}`}
                      className="font-bold text-blue-600 hover:underline"
                    >
                      View Details &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Staff Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <h2 className="text-2xl font-black text-[#08274a] mb-1">Invite Municipal Staff</h2>
            <p className="text-xs text-slate-500 mb-6">
              Provision access for junior engineers, field operatives, or ward officers.
            </p>

            {inviteSuccess ? (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <Check className="w-5 h-5 text-emerald-600" />
                <span>Invitation email &amp; credentials dispatched!</span>
              </div>
            ) : (
              <form onSubmit={handleSendInvite} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Staff Full Name:</label>
                  <input
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="e.g. Sunil Kadam"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Official Email:</label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="name@pune.gov.in"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Staff Role:</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as RoleType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  >
                    <option value="field_worker">Field Worker (Uploads Photo Proof with GPS)</option>
                    <option value="department_admin">Department Admin (Assigns &amp; Triages)</option>
                    <option value="super_admin">Super Admin (Municipal Commissioner)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowInviteModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Invite</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
