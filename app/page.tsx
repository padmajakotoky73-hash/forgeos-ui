"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, useScroll, useTransform, useInView } from "framer-motion";
import { CheckCircle2, XCircle, Zap, Terminal, RefreshCw, BrainCircuit, Layers, Code2, ShieldCheck, Rocket, ChevronDown } from "lucide-react";

const HeroScene = dynamic(
  () => import("@/components/3d/HeroScene").then((m) => m.HeroScene),
  { ssr: false, loading: () => <div className="h-full w-full" /> }
);

import { Sidebar } from "@/components/sidebar/Sidebar";
import { IdeaInput } from "@/components/build/IdeaInput";
import { AgentCard } from "@/components/build/AgentCard";
import { BuildLog } from "@/components/build/BuildLog";
import { StatusBadge } from "@/components/build/StatusBadge";
import { useBuildHistory } from "@/hooks/useBuildHistory";
import { useStream } from "@/hooks/useStream";
import { startBuild } from "@/lib/api";
import { cn, formatDuration } from "@/lib/utils";

const AGENT_ORDER = ["architect", "scaffold", "coder", "security", "deploy"] as const;

const AGENT_META = [
  { key: "architect", label: "Architect",  desc: "Spec, stack, and task decomposition",       Icon: BrainCircuit, color: "#6366f1", bg: "rgba(99,102,241,0.08)" },
  { key: "scaffold",  label: "Scaffold",   desc: "Project skeleton and config files",          Icon: Layers,       color: "#34d399", bg: "rgba(52,211,153,0.08)" },
  { key: "coder",     label: "Coder",      desc: "Full implementation and tests",              Icon: Code2,        color: "#a855f7", bg: "rgba(168,85,247,0.08)" },
  { key: "security",  label: "Security",   desc: "Audit, RLS policies, secrets hardening",    Icon: ShieldCheck,  color: "#f87171", bg: "rgba(248,113,113,0.08)" },
  { key: "deploy",    label: "Deploy",     desc: "GitHub, Railway, and Vercel pipeline",       Icon: Rocket,       color: "#fbbf24", bg: "rgba(251,191,36,0.08)"  },
] as const;

// ─── Agent pill for hero ──────────────────────────────────────────────────────
function AgentPill({ name, color, delay }: { name: string; color: string; delay: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 8, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="rounded-full border px-3 py-1 text-xs font-medium capitalize backdrop-blur-sm"
      style={{ borderColor: color + "40", color, backgroundColor: color + "12" }}
    >
      {name}
    </motion.span>
  );
}

