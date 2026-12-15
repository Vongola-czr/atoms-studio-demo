"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Settings, Cpu, Sparkles } from "lucide-react";
import { AgentTeamBar } from "@/components/AgentTeamBar";
import { ChatPanel } from "@/components/ChatPanel";
import { ProjectSidebar } from "@/components/ProjectSidebar";
import { SettingsModal } from "@/components/SettingsModal";
import { WorkspacePanel } from "@/components/WorkspacePanel";
import { DEFAULT_VISUAL_CONFIG } from "@/lib/agents";
import {
  DEFAULT_LLM_SETTINGS,
  deleteProjectFromStore,
  getActiveProjectId,
  loadAllProjects,
  loadLLMSettings,
  saveLLMSettings,
  saveProjectToStore,
  setActiveProjectId,
} from "@/lib/storage";
import {
  AgentRole,
  AgentStepLog,
  AtomsProject,
  ChatMessage,
  LLMSettings,
  ProjectFile,
  RaceCandidate,
  SSEEventPayload,
  VisualThemeConfig,
} from "@/types/atoms";

function createBlankProject(index = 1): AtomsProject {
  const now = Date.now();
  return {
    id: `proj_${now}_${Math.random().toString(36).slice(2, 6)}`,
    name: `Atoms 项目 #${index}`,
    description: "Multi-Agent AI Workspace",
    createdAt: now,
    updatedAt: now,
    messages: [],
    files: [],
    versions: [],
    activeVersionId: "",
    visualConfig: { ...DEFAULT_VISUAL_CONFIG },
  };
}

