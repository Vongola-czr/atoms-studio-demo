"use client";

import React, { useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  Zap,
  CheckCircle2,
  Loader2,
  FileCode2,
  RotateCcw,
} from "lucide-react";
import { AGENT_PROFILES, STARTER_PROMPTS } from "@/lib/agents";
import { AgentStepLog, ChatMessage } from "@/types/atoms";

interface ChatPanelProps {
  messages: ChatMessage[];
  input: string;
  isGenerating: boolean;
  mode: "standard" | "race";
  liveSteps: AgentStepLog[];
  hasFiles: boolean;
  onInputChange: (val: string) => void;
  onModeChange: (m: "standard" | "race") => void;
  onSend: (promptOverride?: string) => void;
  onSelectVersion?: (versionId: string) => void;
}

const QUICK_REFINEMENTS = [
  "改成浅色极简商务主题",
  "主色调换成赛博紫色",
  "把标题改成「Atoms 智创空间」",
];

function StepTimeline({ steps }: { steps: AgentStepLog[] }) {
  return (
    <div className="mt-2.5 space-y-2 border-l border-zinc-800 pl-3 ml-1.5">
      {steps.map((step) => {
        const agent = AGENT_PROFILES[step.agent];
        return (
          <div key={step.id} className="text-xs">
            <div className="flex items-center gap-2">
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${agent.bgColor} ${agent.color}`}
              >
                {agent.name} · {agent.title}
              </span>
              <span className="text-zinc-200 font-medium">{step.title}</span>
              {step.status === "running" ? (
                <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin ml-auto shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 ml-auto shrink-0" />
              )}
            </div>
            <p className="text-zinc-400 mt-1 leading-relaxed">{step.content}</p>
            {step.filesTouched && step.filesTouched.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {step.filesTouched.map((fp) => (
                  <span
                    key={fp}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300"
                  >
                    <FileCode2 className="w-3 h-3 text-emerald-400" />
                    {fp}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ChatPanel({
  messages,
  input,
  isGenerating,
  mode,
  liveSteps,
  hasFiles,
  onInputChange,
  onModeChange,
  onSend,
  onSelectVersion,
}: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, liveSteps]);

  return (
    <section className="w-full md:w-[420px] xl:w-[460px] shrink-0 flex flex-col border-r border-zinc-800/80 bg-[#0b0b0e] h-full">
      {/* Messages / Empty State */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && liveSteps.length === 0 ? (
          <div className="py-4 space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px] font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                Multi-Agent AI App Builder
              </div>
              <h2 className="text-lg font-bold text-zinc-100">
                描述你的想法，AI 团队为你即刻构建
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Mike、Iris、Bob、Alex 与 Sarah 将协同完成调研、架构、编码与验收，并在右侧实时渲染可交互应用。
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
                一键体验示例场景
              </div>
              <div className="grid grid-cols-1 gap-2">
                {STARTER_PROMPTS.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => onSend(tpl.prompt)}
                    disabled={isGenerating}
                    className="text-left p-3 rounded-xl bg-zinc-900/70 hover:bg-zinc-800/90 border border-zinc-800 hover:border-indigo-500/40 transition group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-100 group-hover:text-indigo-300 transition">
                        {tpl.title}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
                        {tpl.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                      {tpl.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                {msg.role === "user" ? (
                  <div className="max-w-[88%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 bg-indigo-600 text-white text-xs leading-relaxed shadow">
                    {msg.mode === "race" && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mb-1 mr-1.5 rounded bg-white/20 text-[10px] font-semibold">
                        <Zap className="w-2.5 h-2.5" />
                        Race Mode
                      </span>
                    )}
                    {msg.content}
                  </div>
                ) : (
                  <div className="w-full rounded-2xl rounded-tl-sm p-3.5 bg-zinc-900/80 border border-zinc-800 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-indigo-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Atoms 交付报告
                      </span>
                      {msg.versionId && onSelectVersion && (
                        <button
                          onClick={() => onSelectVersion(msg.versionId!)}
                          className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-indigo-300"
                        >
                          <RotateCcw className="w-3 h-3" />
                          切换到此版本
                        </button>
                      )}
                    </div>
                    <p className="text-zinc-200 leading-relaxed">{msg.content}</p>
                    {msg.agentSteps && msg.agentSteps.length > 0 && (
                      <StepTimeline steps={msg.agentSteps} />
                    )}
                  </div>
                )}
              </div>
            ))}

            {isGenerating && liveSteps.length > 0 && (
              <div className="w-full rounded-2xl p-3.5 bg-zinc-900/90 border border-indigo-500/30 text-xs">
                <div className="flex items-center gap-2 text-indigo-300 font-semibold">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  多智能体正在协同构建中...
                </div>
                <StepTimeline steps={liveSteps} />
              </div>
            )}
          </>
        )}
      </div>

      {/* Quick refinements when app exists */}
      {hasFiles && !isGenerating && (
        <div className="px-3 pb-2 flex items-center gap-1.5 overflow-x-auto">
          {QUICK_REFINEMENTS.map((q) => (
            <button
              key={q}
              onClick={() => onSend(q)}
              className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-indigo-300 transition"
            >
              + {q}
            </button>
          ))}
        </div>
      )}

      {/* Input box */}
      <div className="p-3 border-t border-zinc-800/80 bg-[#09090c]">
        <div className="rounded-2xl bg-zinc-900/90 border border-zinc-800 focus-within:border-indigo-500/60 transition p-2.5">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (input.trim() && !isGenerating) onSend();
              }
            }}
            placeholder={
              hasFiles
                ? "继续输入修改指令（如：增加导出按钮、改成浅色主题...）"
                : "描述你想构建的应用（支持中英文）..."
            }
            className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-500 resize-none focus:outline-none leading-relaxed"
          />

          <div className="flex items-center justify-between pt-2 mt-1 border-t border-zinc-800/70">
            <button
              type="button"
              onClick={() =>
                onModeChange(mode === "standard" ? "race" : "standard")
              }
              title="Race Mode：并行生成两套视觉/交互方案供对比选择"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                mode === "race"
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                  : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Zap className="w-3 h-3" />
              {mode === "race" ? "Race Mode 已开启" : "Race Mode"}
            </button>

            <button
              type="button"
              disabled={!input.trim() || isGenerating}
              onClick={() => onSend()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              {isGenerating ? "生成中" : "发送"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
