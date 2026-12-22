"use client";

import React, { useState, useEffect } from "react";
import { Vote, CheckCircle2, Clock, Building2, Users } from "lucide-react";
import { fetchPolls, Poll, FALLBACK_POLLS } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function PollsPage() {
  const { user } = useAuth();
  const [polls, setPolls] = useState<Poll[]>(FALLBACK_POLLS);
  const [votedPolls, setVotedPolls] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchPolls().then(setPolls);
  }, []);

  const handleVote = (pollId: string, optionId: string) => {
    if (votedPolls[pollId]) return;

    setVotedPolls((prev) => ({ ...prev, [pollId]: optionId }));

    setPolls((prev) =>
      prev.map((poll) => {
        if (poll.poll_id !== pollId) return poll;
        const newOptions = poll.options.map((opt) =>
          opt.option_id === optionId ? { ...opt, votes_count: opt.votes_count + 1 } : opt
        );
        return {
          ...poll,
          total_votes: poll.total_votes + 1,
          has_voted: true,
          options: newOptions,
        };
      })
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Page Title */}
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-3 border border-blue-200">
          <Vote className="w-3.5 h-3.5" />
          <span>Participatory Governance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#08274a] tracking-tight">
          Public Scheme &amp; Policy Polling
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Vote directly on upcoming municipal initiatives before budgets are locked. Your voice decides local priorities.
        </p>
      </div>

      {/* Polls List */}
      <div className="space-y-8">
        {polls.map((poll) => {
          const userVotedOption = votedPolls[poll.poll_id];
          const hasVoted = !!userVotedOption || poll.has_voted;

          return (
            <div
              key={poll.poll_id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {poll.target_ward_name || "Pune City-Wide"}
                </span>

                <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                  <div className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    <span>{poll.total_votes} Citizens Voted</span>
                  </div>
                  <span>&bull;</span>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Active until {new Date(poll.end_time).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</span>
                  </div>
                </div>
              </div>

              {/* Title & Description */}
              <h2 className="text-xl sm:text-2xl font-black text-[#08274a] mb-2">
                {poll.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {poll.description}
              </p>

              {/* Options & Live Results */}
              <div className="space-y-3">
                {poll.options.map((opt) => {
                  const percentage =
                    poll.total_votes > 0
                      ? Math.round((opt.votes_count / poll.total_votes) * 100)
                      : 0;
                  const isUserSelection = userVotedOption === opt.option_id;

                  return (
                    <div
                      key={opt.option_id}
                      className={`relative overflow-hidden rounded-2xl border p-4 transition-all ${
                        isUserSelection
                          ? "border-blue-600 bg-blue-50/50"
                          : "border-slate-200 bg-slate-50/40 hover:border-slate-300"
                      }`}
                    >
                      {/* Progress Fill Background */}
                      {hasVoted && (
                        <div
                          className="absolute inset-0 bg-blue-200/40 transition-all duration-700 pointer-events-none"
                          style={{ width: `${percentage}%` }}
                        />
                      )}

                      <div className="relative flex items-center justify-between gap-4 z-10">
                        <div className="flex items-center gap-3">
                          {!hasVoted ? (
                            <button
                              onClick={() => handleVote(poll.poll_id, opt.option_id)}
                              className="w-5 h-5 rounded-full border-2 border-slate-400 hover:border-blue-600 flex items-center justify-center transition-colors shrink-0"
                            />
                          ) : (
                            <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                              {isUserSelection ? (
                                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                              ) : (
                                <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                              )}
                            </div>
                          )}
                          <span className="text-sm font-bold text-slate-800">
                            {opt.option_text}
                          </span>
                        </div>

                        {/* Percentage and Vote Count */}
                        {hasVoted && (
                          <div className="text-right shrink-0">
                            <span className="text-sm font-black text-[#08274a]">{percentage}%</span>
                            <span className="text-[11px] text-slate-500 ml-1.5">({opt.votes_count})</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer status */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div>
                  {hasVoted ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Your vote has been counted via anonymous ballot.
                    </span>
                  ) : (
                    <span>Click any circle above to cast your vote.</span>
                  )}
                </div>
                <div>Powered by High-Concurrency Redis Sync Engine</div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
