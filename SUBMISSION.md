# ROOT 全栈岗位笔试说明文档 —— Atoms Studio (Atoms-Demo)

## 0. 交付物链接汇总

- **在线可测试链接（无需注册，开箱即用）**：`https://vongola-czr.github.io/atoms-studio-demo/`
- **GitHub 开源仓库（Public）**：`https://github.com/Vongola-czr/atoms-studio-demo`

---

## 1. 实现思路与关键取舍

### 1.1 核心产品理解：什么是 Atoms 的灵魂？
在体验与调研 Atoms（从 MetaGPT → MGX → Atoms 的演进）后，我认为它与传统单 Agent Chatbot（或纯前端组件生成器）最大的差异在于两点：
1. **透明可感知的多智能体团队协作（Multi-Agent Collaboration）**：用户不是面对一个黑盒对话框，而是指挥一支包含 Team Leader (Mike)、Deep Researcher (Iris)、Systems Architect (Bob)、Full-Stack Engineer (Alex) 与 Growth & QA (Sarah) 的虚拟产研团队，每一步拆解、架构与产出对用户透明且可控。
2. **从“生成代码片段”到“交付可运行、可微调的产品闭环”**：除了对话生成，还需要实时可交互沙箱、可视化微调（Visual Editor）以及多方案择优（Race Mode）。

### 1.2 技术架构选型
- **全栈框架**：`Next.js 15 (App Router) + TypeScript + Tailwind CSS`
  - 前后端同构，`/api/generate` 原生支持 `ReadableStream` 实现 **SSE（Server-Sent Events）流式智能体状态推送**，且可零配置一键部署至 Vercel Serverless，天然满足“可测试的在线访问链接”要求。
- **沙箱渲染引擎**：`动态组装 srcDoc + Sandboxed iframe`
  - 将智能体产出的 `index.html`、`styles.css`、`app.js` 与 Visual Editor 的 CSS Variables 动态注入隔离的 `iframe` 中运行。
- **持久化存储**：`IndexedDB + localStorage 双层容错持久化`
  - 主存储采用浏览器原生 `IndexedDB`（支持大容量多项目源码与多版本快照存储，避免 `localStorage` 5MB 溢出），并在受限环境下自动降级到 `localStorage`；同时沙箱内生成的应用自身也通过 `localStorage` 实现业务数据持久化。

### 1.3 6–8 小时内的关键工程取舍（Trade-offs）

| 决策点 | 选定方案 | 放弃/延后方案 | 取舍依据 |
| :--- | :--- | :--- | :--- |
| **生成应用的运行时** | 原生 HTML/CSS/JS 三文件沙箱实时组装 | 浏览器端 WebContainers / 远程 Docker 容器实时 `npm install` | WebContainers 首屏加载重、受 COOP/COEP Header 限制大；三文件沙箱 **0 秒编译、100% 稳定运行**，把有限时间聚焦在多智能体协作流与交互体验打磨上。 |
| **大模型驱动机制** | **真实 OpenAI 兼容 API + 内置高保真智能引擎双模兜底** | 强绑定单一服务端 API Key 或强制用户填 Key | 笔试明确要求“无需注册、实际可用”。服务端或右上角配置 Key 后即走真实 LLM JSON 结构化输出；未配置或额度耗尽时无缝降级至内置智能引擎，保证面试官打开链接 100% 可测可用。 |
| **数据持久化方案** | 客户端 `IndexedDB` 持久化项目/对话/版本树 | 云端 PostgreSQL / Supabase + 用户登录体系 | 题目明确要求“无需注册功能”且“不限持久化方案”。本地 `IndexedDB` 免去了注册登录摩擦，同时支持跨刷新保留完整项目空间、多轮对话与历史版本回滚。 |
| **代码编辑器选型** | 轻量自研多文件切换编辑器 + 一键热运行 | 引入完整 Monaco Editor (~5MB 包体积) | 控制首屏加载体积（First Load JS 仅 ~151KB），保证海外/国内网络下在线链接秒开。 |

---

## 2. 当前完成程度（哪些做了，哪些没做）

