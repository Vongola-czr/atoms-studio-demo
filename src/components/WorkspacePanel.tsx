"use client";

import React, { useMemo, useState, useEffect } from "react";
import JSZip from "jszip";
import {
  Eye,
  Code2,
  Sliders,
  Zap,
  Monitor,
  Tablet,
  Smartphone,
  Download,
  ExternalLink,
  RefreshCw,
  Play,
  History,
  Check,
} from "lucide-react";
import { buildPreviewHtml } from "@/lib/sandbox-builder";
import {
  AppVersion,
  ProjectFile,
  RaceCandidate,
  VisualThemeConfig,
} from "@/types/atoms";

interface WorkspacePanelProps {
  projectName: string;
  files: ProjectFile[];
  versions: AppVersion[];
  activeVersionId: string;
  visualConfig: VisualThemeConfig;
  raceCandidates?: RaceCandidate[];
  onFilesChange: (files: ProjectFile[]) => void;
  onVisualConfigChange: (next: VisualThemeConfig) => void;
  onSelectVersion: (versionId: string) => void;
  onAdoptRaceCandidate: (candidate: RaceCandidate) => void;
}

type TabMode = "preview" | "code" | "visual" | "race";
type ViewportSize = "desktop" | "tablet" | "mobile";

const COLOR_SWATCHES = [
  "#6366f1",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#a855f7",
];

const BG_SWATCHES = [
  { label: "深邃夜空", value: "#0b0f19" },
  { label: "极简纯黑", value: "#09090b" },
  { label: "清爽白", value: "#f8fafc" },
  { label: "暖灰纸", value: "#f4f4f5" },
];

