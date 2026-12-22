"use client";

import React, { useState, useEffect } from "react";
import { Lightbulb, ThumbsUp, CheckCircle2, MessageSquare, Plus, Building2 } from "lucide-react";
import { fetchProposals, Proposal, FALLBACK_PROPOSALS } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function ProposalsPage() {
  const { user } = useAuth();
  const [proposals, setProposals] = useState<Proposal[]>(FALLBACK_PROPOSALS);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newWard, setNewWard] = useState("Shivajinagar - Ghole Road");

  useEffect(() => {
    fetchProposals().then(setProposals);
  }, []);

  const handleUpvote = (id: string) => {
    setProposals((prev) =>
      prev.map((p) =>
        p.proposal_id === id ? { ...p, upvote_count: p.upvote_count + 1 } : p
      )
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newBody) return;

    const created: Proposal = {
      proposal_id: "prop-" + Date.now(),
      author_name: user?.full_name || "Aarav Sharma",
      ward_name: newWard,
      title: newTitle,
      proposal_body: newBody,
      upvote_count: 1,
      is_adopted: false,
      created_at: new Date().toISOString(),
    };

    setProposals([created, ...proposals]);
    setShowModal(false);
    setNewTitle("");
    setNewBody("");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold mb-2 border border-amber-200">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Community Crowdsourcing</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-[#08274a] tracking-tight">
            Citizen Proposals &amp; Ideas
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Propose local improvements for your neighborhood. Ideas reaching 50+ upvotes receive formal PMC committee review.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Propose an Idea</span>
        </button>
      </div>

      {/* Proposals List */}
      <div className="space-y-6">
        {proposals.map((prop) => (
          <div
            key={prop.proposal_id}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {prop.ward_name}
                </span>
                <span className="text-xs text-slate-400">By {prop.author_name}</span>
              </div>

              {prop.is_adopted && (
                <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Officially Adopted by PMC
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-[#08274a] mb-2">
              {prop.title}
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed mb-6">
              {prop.proposal_body}
            </p>

            {/* Official Government Response Box */}
            {prop.government_response && (
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6">
                <div className="text-xs font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-blue-700" />
                  <span>Official PMC Department Response:</span>
                </div>
                <div className="text-xs text-blue-900/90 leading-relaxed">
                  {prop.government_response}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
              <button
                onClick={() => handleUpvote(prop.proposal_id)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold text-xs transition-colors"
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{prop.upvote_count} Neighbors Back This Idea</span>
              </button>

              <span className="text-slate-400">
                {new Date(prop.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* New Idea Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <h2 className="text-2xl font-black text-[#08274a] mb-2">Propose an Idea</h2>
            <p className="text-xs text-slate-500 mb-6">
              Share a suggestion for pedestrian safety, waste recycling, park benches, or lighting in your ward.
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Ward:</label>
                <select
                  value={newWard}
                  onChange={(e) => setNewWard(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
                >
                  <option value="Shivajinagar - Ghole Road">Ward 1: Shivajinagar - Ghole Road</option>
                  <option value="Kothrud - Bavdhan">Ward 2: Kothrud - Bavdhan</option>
                  <option value="Kasba Peth - Vishrambaug Wada">Ward 3: Kasba Peth - Vishrambaug Wada</option>
                  <option value="Aundh - Baner">Ward 4: Aundh - Baner</option>
                  <option value="Viman Nagar - Nagar Road">Ward 5: Viman Nagar - Nagar Road</option>
                  <option value="Hadapsar - Mundhwa">Ward 6: Hadapsar - Mundhwa</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Proposal Title: *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Add solar pedestrian cat-eyes on FC Road"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Explanation: *</label>
                <textarea
                  required
                  rows={4}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Explain why this benefits the community and how it should be implemented..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow"
                >
                  Publish Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
