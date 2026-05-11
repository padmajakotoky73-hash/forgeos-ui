"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { cn, truncate, formatDate } from "@/lib/utils";
import type { Build, BuildStatus } from "@/lib/api";
import { staggerContainer, staggerItem } from "@/components/animations/variants";

function StatusIcon({ status }: { status: BuildStatus }) {
  if (status === "running")
    return <Loader2 className="h-3.5 w-3.5 text-status-running animate-spin shrink-0" />;
  if (status === "success")
    return <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0" />;
  if (status === "failed")
    return <XCircle className="h-3.5 w-3.5 text-status-error shrink-0" />;
  return <Clock className="h-3.5 w-3.5 text-text-tertiary shrink-0" />;
}

interface BuildHistoryProps {
  builds: Build[];
  activeBuildId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
}

export function BuildHistory({
  builds,
  activeBuildId,
  onSelect,
  loading,
}: BuildHistoryProps) {
  const [query, setQuery] = useState("");

  const filtered = builds.filter(
    (b) =>
      !query ||
      b.idea.toLowerCase().includes(query.toLowerCase()) ||
      b.id.includes(query)
  );

  return (
    <div className="flex h-full flex-col">
      {/* Search */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search builds…"
            className={cn(
              "w-full rounded-lg border border-border bg-bg-elevated",
              "py-2 pl-8 pr-3 text-xs text-text-primary placeholder:text-text-tertiary",
              "focus:outline-none focus:border-accent/50 transition-colors"
            )}
          />
        </div>
      </div>

      {/* Section label */}
      <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
        Recent Builds
      </p>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {loading && builds.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-4 w-4 animate-spin text-text-tertiary" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-text-tertiary">
            {query ? "No matching builds" : "No builds yet"}
          </p>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-0.5"
          >
            <AnimatePresence>
              {filtered.map((build) => (
                <motion.button
                  key={build.id}
                  variants={staggerItem}
                  layout
                  onClick={() => onSelect(build.id)}
                  className={cn(
                    "w-full rounded-lg px-3 py-2.5 text-left transition-colors",
                    activeBuildId === build.id
                      ? "bg-accent/10 border border-accent/20"
                      : "hover:bg-bg-hover border border-transparent"
                  )}
                >
                  <div className="flex items-start gap-2">
                    <StatusIcon status={build.status} />
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-xs font-medium leading-snug",
                          activeBuildId === build.id
                            ? "text-text-primary"
                            : "text-text-secondary"
                        )}
                      >
                        {truncate(build.idea, 52)}
                      </p>
                      <p className="mt-0.5 text-[10px] text-text-tertiary font-mono">
                        {formatDate(build.started_at)}
                      </p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