export function WorkspacePanel({
  projectName,
  files,
  versions,
  activeVersionId,
  visualConfig,
  raceCandidates,
  onFilesChange,
  onVisualConfigChange,
  onSelectVersion,
  onAdoptRaceCandidate,
}: WorkspacePanelProps) {
  const [tab, setTab] = useState<TabMode>("preview");
  const [viewport, setViewport] = useState<ViewportSize>("desktop");
  const [selectedPath, setSelectedPath] = useState<string>("index.html");
  const [draftCode, setDraftCode] = useState<string>("");
  const [refreshKey, setRefreshKey] = useState<number>(0);

  useEffect(() => {
    if (raceCandidates && raceCandidates.length > 0) {
      setTab("race");
    }
  }, [raceCandidates]);

  useEffect(() => {
    const target = files.find((f) => f.path === selectedPath) || files[0];
    if (target) {
      setSelectedPath(target.path);
      setDraftCode(target.content);
    }
  }, [files, selectedPath]);

  const previewHtml = useMemo(
    () => buildPreviewHtml(files, visualConfig),
    [files, visualConfig]
  );

  const handleApplyCode = () => {
    const next = files.map((f) =>
      f.path === selectedPath ? { ...f, content: draftCode } : f
    );
    onFilesChange(next);
    setRefreshKey((k) => k + 1);
  };

  const handleExportZip = async () => {
    const zip = new JSZip();
    files.forEach((f) => zip.file(f.path, f.content));
    zip.file("preview-standalone.html", previewHtml);
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${projectName.replace(/\s+/g, "-").toLowerCase() || "atoms-app"}.zip`;
    a.click();
  };

  const handleOpenNewTab = () => {
    const blob = new Blob([previewHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const viewportWidthClass =
    viewport === "mobile"
      ? "w-[375px] h-[667px] rounded-2xl border border-zinc-700 shadow-2xl"
      : viewport === "tablet"
      ? "w-[768px] h-full rounded-xl border border-zinc-700 shadow-2xl"
      : "w-full h-full";

  return (
    <section className="flex-1 flex flex-col bg-[#09090b] min-w-0 h-full">
      {/* Top Toolbar */}
      <div className="h-12 px-3 border-b border-zinc-800/80 flex items-center justify-between gap-2 bg-[#0c0c0f]">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setTab("preview")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              tab === "preview"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
          <button
            onClick={() => setTab("code")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              tab === "code"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Code
          </button>
          <button
            onClick={() => setTab("visual")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              tab === "visual"
                ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Visual Editor
          </button>
          {raceCandidates && raceCandidates.length > 0 && (
            <button
              onClick={() => setTab("race")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                tab === "race"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "text-amber-400/80 hover:text-amber-300"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Race 对比 ({raceCandidates.length})
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {tab === "preview" && (
            <div className="hidden sm:flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
              <button
                onClick={() => setViewport("desktop")}
                title="桌面视图"
                className={`p-1 rounded ${
                  viewport === "desktop"
                    ? "bg-zinc-700 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewport("tablet")}
                title="平板视图"
                className={`p-1 rounded ${
                  viewport === "tablet"
                    ? "bg-zinc-700 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewport("mobile")}
                title="手机视图"
                className={`p-1 rounded ${
                  viewport === "mobile"
                    ? "bg-zinc-700 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {versions.length > 0 && (
            <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1">
              <History className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={activeVersionId}
                onChange={(e) => onSelectVersion(e.target.value)}
                className="bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer"
              >
                {versions.map((v) => (
                  <option key={v.id} value={v.id} className="bg-zinc-900">
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            title="刷新预览"
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleOpenNewTab}
            title="在新标签页打开"
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleExportZip}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">导出 ZIP</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {files.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-zinc-500">
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-3">
              <Eye className="w-5 h-5 text-indigo-400" />
            </div>
            <p className="text-sm font-medium text-zinc-300">
              等待智能体生成应用...
            </p>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm">
              在左侧选择示例模板或输入任意想法，生成的应用将在此处实时渲染并提供源码编辑与 Visual Editor。
            </p>
          </div>
        ) : tab === "preview" ? (
          <div className="w-full h-full flex items-center justify-center bg-[#060608] p-2 overflow-auto">
            <iframe
              key={`${refreshKey}-${activeVersionId}`}
              title="Atoms Live Preview"
              srcDoc={previewHtml}
              sandbox="allow-scripts allow-same-origin allow-modals allow-downloads allow-forms"
              className={`bg-white transition-all duration-200 ${viewportWidthClass}`}
            />
          </div>
        ) : tab === "code" ? (
          <div className="h-full flex">
            <div className="w-48 border-r border-zinc-800/80 bg-[#0c0c0f] p-2 space-y-1 shrink-0">
              <div className="px-2 py-1 text-[11px] font-medium text-zinc-500 uppercase">
                项目文件
              </div>
              {files.map((f) => (
                <button
                  key={f.path}
                  onClick={() => {
                    setSelectedPath(f.path);
                    setDraftCode(f.content);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono transition ${
                    selectedPath === f.path
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  {f.path}
                </button>
              ))}
            </div>
            <div className="flex-1 flex flex-col min-w-0">
              <div className="h-10 px-4 border-b border-zinc-800/80 flex items-center justify-between bg-[#0a0a0d]">
                <span className="text-xs font-mono text-zinc-400">
                  {selectedPath}
                </span>
                <button
                  onClick={handleApplyCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  <Play className="w-3 h-3" />
                  保存并运行预览
                </button>
              </div>
              <textarea
                value={draftCode}
                onChange={(e) => setDraftCode(e.target.value)}
                spellCheck={false}
                className="flex-1 w-full bg-[#09090b] text-zinc-200 font-mono text-xs p-4 focus:outline-none resize-none leading-relaxed"
              />
            </div>
          </div>
        ) : tab === "visual" ? (
          <div className="h-full flex flex-col lg:flex-row">
            <div className="w-full lg:w-72 border-b lg:border-b-0 lg:border-r border-zinc-800/80 bg-[#0c0c0f] p-4 space-y-5 overflow-y-auto shrink-0">
              <div>
                <h3 className="text-xs font-semibold text-zinc-200 mb-2">
                  主色调 (Primary Accent)
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      onClick={() =>
                        onVisualConfigChange({ ...visualConfig, primaryColor: c })
                      }
                      style={{ backgroundColor: c }}
                      className={`w-7 h-7 rounded-full border-2 transition ${
                        visualConfig.primaryColor === c
                          ? "border-white scale-110"
                          : "border-transparent"
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    value={visualConfig.primaryColor}
                    onChange={(e) =>
                      onVisualConfigChange({
                        ...visualConfig,
                        primaryColor: e.target.value,
                      })
                    }
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-zinc-200 mb-2">
                  画布背景 (Canvas Theme)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {BG_SWATCHES.map((bg) => (
                    <button
                      key={bg.value}
                      onClick={() =>
                        onVisualConfigChange({
                          ...visualConfig,
                          backgroundColor: bg.value,
                        })
                      }
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs transition ${
                        visualConfig.backgroundColor === bg.value
                          ? "border-indigo-500 bg-indigo-500/10 text-white"
                          : "border-zinc-800 bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: bg.value }}
                      />
                      {bg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-zinc-200 mb-2">
                  组件圆角 (Border Radius)
                </h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["sharp", "rounded", "pill"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() =>
                        onVisualConfigChange({ ...visualConfig, borderRadius: r })
                      }
                      className={`py-1.5 rounded-lg border text-xs capitalize ${
                        visualConfig.borderRadius === r
                          ? "border-indigo-500 bg-indigo-500/15 text-indigo-200"
                          : "border-zinc-800 bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-zinc-200 mb-2">
                  字体风格 (Typography)
                </h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["sans", "serif", "mono"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() =>
                        onVisualConfigChange({ ...visualConfig, fontStyle: f })
                      }
                      className={`py-1.5 rounded-lg border text-xs capitalize ${
                        visualConfig.fontStyle === f
                          ? "border-indigo-500 bg-indigo-500/15 text-indigo-200"
                          : "border-zinc-800 bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 bg-[#060608] p-2">
              <iframe
                title="Visual Editor Live Preview"
                srcDoc={previewHtml}
                sandbox="allow-scripts allow-same-origin allow-modals allow-downloads allow-forms"
                className="w-full h-full rounded-xl bg-white"
              />
            </div>
          </div>
        ) : (
          <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-3 p-3 bg-[#060608] overflow-y-auto">
            {raceCandidates?.map((cand) => (
              <div
                key={cand.id}
                className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden min-h-[420px]"
              >
                <div className="px-3.5 py-2.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/70">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-zinc-100">
                        {cand.label}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {cand.styleTag}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {cand.description}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onAdoptRaceCandidate(cand);
                      setTab("preview");
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    采纳此方案
                  </button>
                </div>
                <iframe
                  title={cand.label}
                  srcDoc={buildPreviewHtml(cand.files)}
                  sandbox="allow-scripts allow-same-origin allow-modals allow-forms"
                  className="flex-1 w-full bg-white"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
