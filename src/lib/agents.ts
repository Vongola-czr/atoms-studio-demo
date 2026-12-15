import { AgentProfile, AgentRole, VisualThemeConfig } from "@/types/atoms";

export const AGENT_PROFILES: Record<AgentRole, AgentProfile> = {
  mike: {
    id: "mike",
    name: "Mike",
    title: "Team Leader",
    avatar: "M",
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/15 border-indigo-500/30",
    description: "拆解需求、协调多智能体分工并把控最终交付质量",
  },
  iris: {
    id: "iris",
    name: "Iris",
    title: "Deep Researcher",
    avatar: "I",
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/15 border-cyan-500/30",
    description: "分析用户场景、核心痛点与高价值交互细节",
  },
  bob: {
    id: "bob",
    name: "Bob",
    title: "Systems Architect",
    avatar: "B",
    color: "text-amber-400",
    bgColor: "bg-amber-500/15 border-amber-500/30",
    description: "规划模块结构、状态流转与本地数据持久化方案",
  },
  alex: {
    id: "alex",
    name: "Alex",
    title: "Full-Stack Engineer",
    avatar: "A",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/15 border-emerald-500/30",
    description: "编写高质感 UI 与真实可交互的完整前端应用代码",
  },
  sarah: {
    id: "sarah",
    name: "Sarah",
    title: "Growth & QA",
    avatar: "S",
    color: "text-rose-400",
    bgColor: "bg-rose-500/15 border-rose-500/30",
    description: "检查响应式布局、可用性与 SEO / 交互体验",
  },
};

export const DEFAULT_VISUAL_CONFIG: VisualThemeConfig = {
  primaryColor: "#6366f1",
  backgroundColor: "#0f172a",
  borderRadius: "rounded",
  fontStyle: "sans",
  density: "comfortable",
};

export interface StarterPrompt {
  id: string;
  badge: string;
  title: string;
  prompt: string;
}

export const STARTER_PROMPTS: StarterPrompt[] = [
  {
    id: "kanban",
    badge: "效率协作",
    title: "AI 敏捷任务看板",
    prompt:
      "帮我做一个现代化的敏捷任务看板应用，支持新建任务、拖拽或一键切换状态（待办/进行中/已完成）、优先级标签、关键词搜索和本地数据持久化。",
  },
  {
    id: "expense",
    badge: "个人财务",
    title: "智能收支记账仪表盘",
    prompt:
      "构建一个个人收支记账与预算分析仪表盘，包含收支录入、分类统计图表、本月结余卡片、明细筛选与 CSV 导出功能，数据自动保存在本地。",
  },
  {
    id: "pomodoro",
    badge: "专注工具",
    title: "沉浸式番茄钟工作台",
    prompt:
      "设计一个极简高颜值的番茄钟专注工作台，支持 25/5 分钟计时切换、自定义专注目标、今日专注统计和白噪音氛围提示。",
  },
  {
    id: "saas",
    badge: "商业落地页",
    title: "AI SaaS 产品官网",
    prompt:
      "创建一个 AI 开发者工具的 SaaS 产品官网，包含 Hero 区域、核心特性网格、交互式定价切换（月付/年付）以及预约演示表单。",
  },
];
