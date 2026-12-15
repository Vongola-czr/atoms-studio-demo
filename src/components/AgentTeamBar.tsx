"use client";

import React from "react";
import { AGENT_PROFILES } from "@/lib/agents";
import { AgentRole } from "@/types/atoms";

interface AgentTeamBarProps {
  activeAgent: AgentRole | null;
}

const ORDER: AgentRole[] = ["mike", "iris", "bob", "alex", "sarah"];

export function AgentTeamBar({ activeAgent }: AgentTeamBarProps) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {ORDER.map((id) => {
        const agent = AGENT_PROFILES[id];
        const isActive = activeAgent === id;
        return (
          <div
            key={id}
            title={`${agent.name} (${agent.title}): ${agent.description}`}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs transition-all shrink-0 ${
              isActive
                ? `${agent.bgColor} ${agent.color} ring-2 ring-indigo-500/40 scale-[1.03]`
                : "bg-zinc-900/70 border-zinc-800 text-zinc-400"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                isActive ? "bg-white/15" : "bg-zinc-800"
              }`}
            >
              {agent.avatar}
            </span>
            <span className="font-medium">{agent.name}</span>
            <span className="hidden xl:inline text-[10px] opacity-70">
              {agent.title}
            </span>
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
            )}
          </div>
        );
      })}
    </div>
  );
}
