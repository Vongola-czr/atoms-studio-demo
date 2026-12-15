"use client";

import React from "react";
import { Plus, Trash2, FolderKanban, Database } from "lucide-react";
import { AtomsProject } from "@/types/atoms";

interface ProjectSidebarProps {
  projects: AtomsProject[];
  activeProjectId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

export function ProjectSidebar({
  projects,
  activeProjectId,
  onSelect,
  onCreate,
  onDelete,
}: ProjectSidebarProps) {
  return (
    <aside className="w-60 shrink-0 border-r border-zinc-800/80 bg-[#0c0c0f] hidden lg:flex flex-col">
      <div className="p-3 border-b border-zinc-800/80">
        <button
          onClick={onCreate}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          新建项目 Workspace
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <div className="px-2 py-1.5 text-[11px] font-medium text-zinc-500 uppercase tracking-wider flex items-center justify-between">
          <span>我的项目 ({projects.length})</span>
          <span className="flex items-center gap-1 text-[10px] text-emerald-400/90">
            <Database className="w-3 h-3" />
            已持久化
          </span>
        </div>

        {projects.map((p) => {
          const active = p.id === activeProjectId;
          return (
            <div
              key={p.id}
              onClick={() => onSelect(p.id)}
              className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl cursor-pointer transition text-xs ${
                active
                  ? "bg-zinc-800/90 text-zinc-100 border border-zinc-700/70"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <FolderKanban
                  className={`w-3.5 h-3.5 shrink-0 ${
                    active ? "text-indigo-400" : "text-zinc-500"
                  }`}
                />
                <div className="truncate">
                  <div className="font-medium truncate">{p.name}</div>
                  <div className="text-[10px] text-zinc-500">
                    v{p.versions.length} ·{" "}
                    {new Date(p.updatedAt).toLocaleTimeString("zh-CN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
              {projects.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(p.id);
                  }}
                  title="删除项目"
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-zinc-700 text-zinc-500 hover:text-rose-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
