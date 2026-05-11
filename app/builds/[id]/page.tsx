"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Zap } from "lucide-react";
import Link from "next/link";
import { getBuild } from "@/lib/api";
import type { Build } from "@/lib/api";
import { useStream } from "@/hooks/useStream";
import { AgentCard } from "@/components/build/AgentCard";
import { BuildLog } from "@/components/build/BuildLog";
import { StatusBadge } from "@/components/build/StatusBadge";
import { formatDate, formatDuration } from "@/lib/utils";
import { staggerContainer, staggerItem } from "@/components/animations/variants";

const AGENT_ORDER = ["architect", "scaffold", "coder", "security", "deploy"] as const;

export default function BuildPage({ params }: { params: { id: string } }) {
  const [build, setBuild] = useState<Build | null>(null);
  const [notFound, setNotFound] = useState(false);

  const { logLines, buildState, agents } = useStream(
    build?.status === "running" ? params.id : null
  );

  useEffect(() => {
    getBuild(params.id)
      .then(setBuild)
      .catch(() => setNotFound(true));
  }, [params.id]);

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold">Build not found</p>
          <Link href="/" className="mt-3 inline-block text-sm text-accent hover:underline">
            ← Back to ForgeOS
          </Link>
        </div>
      </div>
    );
  }

  if (!build) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-accent border-t-transparent animate-spin" />
      </div>
    );
  }

  const isRunning = build.status === "running";

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-6">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <span className="text-border">|</span>
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-accent">
              <Zap className="h-3 w-3 text-white" />
            </div>
            <span className="text-sm font-semibold">ForgeOS</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <StatusBadge status={build.status} />
            <span className="font-mono text-xs text-text-tertiary">{build.id}</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-5xl px-6 py-8 space-y-8">
        {/* Build meta */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold text-text-primary">{build.idea}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-tertiary font-mono">
            <span>Started: {formatDate(build.started_at)}</span>
            {build.finished_at && (
              <>
                <span>·</span>
                <span>Finished: {formatDate(build.finished_at)}</span>
                <span>·</span>
                <span>Duration: {formatDuration(build.started_at, build.finished_at)}</span>
              </>
            )}
            <span>·</span>
            <span>Workdir: <code className="bg-bg-elevated px-1 rounded">{build.workdir}</code></span>
          </div>
        </motion.div>

        {/* Agent cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {AGENT_ORDER.map((name) => {
            const agent = agents[name];
            if (!agent) return null;
            return (
              <AgentCard key={name} agent={agent} allLines={logLines} />
            );
          })}
        </motion.div>

        {/* Build log */}
        <motion.div variants={staggerItem} initial="hidden" animate="visible">
          <BuildLog lines={logLines} isRunning={isRunning} />
        </motion.div>
      </main>
    </div>
  );
}
