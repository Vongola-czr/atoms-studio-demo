# Atoms Studio — Multi-Agent AI App Builder Demo

一个基于 **Next.js (App Router) + TypeScript + Tailwind CSS** 构建的 **Atoms-Demo** 全栈原型，模拟并实现了 Atoms 平台的核心多智能体协作体验：输入自然语言想法，观看由 **Mike (Team Leader)、Iris (Deep Researcher)、Bob (Systems Architect)、Alex (Full-Stack Engineer)、Sarah (Growth & QA)** 组成的多智能体团队流式规划并生成可运行的交互式 Web 应用。

## 核心特性

1. **多智能体协作流式体验 (SSE)**
   - 实时展示 5 位智能体的分工步骤、思考结论与产出文件。
   - 支持 **多轮对话增量修改**（如生成后继续输入“改成浅色极简主题”或“增加导出按钮”）。
2. **三合一工作台 (Live Workspace)**
   - **Preview**：内置沙箱 `iframe` 实时渲染，支持桌面 / 平板 / 手机响应式视口切换与新窗口打开。
   - **Code**：文件树浏览 + 在线源码编辑，支持一键“保存并运行预览”及 **导出完整项目 ZIP**。
   - **Visual Editor（衍生能力）**：无需修改代码即可实时调整主色调、背景主题、组件圆角与字体风格。
3. **Race Mode（衍生能力）**
   - 一键开启并行方案对比，同时生成两套不同视觉/交互风格的方案并支持并排预览与一键采纳。
4. **数据持久化 & 版本快照**
   - 使用 **IndexedDB + localStorage** 自动持久化所有项目、对话历史、源码文件、Visual Editor 配置与版本快照（支持任意历史版本回滚）。
5. **真实大模型接入 + 免配置兜底引擎**
   - 支持服务端环境变量（`OPENAI_API_KEY` / `OPENAI_BASE_URL` / `OPENAI_MODEL`）或右上角弹窗配置任意兼容 OpenAI 格式的 API。
   - 未配置 Key 时自动启用内置智能生成引擎，确保评测者**无需注册、开箱即用**。

## 本地运行

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`。

## 一键部署到 Vercel（获取在线访问链接）

```bash
npx vercel --prod
```
（可选）在 Vercel 项目环境变量中配置 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL` 即可默认启用真实大模型驱动。
