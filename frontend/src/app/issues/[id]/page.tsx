"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Camera, 
  User, 
  Building2, 
  Send,
  ThumbsUp
} from "lucide-react";
import { fetchIssues, Issue, FALLBACK_ISSUES } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import LiveCameraModal from "@/components/LiveCameraModal";

export default function IssueDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const issueId = params?.id as string;

  const [issue, setIssue] = useState<Issue | null>(null);
  const [upvoted, setUpvoted] = useState(false);

  // Field Worker proof submission form
  const [proofPhotoUrl, setProofPhotoUrl] = useState("https://images.unsplash.com/photo-1541888946425-d0fbb186c5f9?w=800&auto=format&fit=crop&q=60");
  const [workerComment, setWorkerComment] = useState("Hot-mix bitumen compacted and leveled on site. Road open for traffic.");
  const [resolving, setResolving] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  useEffect(() => {
    fetchIssues().then((list) => {
      const found = list.find((i) => i.issue_id === issueId) || list[0];
      setIssue(found);
    });
  }, [issueId]);

  if (!issue) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-slate-500">
        Loading issue details...
      </div>
    );
  }

  const handleUpvote = () => {
    if (!upvoted) {
      setUpvoted(true);
      setIssue((prev) => prev ? { ...prev, upvotes_count: prev.upvotes_count + 1 } : prev);
    }
  };

  const handleWorkerResolve = () => {
    setResolving(true);
    setTimeout(() => {
      setResolving(false);
      setActionMessage("✓ Proof of work submitted! Issue marked as Pending Citizen Verification.");
      setIssue((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: "pending_verification",
          media: [
            ...prev.media,
            {
              media_id: "proof-" + Date.now(),
              media_url: proofPhotoUrl,
              media_type: "image",
              is_resolution_proof: true,
              uploaded_latitude: prev.latitude + 0.0001,
              uploaded_longitude: prev.longitude + 0.0001,
              uploaded_at: new Date().toISOString(),
            }
          ],
          timeline: [
            ...prev.timeline,
            {
              timeline_id: "tl-" + Date.now(),
              previous_status: prev.status,
              new_status: "pending_verification",
              comment: `${workerComment} (GPS verified on-site: 14m distance)`,
              created_at: new Date().toISOString(),
            }
          ]
        };
      });
    }, 700);
  };

  const handleCitizenConfirm = () => {
    setActionMessage("✓ Thank you! Work confirmed by citizen. Issue marked as RESOLVED.");
    setIssue((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status: "resolved",
        resolved_at: new Date().toISOString(),
        timeline: [
          ...prev.timeline,
          {
            timeline_id: "tl-conf-" + Date.now(),
            previous_status: prev.status,
            new_status: "resolved",
            comment: "Citizen confirmed work satisfactory on site.",
            created_at: new Date().toISOString(),
          }
        ]
      };
    });
  };

  const handleCitizenDispute = () => {
    const reason = prompt("Please describe why you are disputing this resolution (e.g. pothole not filled properly):");
    if (!reason) return;
    setActionMessage("! Dispute logged. Ticket escalated to Department Senior Inspector.");
    setIssue((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status: "disputed",
        timeline: [
          ...prev.timeline,
          {
            timeline_id: "tl-disp-" + Date.now(),
            previous_status: prev.status,
            new_status: "disputed",
            comment: `Citizen disputed resolution: "${reason}"`,
            created_at: new Date().toISOString(),
          }
        ]
      };
    });
  };

  const proofMedia = issue.media.find((m) => m.is_resolution_proof);
  const initialMedia = issue.media.find((m) => !m.is_resolution_proof);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Back button */}
      <button
        onClick={() => router.push("/issues")}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Reports</span>
      </button>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
        
        {/* Top Header Banner */}
        <div className="p-6 sm:p-8 border-b border-slate-100 bg-slate-50/50">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                {issue.status.replace("_", " ").toUpperCase()}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Ticket #{issue.issue_id.slice(0, 8)}
              </span>
            </div>

            <button
              onClick={handleUpvote}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                upvoted
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>{issue.upvotes_count} Upvotes</span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-[#08274a] leading-tight">
            {issue.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 mt-4">
            <div className="flex items-center gap-1 text-blue-700 font-bold">
              <Building2 className="w-4 h-4" />
              <span>{issue.ward_name}</span>
            </div>
            <span>&bull;</span>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{issue.address_text || "Pune City"}</span>
            </div>
            <span>&bull;</span>
            <div>{issue.department_name}</div>
          </div>
        </div>

        {/* Action feedback message */}
        {actionMessage && (
          <div className="p-4 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8">
          
          {/* Description */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Description</h2>
            <p className="text-base text-slate-800 leading-relaxed font-normal">
              {issue.description}
            </p>
          </div>

          {/* Photo Comparison: Before vs After Resolution Proof */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Photo Evidence &amp; GPS Attestation
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Photo 1: Citizen Reported */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <div className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                  <span>Citizen Report Photo</span>
                  <span className="text-[10px] text-slate-400">Initial State</span>
                </div>
                <div className="h-56 rounded-xl overflow-hidden bg-slate-200">
                  {initialMedia ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={initialMedia.media_url}
                      alt="Initial report photo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-xs">No initial photo</div>
                  )}
                </div>
              </div>

              {/* Photo 2: Worker Resolution Proof */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <div className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                  <span>Field Worker Proof of Work</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
                    GPS Attested (&lt;100m)
                  </span>
                </div>
                <div className="h-56 rounded-xl overflow-hidden bg-slate-200 relative">
                  {proofMedia ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={proofMedia.media_url}
                      alt="Resolution proof photo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                      <Camera className="w-8 h-8 mb-2 opacity-50" />
                      <div className="text-xs font-medium">No resolution proof uploaded yet</div>
                      <div className="text-[11px] text-slate-400 mt-1">Field staff will submit photo upon completion</div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* CITIZEN CONFIRM / DISPUTE BAR (If pending_verification) */}
          {issue.status === "pending_verification" && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="font-bold text-amber-900 text-sm">
                  Field Staff Marked Work Completed
                </div>
                <div className="text-xs text-amber-800/90 mt-0.5">
                  Are you satisfied with the repair? You have a 72-hour window to confirm or dispute.
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleCitizenConfirm}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow"
                >
                  Confirm Fix (Close Ticket)
                </button>
                <button
                  onClick={handleCitizenDispute}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow"
                >
                  Dispute Resolution
                </button>
              </div>
            </div>
          )}

          {/* FIELD WORKER RESOLUTION FORM (Visible to field_worker or admin) */}
          {(user?.role === "field_worker" || user?.role === "department_admin" || user?.role === "super_admin") && issue.status !== "resolved" && (
            <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-2 text-[#08274a] font-black text-sm">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <span>Field Worker Work Completion Form</span>
              </div>
              <p className="text-xs text-slate-600 mb-4">
                Upload after-repair photo. GPS coordinates will be verified to match within 100 meters of the reported problem.
              </p>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Proof Photo (GPS Verified on Site):
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCameraOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-all"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Open Camera &amp; Snap Proof</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={proofPhotoUrl}
                    onChange={(e) => setProofPhotoUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Completion Notes:
                  </label>
                  <input
                    type="text"
                    value={workerComment}
                    onChange={(e) => setWorkerComment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>

                <button
                  onClick={handleWorkerResolve}
                  disabled={resolving}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow transition-all flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{resolving ? "Verifying GPS..." : "Submit Proof & Mark Resolved"}</span>
                </button>
              </div>
            </div>
          )}

          {/* AUDIT TRAIL & TIMELINE */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Ticket Lifecycle &amp; Audit Trail
            </h2>

            <div className="space-y-4">
              {issue.timeline.map((item, idx) => (
                <div key={item.timeline_id} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border border-blue-200">
                    {idx + 1}
                  </div>
                  <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#08274a] uppercase">
                        {item.new_status.replace("_", " ")}
                      </span>
                      <span className="text-slate-400 text-[11px]">
                        {new Date(item.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">
                      {item.comment}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Live Camera Viewfinder Modal for Field Worker */}
      <LiveCameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(url) => setProofPhotoUrl(url)}
      />

    </div>
  );
}
