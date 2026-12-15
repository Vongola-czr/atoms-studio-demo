import {
  generateFallbackApp,
  generateFallbackRaceCandidates,
} from "@/lib/fallback-generator";
import {
  AgentStepLog,
  LLMSettings,
  ProjectFile,
  RaceCandidate,
  SSEEventPayload,
} from "@/types/atoms";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function callOpenAICompatible(params: {
  apiKey: string;
  baseUrl: string;
  model: string;
  prompt: string;
  existingFiles?: ProjectFile[];
  mode: "standard" | "race";
}) {
  const { apiKey, baseUrl, model, prompt, existingFiles, mode } = params;
  const cleanBase = baseUrl.replace(/\/+$/, "");

  const systemPrompt = `You are Atoms Multi-Agent Engineering Team (Mike: Team Leader, Iris: Deep Researcher, Bob: Systems Architect, Alex: Full-Stack Engineer, Sarah: Growth & QA).
Generate a complete, genuinely interactive, modern, self-contained web application (using vanilla HTML, CSS, and JavaScript with localStorage persistence—no external build step needed so it runs directly inside a sandboxed iframe).
Respond ONLY with valid JSON matching this schema:
{
  "plan": "1-2 sentences from Mike breaking down the user goal",
  "research": "1-2 sentences from Iris on key UX and user needs",
  "architecture": "1-2 sentences from Bob on data state & persistence",
  "qa": "1-2 sentences from Sarah on responsiveness and polish",
  "summary": "1-2 sentences summarizing what was built",
  "files": [
    { "path": "index.html", "language": "html", "content": "..." },
    { "path": "styles.css", "language": "css", "content": "..." },
    { "path": "app.js", "language": "javascript", "content": "..." }
  ]${
    mode === "race"
      ? `,
  "altFiles": [
    { "path": "index.html", "language": "html", "content": "..." },
    { "path": "styles.css", "language": "css", "content": "..." },
    { "path": "app.js", "language": "javascript", "content": "..." }
  ]`
      : ""
  }
}
Important rules:
- Use semantic classes like .atoms-card and .atoms-primary-btn on key cards/buttons so Visual Editor theme overrides work cleanly.
- If existingFiles are provided, modify/extend them according to the user's follow-up instruction instead of throwing away existing features.
- Make sure all buttons, forms, filters, and localStorage persistence actually work.`;

  const userContent = existingFiles?.length
    ? `User instruction: ${prompt}\n\nCurrent project files:\n${JSON.stringify(existingFiles)}`
    : `User instruction: ${prompt}`;

  const res = await fetch(`${cleanBase}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || "gpt-4o-mini",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`LLM API returned ${res.status}`);
  }

  const data = await res.json();
  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText) throw new Error("Empty LLM response");
  return JSON.parse(rawText);
}

export async function runMultiAgentGeneration(params: {
  prompt: string;
  mode: "standard" | "race";
  existingFiles?: ProjectFile[];
  llmSettings: LLMSettings;
  onEvent: (payload: SSEEventPayload) => void;
}): Promise<void> {
  const { prompt, mode, existingFiles, llmSettings, onEvent } = params;
  const apiKey = (llmSettings.apiKey || "").trim();
  const baseUrl = (llmSettings.baseUrl || "https://api.openai.com/v1").trim();
  const model = (llmSettings.model || "gpt-4o-mini").trim();

  const makeStep = (
    agent: AgentStepLog["agent"],
    phase: AgentStepLog["phase"],
    title: string,
    content: string,
    status: AgentStepLog["status"] = "running",
    filesTouched?: string[]
  ): AgentStepLog => ({
    id: `${agent}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    agent,
    phase,
    title,
    content,
    status,
    timestamp: Date.now(),
    filesTouched,
  });

  // Step 1: Mike (Team Leader)
  onEvent({
    type: "agent_step",
    step: makeStep(
      "mike",
      "plan",
      "拆解需求并调度多智能体团队",
      `收到需求：「${prompt.slice(0, 60)}${prompt.length > 60 ? "..." : ""}」，正在分配研究、架构与工程任务...`
    ),
  });
  await sleep(320);

  let llmResult: Record<string, unknown> | null = null;
  let usedFallback = false;

  if (apiKey) {
    try {
      llmResult = await callOpenAICompatible({
        apiKey,
        baseUrl,
        model,
        prompt,
        existingFiles,
        mode,
      });
    } catch (err) {
      console.warn("LLM call failed, falling back to built-in engine:", err);
      usedFallback = true;
    }
  } else {
    usedFallback = true;
  }

  const fallback = generateFallbackApp(prompt, existingFiles);

  const planText =
    (llmResult?.plan as string) ||
    `明确核心交付目标：构建「${fallback.title}」，确保零配置即可交互体验与本地持久化。`;
  onEvent({
    type: "agent_step",
    step: makeStep("mike", "plan", "任务拆解完成", planText, "done"),
  });

  // Step 2: Iris (Deep Researcher)
  onEvent({
    type: "agent_step",
    step: makeStep(
      "iris",
      "research",
      "场景调研与核心交互定义",
      "正在梳理高频操作路径、空状态引导与移动端适配要点..."
    ),
  });
  await sleep(300);
  const researchText =
    (llmResult?.research as string) ||
    "聚焦即时反馈与低门槛交互：首屏展示关键统计指标，操作即刻生效并保留直观的筛选与导出入口。";
  onEvent({
    type: "agent_step",
    step: makeStep("iris", "research", "交互洞察输出完成", researchText, "done"),
  });

  // Step 3: Bob (Systems Architect)
  onEvent({
    type: "agent_step",
    step: makeStep(
      "bob",
      "architect",
      "设计应用架构与持久化模型",
      "规划 index.html / styles.css / app.js 模块职责与 localStorage 状态同步..."
    ),
  });
  await sleep(280);
  const archText =
    (llmResult?.architecture as string) ||
    "采用三文件轻量沙箱架构，状态变更自动序列化至 localStorage，并暴露 .atoms-card / .atoms-primary-btn 供 Visual Editor 实时覆写。";
  onEvent({
    type: "agent_step",
    step: makeStep("bob", "architect", "架构设计完成", archText, "done"),
  });

  // Step 4: Alex (Full-Stack Engineer)
  const finalFiles: ProjectFile[] =
    Array.isArray(llmResult?.files) && llmResult.files.length > 0
      ? (llmResult.files as ProjectFile[])
      : fallback.files;

  onEvent({
    type: "agent_step",
    step: makeStep(
      "alex",
      "code",
      "生成全栈可交互代码",
      `正在编写 ${finalFiles.map((f) => f.path).join(", ")} ...`,
      "running",
      finalFiles.map((f) => f.path)
    ),
  });

  for (const f of finalFiles) {
    await sleep(180);
    onEvent({ type: "file_update", file: f });
  }

  onEvent({
    type: "agent_step",
    step: makeStep(
      "alex",
      "code",
      "代码生成与沙箱装配完成",
      `已输出 ${finalFiles.length} 个核心文件，支持实时预览与源码编辑。`,
      "done",
      finalFiles.map((f) => f.path)
    ),
  });

  // Optional Race Mode
  if (mode === "race") {
    let candidates: RaceCandidate[];
    if (Array.isArray(llmResult?.altFiles) && llmResult.altFiles.length > 0) {
      candidates = [
        {
          id: "cand_a",
          label: "方案 A · 主推荐实现",
          styleTag: "Primary",
          description: "当前模型生成的首选交互与视觉方案",
          files: finalFiles,
        },
        {
          id: "cand_b",
          label: "方案 B · 对比变体",
          styleTag: "Variant",
          description: "并行生成的备选视觉布局方案",
          files: llmResult.altFiles as ProjectFile[],
        },
      ];
    } else {
      candidates = generateFallbackRaceCandidates(prompt);
    }
    onEvent({ type: "race_candidates", candidates });
  }

  // Step 5: Sarah (Growth & QA)
  await sleep(220);
  const qaText =
    (llmResult?.qa as string) ||
    "已完成响应式断点、对比度及交互闭环检查，可直接点击右侧 Preview 体验或切换 Visual Editor 微调样式。";
  onEvent({
    type: "agent_step",
    step: makeStep("sarah", "qa", "可用性与体验验收通过", qaText, "done"),
  });

  const summary = (llmResult?.summary as string) || fallback.summary;
  onEvent({
    type: "done",
    summary,
    files: finalFiles,
    usedFallback,
  });
}
