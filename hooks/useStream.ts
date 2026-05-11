"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AgentPhase } from "@/lib/utils";
import { detectAgent } from "@/lib/utils";

export interface LogLine {
  id: number;
  text: string;
  agent: AgentPhase;
}

export type AgentStatus = "pending" | "running" | "success" | "failed";

export interface AgentState {
  name: AgentPhase;
  status: AgentStatus;
  startedAt: number | null;
  finishedAt: number | null;
  lines: number[];
}

const AGENT_ORDER: AgentPhase[] = [
  "architect",
  "scaffold",
  "coder",
  "security",
  "deploy",
];

export type BuildState = "idle" | "running" | "success" | "failed";

const MAX_RECONNECTS = 20;
const RECONNECT_BASE_MS = 2000;

export function useStream(buildId: string | null) {
  const [logLines, setLogLines] = useState<LogLine[]>([]);
  const [buildState, setBuildState] = useState<BuildState>("idle");
  const [agents, setAgents] = useState<Record<string, AgentState>>(() =>
    Object.fromEntries(
      AGENT_ORDER.map((name) => [
        name!,
        { name, status: "pending", startedAt: null, finishedAt: null, lines: [] },
      ])
    )
  );
  const esRef = useRef<EventSource | null>(null);
  const lineCounterRef = useRef(0);
  const reconnectCountRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneRef = useRef(false);

  const reset = useCallback(() => {
    setLogLines([]);
    setBuildState("idle");
    setAgents(
      Object.fromEntries(
        AGENT_ORDER.map((name) => [
          name!,
          { name, status: "pending", startedAt: null, finishedAt: null, lines: [] },
        ])
      )
    );
    lineCounterRef.current = 0;
    reconnectCountRef.current = 0;
    doneRef.current = false;
  }, []);

  const processMessage = useCallback((data: { type: string; text?: string; status?: string }) => {
    if (data.type === "log" && data.text !== undefined) {
      const id = lineCounterRef.current++;
      const agent = detectAgent(data.text);
      const line: LogLine = { id, text: data.text, agent };

      setLogLines((prev) => [...prev, line]);

      if (agent) {
        const lower = data.text.toLowerCase();
        setAgents((prev) => {
          const cur = prev[agent];
          if (!cur) return prev;
          let updated = { ...cur };

          if (
            (lower.includes("starting") || lower.includes("→ " + agent + " running")) &&
            cur.status === "pending"
          ) {
            updated = { ...updated, status: "running", startedAt: Date.now() };
          } else if (lower.includes("succeeded") || lower.includes("success")) {
            updated = { ...updated, status: "success", finishedAt: Date.now() };
          } else if (lower.includes("failed") || lower.includes("crashed")) {
            updated = { ...updated, status: "failed", finishedAt: Date.now() };
          } else if (cur.status === "pending") {
            updated = { ...updated, status: "running", startedAt: Date.now() };
          }

          updated = { ...updated, lines: [...cur.lines, id] };
          return { ...prev, [agent]: updated };
        });
      }
    } else if (data.type === "done") {
      doneRef.current = true;
      setBuildState(data.status === "success" ? "success" : "failed");
    }
  }, []);

  useEffect(() => {
    if (!buildId) return;

    reset();
    setBuildState("running");

    function connect() {
      if (doneRef.current) return;

      const url = `/api/builds/${buildId}/stream`;
      const es = new EventSource(url);
      esRef.current = es;

      es.onmessage = (evt) => {
        reconnectCountRef.current = 0;
        try {
          const data = JSON.parse(evt.data);
          processMessage(data);
          if (data.type === "done") {
            es.close();
          }
        } catch {
          // ignore malformed events
        }
      };

      es.onerror = () => {
        es.close();
        esRef.current = null;

        if (doneRef.current) return;

        reconnectCountRef.current++;
        if (reconnectCountRef.current <= MAX_RECONNECTS) {
          const delay = Math.min(
            RECONNECT_BASE_MS * Math.pow(1.5, reconnectCountRef.current - 1),
            15000
          );
          console.log(
            `[ForgeOS] SSE reconnecting (${reconnectCountRef.current}/${MAX_RECONNECTS}) in ${Math.round(delay)}ms`
          );
          reconnectTimerRef.current = setTimeout(connect, delay);
        } else {
          fetch(`/api/builds/${buildId}`, { cache: "no-store" })
            .then((r) => r.json())
            .then((build) => {
              if (build.status === "success") {
                setBuildState("success");
              } else if (build.status === "failed") {
                setBuildState("failed");
              } else {
                setBuildState("failed");
              }
            })
            .catch(() => {
              setBuildState("failed");
            });
        }
      };
    }

    connect();

    return () => {
      doneRef.current = true;
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };
  }, [buildId, reset, processMessage]);

  return { logLines, buildState, agents };
}