export default function AtomsStudioPage() {
  const [projects, setProjects] = useState<AtomsProject[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [hydrated, setHydrated] = useState(false);

  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"standard" | "race">("standard");
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeAgent, setActiveAgent] = useState<AgentRole | null>(null);
  const [liveSteps, setLiveSteps] = useState<AgentStepLog[]>([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [llmSettings, setLlmSettings] =
    useState<LLMSettings>(DEFAULT_LLM_SETTINGS);

  // Hydrate from IndexedDB & localStorage
  useEffect(() => {
    (async () => {
      setLlmSettings(loadLLMSettings());
      const loaded = await loadAllProjects();
      if (loaded.length > 0) {
        setProjects(loaded);
        const savedActive = getActiveProjectId();
        const found = loaded.find((p) => p.id === savedActive);
        setActiveId(found ? found.id : loaded[0].id);
      } else {
        const first = createBlankProject(1);
        await saveProjectToStore(first);
        setActiveProjectId(first.id);
        setProjects([first]);
        setActiveId(first.id);
      }
      setHydrated(true);
    })();
  }, []);

  const activeProject =
    projects.find((p) => p.id === activeId) || projects[0] || null;

  const updateProject = useCallback(
    (updater: (prev: AtomsProject) => AtomsProject) => {
      setProjects((prevList) => {
        const nextList = prevList.map((p) => {
          if (p.id !== activeId) return p;
          const updated = updater(p);
          saveProjectToStore(updated);
          return updated;
        });
        return nextList;
      });
    },
    [activeId]
  );

  const handleCreateProject = async () => {
    const next = createBlankProject(projects.length + 1);
    await saveProjectToStore(next);
    setActiveProjectId(next.id);
    setProjects((prev) => [next, ...prev]);
    setActiveId(next.id);
  };

  const handleSelectProject = (id: string) => {
    setActiveId(id);
    setActiveProjectId(id);
  };

  const handleDeleteProject = async (id: string) => {
    if (projects.length <= 1) return;
    await deleteProjectFromStore(id);
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);
    if (activeId === id && remaining[0]) {
      setActiveId(remaining[0].id);
      setActiveProjectId(remaining[0].id);
    }
  };

  const handleSend = async (promptOverride?: string) => {
    if (!activeProject || isGenerating) return;
    const text = (promptOverride ?? input).trim();
    if (!text) return;

    if (!promptOverride) setInput("");

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      role: "user",
      content: text,
      timestamp: Date.now(),
      mode,
    };

    const isFirstPrompt = activeProject.messages.length === 0;
    const nextTitle = isFirstPrompt
      ? text.slice(0, 22) + (text.length > 22 ? "..." : "")
      : activeProject.name;

    updateProject((p) => ({
      ...p,
      name: nextTitle,
      updatedAt: Date.now(),
      messages: [...p.messages, userMsg],
      raceCandidates: undefined,
    }));

    setIsGenerating(true);
    setLiveSteps([]);
    setActiveAgent("mike");

    const collectedSteps: AgentStepLog[] = [];
    let streamedFiles: ProjectFile[] = [...activeProject.files];
    let raceCandidates: RaceCandidate[] | undefined;

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          mode,
          existingFiles: activeProject.files,
          llmSettings,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("请求生成服务失败");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";

        for (const chunk of parts) {
          const line = chunk.trim();
          if (!line.startsWith("data: ")) continue;
          const payload = JSON.parse(line.slice(6)) as SSEEventPayload;

          if (payload.type === "agent_step") {
            setActiveAgent(payload.step.agent);
            const idx = collectedSteps.findIndex(
              (s) =>
                s.agent === payload.step.agent &&
                s.phase === payload.step.phase
            );
            if (idx >= 0) {
              collectedSteps[idx] = payload.step;
            } else {
              collectedSteps.push(payload.step);
            }
            setLiveSteps([...collectedSteps]);
          } else if (payload.type === "file_update") {
            const idx = streamedFiles.findIndex(
              (f) => f.path === payload.file.path
            );
            if (idx >= 0) streamedFiles[idx] = payload.file;
            else streamedFiles.push(payload.file);

            const snapshot = [...streamedFiles];
            updateProject((p) => ({
              ...p,
              files: snapshot,
              updatedAt: Date.now(),
            }));
          } else if (payload.type === "race_candidates") {
            raceCandidates = payload.candidates;
          } else if (payload.type === "done") {
            const versionNum = activeProject.versions.length + 1;
            const newVersionId = `v_${Date.now()}`;
            const newVersion = {
              id: newVersionId,
              label: `v${versionNum} · ${text.slice(0, 14)}`,
              prompt: text,
              createdAt: Date.now(),
              files: payload.files,
            };

            const assistantMsg: ChatMessage = {
              id: `msg_a_${Date.now()}`,
              role: "assistant",
              content: payload.summary,
              timestamp: Date.now(),
              agentSteps: [...collectedSteps],
              versionId: newVersionId,
              mode,
            };

            updateProject((p) => ({
              ...p,
              files: payload.files,
              versions: [...p.versions, newVersion],
              activeVersionId: newVersionId,
              messages: [...p.messages, assistantMsg],
              raceCandidates,
              updatedAt: Date.now(),
            }));
          } else if (payload.type === "error") {
            throw new Error(payload.error);
          }
        }
      }
    } catch (err) {
      const errMsg: ChatMessage = {
        id: `msg_err_${Date.now()}`,
        role: "assistant",
        content: `生成过程中出现异常：${
          err instanceof Error ? err.message : "未知错误"
        }`,
        timestamp: Date.now(),
      };
      updateProject((p) => ({
        ...p,
        messages: [...p.messages, errMsg],
        updatedAt: Date.now(),
      }));
    } finally {
      setIsGenerating(false);
      setActiveAgent(null);
      setLiveSteps([]);
    }
  };

  const handleSelectVersion = (versionId: string) => {
    if (!activeProject) return;
    const target = activeProject.versions.find((v) => v.id === versionId);
    if (!target) return;
    updateProject((p) => ({
      ...p,
      activeVersionId: target.id,
      files: target.files,
      updatedAt: Date.now(),
    }));
  };

  const handleAdoptRaceCandidate = (cand: RaceCandidate) => {
    if (!activeProject) return;
    const versionNum = activeProject.versions.length + 1;
    const newVersionId = `v_${Date.now()}`;
    updateProject((p) => ({
      ...p,
      files: cand.files,
      raceCandidates: undefined,
      activeVersionId: newVersionId,
      versions: [
        ...p.versions,
        {
          id: newVersionId,
          label: `v${versionNum} · 采纳${cand.styleTag}`,
          prompt: `采纳 ${cand.label}`,
          createdAt: Date.now(),
          files: cand.files,
        },
      ],
      updatedAt: Date.now(),
    }));
  };

  if (!hydrated || !activeProject) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#09090b] text-zinc-400 text-xs">
        正在加载 Atoms Studio Workspace...
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#09090b]">
      {/* Top Navbar */}
      <header className="h-14 px-4 border-b border-zinc-800/80 bg-[#0c0c0f] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-zinc-100 tracking-tight">
                Atoms Studio
              </h1>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-medium">
                Multi-Agent Demo
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 hidden sm:block">
              Idea → Multi-Agent Collaboration → Live Web App
            </p>
          </div>
        </div>

        <div className="hidden md:block flex-1 min-w-0 max-w-2xl">
          <AgentTeamBar activeAgent={activeAgent} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 transition"
          >
            <Cpu
              className={`w-3.5 h-3.5 ${
                llmSettings.apiKey ? "text-emerald-400" : "text-indigo-400"
              }`}
            />
            <span className="hidden sm:inline">
              {llmSettings.apiKey ? llmSettings.model : "内置智能引擎"}
            </span>
            <Settings className="w-3.5 h-3.5 text-zinc-400" />
          </button>
        </div>
      </header>

      {/* Main 3-Pane IDE Layout */}
      <main className="flex-1 flex min-h-0 overflow-hidden">
        <ProjectSidebar
          projects={projects}
          activeProjectId={activeProject.id}
          onSelect={handleSelectProject}
          onCreate={handleCreateProject}
          onDelete={handleDeleteProject}
        />

        <ChatPanel
          messages={activeProject.messages}
          input={input}
          isGenerating={isGenerating}
          mode={mode}
          liveSteps={liveSteps}
          hasFiles={activeProject.files.length > 0}
          onInputChange={setInput}
          onModeChange={setMode}
          onSend={handleSend}
          onSelectVersion={handleSelectVersion}
        />

        <WorkspacePanel
          projectName={activeProject.name}
          files={activeProject.files}
          versions={activeProject.versions}
          activeVersionId={activeProject.activeVersionId}
          visualConfig={activeProject.visualConfig}
          raceCandidates={activeProject.raceCandidates}
          onFilesChange={(nextFiles) =>
            updateProject((p) => ({
              ...p,
              files: nextFiles,
              updatedAt: Date.now(),
            }))
          }
          onVisualConfigChange={(nextConfig: VisualThemeConfig) =>
            updateProject((p) => ({
              ...p,
              visualConfig: nextConfig,
              updatedAt: Date.now(),
            }))
          }
          onSelectVersion={handleSelectVersion}
          onAdoptRaceCandidate={handleAdoptRaceCandidate}
        />
      </main>

      <SettingsModal
        open={settingsOpen}
        settings={llmSettings}
        onClose={() => setSettingsOpen(false)}
        onSave={(next) => {
          setLlmSettings(next);
          saveLLMSettings(next);
        }}
      />
    </div>
  );
}
