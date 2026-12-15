export type AgentRole = "mike" | "iris" | "bob" | "alex" | "sarah";

export interface AgentProfile {
  id: AgentRole;
  name: string;
  title: string;
  avatar: string;
  color: string;
  bgColor: string;
  description: string;
}

export interface ProjectFile {
  path: string;
  language: "html" | "css" | "javascript" | "json" | "markdown";
  content: string;
}

export interface AgentStepLog {
  id: string;
  agent: AgentRole;
  phase: "plan" | "research" | "architect" | "code" | "qa";
  title: string;
  content: string;
  status: "running" | "done" | "error";
  timestamp: number;
  filesTouched?: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  agentSteps?: AgentStepLog[];
  versionId?: string;
  mode?: "standard" | "race";
}

export interface AppVersion {
  id: string;
  label: string;
  prompt: string;
  createdAt: number;
  files: ProjectFile[];
  variantName?: string;
}

export interface RaceCandidate {
  id: string;
  label: string;
  styleTag: string;
  description: string;
  files: ProjectFile[];
}

export interface VisualThemeConfig {
  primaryColor: string;
  backgroundColor: string;
  borderRadius: "sharp" | "rounded" | "pill";
  fontStyle: "sans" | "serif" | "mono";
  density: "compact" | "comfortable";
}

export interface AtomsProject {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  files: ProjectFile[];
  versions: AppVersion[];
  activeVersionId: string;
  visualConfig: VisualThemeConfig;
  raceCandidates?: RaceCandidate[];
}

export interface LLMSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export type SSEEventPayload =
  | { type: "agent_step"; step: AgentStepLog }
  | { type: "file_update"; file: ProjectFile }
  | { type: "message_chunk"; text: string }
  | { type: "race_candidates"; candidates: RaceCandidate[] }
  | { type: "done"; summary: string; files: ProjectFile[]; usedFallback: boolean }
  | { type: "error"; error: string };