// ─── Agent showcase card (in scroll section) ──────────────────────────────────
function AgentShowcase({ meta, index }: { meta: typeof AGENT_META[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative rounded-2xl border overflow-hidden group"
      style={{ borderColor: meta.color + "20", background: meta.bg }}
    >
      {/* Glow on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ boxShadow: `inset 0 0 40px ${meta.color}18` }}
      />
      <div className="p-5">
        <div
          className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: meta.color + "20", border: `1px solid ${meta.color}30` }}
        >
          <meta.Icon className="h-5 w-5" style={{ color: meta.color }} />
        </div>
        <p className="text-sm font-semibold text-text-primary">{meta.label}</p>
        <p className="mt-1 text-xs text-text-tertiary leading-relaxed">{meta.desc}</p>
      </div>
      {/* Bottom accent line */}
      <div className="h-px w-full" style={{ background: `linear-gradient(90deg, transparent, ${meta.color}60, transparent)` }} />
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function Home() {
  const [activeBuildId, setActiveBuildId] = useState<string | null>(null);
  const [currentIdea, setCurrentIdea]     = useState<string>("");
  const [submitting, setSubmitting]       = useState(false);
  const [error, setError]                 = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const { builds, loading: historyLoading, refresh } = useBuildHistory(4000);
  const { logLines, buildState, agents } = useStream(activeBuildId);

  const { scrollY } = useScroll({ container: scrollRef });
  const heroOpacity = useTransform(scrollY, [0, 280], [1, 0]);
  const heroScale   = useTransform(scrollY, [0, 280], [1, 0.90]);
  const heroY       = useTransform(scrollY, [0, 280], [0, -40]);

  const handleSubmit = useCallback(async (idea: string) => {
    setSubmitting(true);
    setError(null);
    setCurrentIdea(idea);
    try {
      const { id } = await startBuild(idea);
      setActiveBuildId(id);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach ForgeOS API on :8000");
      setCurrentIdea("");
    } finally {
      setSubmitting(false);
    }
  }, [refresh]);

  const handleNewBuild = useCallback(() => {
    setActiveBuildId(null);
    setCurrentIdea("");
    setError(null);
  }, []);

  const handleSelectBuild = useCallback((id: string) => {
    setActiveBuildId(id);
    setCurrentIdea(builds.find((b) => b.id === id)?.idea ?? "");
  }, [builds]);

  const isBuilding = buildState === "running";
  const isIdle     = !activeBuildId;
  const elapsed    = activeBuildId
    ? formatDuration(builds.find((b) => b.id === activeBuildId)?.started_at ?? new Date().toISOString())
    : "";

  return (
    <div className="flex h-screen overflow-hidden relative z-10">
      <Sidebar
        builds={builds}
        activeBuildId={activeBuildId}
        onSelectBuild={handleSelectBuild}
        onNewBuild={handleNewBuild}
        loading={historyLoading}
      />

      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-6 backdrop-blur-sm bg-bg/60 z-10">
          <div className="flex items-center gap-3">
            {activeBuildId && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2.5"
              >
                <StatusBadge status={buildState === "idle" ? "pending" : buildState} />
                <span className="text-sm text-text-secondary font-mono tracking-tight">{activeBuildId}</span>
                {elapsed && <span className="text-xs text-text-tertiary font-mono">{elapsed}</span>}
              </motion.div>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-text-tertiary">
            <span className="font-mono font-semibold tracking-widest text-text-secondary">FORGEOS</span>
            <span className="opacity-30">·</span>
            <span className="font-mono">v0.1</span>
          </div>
        </div>

        {/* Scrollable content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth">
          <AnimatePresence mode="wait">
            {isIdle ? (
              /* ── IDLE: hero + scroll sections ──────────────────────── */
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.4 }}
              >
                {/* ── Hero section ── */}
                <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
                  {/* 3D canvas background */}
                  <motion.div
                    style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
                    className="absolute inset-0 pointer-events-none"
                  >
                    <HeroScene className="h-full w-full" />
                  </motion.div>

                  {/* Hero content */}
                  <div className="relative z-10 flex flex-col items-center px-6 py-20">
                    {/* Logo */}
                    <motion.div
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.1, duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
                      className="mb-8 flex items-center gap-3"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent shadow-[0_0_28px_rgba(168,85,247,0.55)]">
                        <Zap className="h-5.5 w-5.5 text-white" />
                      </div>
                      <span className="text-3xl font-bold tracking-tight text-glow">ForgeOS</span>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.7 }}
                      className="mb-4 max-w-xl text-center leading-[1.1] tracking-tight"
                      style={{ fontSize: "clamp(2.8rem, 6vw, 4.5rem)", fontWeight: 700 }}
                    >
                      <span className="text-text-primary">Idea </span>
                      <span style={{ color: "#a855f7" }}>→</span>
                      <span className="text-text-primary"> Product</span>
                    </motion.h1>

                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.32, duration: 0.6 }}
                      className="mb-10 text-center text-base text-text-secondary max-w-md leading-relaxed"
                    >
                      Five autonomous AI agents. One sentence in. Full SaaS out.
                    </motion.p>

                    {/* Agent pills */}
                    <div className="mb-10 flex items-center gap-2 flex-wrap justify-center">
                      {AGENT_META.map((a, i) => (
                        <AgentPill key={a.key} name={a.label} color={a.color} delay={0.38 + i * 0.06} />
                      ))}
                    </div>

                    {/* Error */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mb-6 flex items-start gap-2 rounded-xl border border-status-error/30 bg-status-error/8 px-4 py-3 text-sm text-status-error w-full max-w-2xl backdrop-blur-sm"
                        >
                          <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
                          <span>{error}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <IdeaInput onSubmit={handleSubmit} isLoading={submitting} />

                    {/* Scroll hint */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.2, duration: 0.8 }}
                      className="mt-16 flex flex-col items-center gap-2 text-text-tertiary"
                    >
                      <span className="text-xs tracking-widest uppercase font-medium opacity-50">Explore agents</span>
                      <motion.div
                        animate={{ y: [0, 6, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <ChevronDown className="h-4 w-4 opacity-40" />
                      </motion.div>
                    </motion.div>
                  </div>
                </div>

                {/* ── Agent showcase section ── */}
                <div className="relative px-6 py-20 max-w-5xl mx-auto">
                  {/* Section header */}
                  <div className="mb-12 text-center">
                    <motion.p
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ duration: 0.6 }}
                      className="text-xs font-semibold tracking-[0.2em] uppercase text-accent/70 mb-3"
                    >
                      The Pipeline
                    </motion.p>
                    <motion.h2
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ delay: 0.1, duration: 0.6 }}
                      className="text-3xl font-bold text-text-primary"
                    >
                      Five agents. One build.
                    </motion.h2>
                    <motion.p
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ delay: 0.2, duration: 0.6 }}
                      className="mt-3 text-base text-text-secondary max-w-md mx-auto"
                    >
                      Each agent is a specialist. Together they go from idea to deployed product in minutes.
                    </motion.p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {AGENT_META.map((meta, i) => (
                      <AgentShowcase key={meta.key} meta={meta} index={i} />
                    ))}
                  </div>

                  {/* CTA */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                    className="mt-12 flex justify-center"
                  >
                    <button
                      onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
                      className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold bg-accent text-white shadow-[0_0_20px_rgba(168,85,247,0.35)] hover:bg-accent-hover transition-all"
                    >
                      <Zap className="h-4 w-4" />
                      Start building
                    </button>
                  </motion.div>
                </div>

                {/* ── Stats strip ── */}
                <div className="border-t border-border px-6 py-10">
                  <div className="max-w-3xl mx-auto grid grid-cols-3 gap-8 text-center">
                    {[
                      { label: "Agents", value: "5" },
                      { label: "Avg build time", value: "~25m" },
                      { label: "Output", value: "Full SaaS" },
                    ].map((stat, i) => (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1, duration: 0.5 }}
                      >
                        <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
                        <p className="text-xs text-text-tertiary mt-1">{stat.label}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              /* ── ACTIVE BUILD ──────────────────────────────────────── */
              <motion.div
                key={activeBuildId}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="px-6 py-6 space-y-5 max-w-5xl mx-auto"
              >
                {/* Build header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h1 className="text-lg font-semibold text-text-primary leading-snug">{currentIdea}</h1>
                    <p className="mt-1 font-mono text-xs text-text-tertiary">{activeBuildId}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-3">
                    {buildState === "success" && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-1.5 text-status-success text-sm font-semibold"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Build complete
                      </motion.div>
                    )}
                    {buildState === "failed" && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-1.5 text-status-error text-sm font-semibold"
                      >
                        <XCircle className="h-4 w-4" />
                        Build failed
                      </motion.div>
                    )}
                    <StatusBadge status={isBuilding ? "running" : buildState === "idle" ? "pending" : buildState} />
                  </div>
                </div>

                {/* Agent cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {AGENT_ORDER.map((name) => {
                    const agent = agents[name];
                    if (!agent) return null;
                    return <AgentCard key={name} agent={agent} allLines={logLines} />;
                  })}
                </div>

                {/* Build log */}
                <BuildLog lines={logLines} isRunning={isBuilding} />

                {/* Post-build actions */}
                <AnimatePresence>
                  {(buildState === "success" || buildState === "failed") && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex gap-3 pb-4"
                    >
                      <button
                        onClick={handleNewBuild}
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold bg-accent text-white hover:bg-accent-hover transition-colors glow-purple"
                      >
                        <Zap className="h-4 w-4" />
                        New Build
                      </button>
                      {buildState === "failed" && (
                        <button
                          onClick={() => handleSubmit(currentIdea)}
                          className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium bg-bg-elevated text-text-secondary border border-border hover:bg-bg-hover transition-colors"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Retry
                        </button>
                      )}
                      <a
                        href={`/builds/${activeBuildId}`}
                        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium bg-bg-elevated text-text-secondary border border-border hover:bg-bg-hover transition-colors"
                      >
                        <Terminal className="h-4 w-4" />
                        View Details
                      </a>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