### 2.1 已完成能力 ✅
1. **核心主流程闭环（Idea → Multi-Agent Stream → Live App）**
   - 顶部实时展示 5 位智能体状态指示灯，左侧对话流通过 SSE 实时推送每位智能体的阶段性思考、架构决策与触达文件。
   - 内置 4 类高频开箱场景（敏捷任务看板、智能收支记账仪表盘、番茄钟工作台、AI SaaS 落地页），生成的应用**具备真实的增删改查、搜索过滤、计时、CSV/JSON 导出与本地持久化交互**，绝非静态展示页。
2. **多轮对话增量迭代 & 历史版本快照回滚**
   - 支持在已有应用基础上继续发送修改指令（如切换浅色主题、更换主色调、修改标题或扩展功能）。
   - 每次生成自动创建 `v1 / v2 / ...` 版本快照，支持随时一键回滚至任意历史版本。
3. **三合一工作台（Preview / Code / Export）**
   - 支持 Desktop / Tablet / Mobile 三端响应式视口预览、独立新标签页运行、在线修改任意文件源码并热刷新预览、一键打包导出 `.zip`（含源码与独立可运行单文件）。
4. **衍生能力一：Visual Editor（可视化样式微调器）**
   - 通过语义化 CSS 变量桥接，用户无需改代码即可在画布侧边实时调整生成应用的**主色调、背景主题、组件圆角（Sharp/Rounded/Pill）与字体风格**，所见即所得并自动持久化。
5. **衍生能力二：Race Mode（多方案并行赛马对比）**
   - 致敬 Atoms 的 Race Mode，开启后一次输入可并行生成两套不同视觉/交互风格的候选应用，并排沙箱实时交互对比，支持一键采纳胜出方案并写入版本历史。

### 2.2 暂未实现 / 有意裁剪的部分 ⏸️
1. **跨设备云端同步与分享单页链接**：当前项目状态持久化在访问者本地浏览器的 `IndexedDB` 中，未做“将生成好的子应用一键发布为独立公网二级域名”的云端托管能力。
2. **沙箱内应用的后端数据库（Atoms Cloud BaaS）**：目前生成的应用为纯前端 + 本地存储闭环，尚未自动为其分配云端 SQLite/Postgres 实例。
3. **沙箱运行时异常的自动捕获与 Agent 自愈（Self-Healing）**：目前沙箱捕获 `try/catch` 错误输出至控制台，尚未将其自动回传给 Alex (Engineer) 触发自动修复。

---

## 3. 如果继续投入时间：扩展方向与优先级判断

如果将该原型向生产级产品继续演进，我会按 **“先稳固生成质量闭环 → 再突破全栈交付边界 → 最后做增长与生态”** 的逻辑划分优先级：

### P0（最高优先级）：生成稳定性、AST 增量更新与错误自愈闭环
- **运行时错误自动自愈（Auto-Fix Loop）**：在沙箱 `iframe` 中注入全局 `window.onerror` 与 `unhandledrejection` 监听，通过 `postMessage` 回传宿主工作台；一旦生成代码报错，自动唤醒 Engineer Agent 进行 Diff 修复，把“一次生成成功率”提升至接近 100%。
- **Search/Replace Diff 增量代码更新**：多轮迭代时，让大模型输出精准的代码块 Patch 而非全量重写文件，大幅降低长代码场景下的延迟与 Token 消耗。

### P1（高优先级）：可视化点选编辑（Point-and-Edit）与轻量云端持久化
- **DOM 元素级点选交互**：在 Visual Editor 中增加 Inspector 模式，点击预览画布中的任意按钮或卡片，直接弹出局部指令框（“把这个按钮改成渐变色并增加点击弹窗”），精准定位 DOM 节点交给 Agent 局部修改。
- **一键发布可分享链接（Publish App）**：接入 Vercel Blob / Cloudflare KV + 动态路由 `/app/[shareId]`，让用户点击 Publish 即可把生成的应用变成真实可分享给他人访问的独立 URL。

### P2（中长期演进）：Atoms Cloud 托管后端与增长智能体（Growth Agents）实装
- **零配置 BaaS 注入**：当 Bob (Architect) 识别到需求需要多用户数据共享或表单收集时，自动注入预置的数据表 CRUD SDK。
- **Sarah (SEO & Growth Agent) 能力深化**：在应用生成后自动执行 Lighthouse 级语义检查，一键生成 OpenGraph 社交分享卡片、SEO Meta 标签与转化漏斗埋点代码。
