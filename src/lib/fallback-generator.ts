import { ProjectFile, RaceCandidate } from "@/types/atoms";

function makeKanbanFiles(theme: "dark" | "light" = "dark"): ProjectFile[] {
  const isLight = theme === "light";
  return [
    {
      path: "index.html",
      language: "html",
      content: `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseBoard — AI 敏捷任务看板</title>
</head>
<body>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        <span class="logo-dot"></span>
        <div>
          <h1>PulseBoard 敏捷看板</h1>
          <p class="subtitle">实时任务流转 · 本地自动持久化</p>
        </div>
      </div>
      <div class="actions">
        <input id="searchInput" type="search" placeholder="搜索任务或标签..." />
        <button id="exportBtn" class="btn-secondary">导出 JSON</button>
        <button id="newTaskBtn" class="btn-primary atoms-primary-btn">+ 新建任务</button>
      </div>
    </header>

    <section class="stats-bar" id="statsBar"></section>

    <main class="board">
      <div class="column" data-status="todo">
        <div class="col-header">
          <span>📋 待处理 (To Do)</span>
          <span class="count" id="count-todo">0</span>
        </div>
        <div class="card-list" id="list-todo"></div>
      </div>
      <div class="column" data-status="doing">
        <div class="col-header">
          <span>⚡ 进行中 (In Progress)</span>
          <span class="count" id="count-doing">0</span>
        </div>
        <div class="card-list" id="list-doing"></div>
      </div>
      <div class="column" data-status="done">
        <div class="col-header">
          <span>✅ 已完成 (Done)</span>
          <span class="count" id="count-done">0</span>
        </div>
        <div class="card-list" id="list-done"></div>
      </div>
    </main>
  </div>

  <dialog id="taskDialog" class="modal">
    <form id="taskForm" method="dialog">
      <h3>新建任务</h3>
      <label>任务标题
        <input id="taskTitle" required placeholder="例如：完成多智能体 SSE 接口联调" />
      </label>
      <label>优先级
        <select id="taskPriority">
          <option value="high">高优先级</option>
          <option value="medium" selected>中优先级</option>
          <option value="low">低优先级</option>
        </select>
      </label>
      <label>标签
        <input id="taskTag" placeholder="例如：Frontend / AI" value="Product" />
      </label>
      <div class="modal-actions">
        <button type="button" id="cancelDialog" class="btn-secondary">取消</button>
        <button type="submit" class="btn-primary atoms-primary-btn">创建任务</button>
      </div>
    </form>
  </dialog>
</body>
</html>`,
    },
    {
      path: "styles.css",
      language: "css",
      content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
  background: ${isLight ? "#f8fafc" : "#0b0f19"};
  color: ${isLight ? "#0f172a" : "#f1f5f9"};
  min-height: 100vh;
  padding: 24px;
}
.app-shell { max-width: 1180px; margin: 0 auto; }
.topbar {
  display: flex; flex-wrap: wrap; gap: 16px;
  justify-content: space-between; align-items: center;
  margin-bottom: 20px;
}
.brand { display: flex; align-items: center; gap: 12px; }
.logo-dot {
  width: 14px; height: 14px; border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #06b6d4);
  box-shadow: 0 0 16px rgba(99,102,241,0.6);
}
h1 { font-size: 20px; font-weight: 700; }
.subtitle { font-size: 12px; color: ${isLight ? "#64748b" : "#94a3b8"}; margin-top: 2px; }
.actions { display: flex; gap: 10px; flex-wrap: wrap; }
input, select {
  background: ${isLight ? "#ffffff" : "#151b2b"};
  border: 1px solid ${isLight ? "#cbd5e1" : "rgba(255,255,255,0.12)"};
  color: inherit; padding: 8px 12px; border-radius: 10px; font-size: 13px;
}
button {
  cursor: pointer; border: none; padding: 8px 14px; border-radius: 10px;
  font-size: 13px; font-weight: 600; transition: all .15s ease;
}
.btn-primary { background: #6366f1; color: #fff; }
.btn-primary:hover { filter: brightness(1.1); transform: translateY(-1px); }
.btn-secondary {
  background: ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.08)"};
  color: inherit;
}
.stats-bar {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px; margin-bottom: 20px;
}
.stat-card {
  background: ${isLight ? "#ffffff" : "#121826"};
  border: 1px solid ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.08)"};
  padding: 14px 16px; border-radius: 12px;
}
.stat-label { font-size: 12px; color: ${isLight ? "#64748b" : "#94a3b8"}; }
.stat-val { font-size: 22px; font-weight: 700; margin-top: 4px; }
.board {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}
.column {
  background: ${isLight ? "#f1f5f9" : "#111623"};
  border: 1px solid ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.07)"};
  border-radius: 14px; padding: 14px; min-height: 380px;
}
.col-header {
  display: flex; justify-content: space-between; align-items: center;
  font-size: 13px; font-weight: 600; margin-bottom: 12px;
}
.count {
  background: rgba(99,102,241,0.18); color: #818cf8;
  padding: 2px 8px; border-radius: 999px; font-size: 12px;
}
.card-list { display: flex; flex-direction: column; gap: 10px; }
.task-card {
  background: ${isLight ? "#ffffff" : "#182032"};
  border: 1px solid ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.08)"};
  border-radius: 12px; padding: 12px;
  display: flex; flex-direction: column; gap: 8px;
}
.task-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.badge {
  font-size: 11px; padding: 2px 8px; border-radius: 999px; font-weight: 600;
}
.prio-high { background: rgba(244,63,94,0.18); color: #fb7185; }
.prio-medium { background: rgba(245,158,11,0.18); color: #fbbf24; }
.prio-low { background: rgba(16,185,129,0.18); color: #34d399; }
.tag { font-size: 11px; color: #94a3b8; }
.task-title { font-size: 14px; font-weight: 500; line-height: 1.4; }
.task-footer { display: flex; justify-content: space-between; gap: 6px; margin-top: 4px; }
.mini-btn {
  font-size: 11px; padding: 4px 8px; border-radius: 6px;
  background: ${isLight ? "#f1f5f9" : "rgba(255,255,255,0.07)"}; color: inherit;
}
.mini-btn:hover { background: rgba(99,102,241,0.25); }
.modal {
  margin: auto; border: 1px solid rgba(255,255,255,0.12);
  background: ${isLight ? "#ffffff" : "#151b2b"}; color: inherit;
  border-radius: 16px; padding: 22px; width: min(400px, 92vw);
}
.modal::backdrop { background: rgba(0,0,0,0.65); backdrop-filter: blur(4px); }
.modal form { display: flex; flex-direction: column; gap: 12px; }
.modal label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }`,
    },
    {
      path: "app.js",
      language: "javascript",
      content: `const STORAGE_KEY = "pulseboard_tasks_v1";
const defaultTasks = [
  { id: "t1", title: "设计 Multi-Agent 协作架构与任务流", priority: "high", tag: "Architecture", status: "done" },
  { id: "t2", title: "实现实时代码预览沙箱与 Visual Editor", priority: "high", tag: "Frontend", status: "doing" },
  { id: "t3", title: "接入 IndexedDB 数据持久化与版本快照", priority: "medium", tag: "Storage", status: "todo" },
  { id: "t4", title: "补充 Race Mode 多方案对比评测", priority: "low", tag: "Growth", status: "todo" }
];

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || defaultTasks;
let keyword = "";

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  const filtered = tasks.filter(t =>
    t.title.toLowerCase().includes(keyword) || t.tag.toLowerCase().includes(keyword)
  );
  const counts = { todo: 0, doing: 0, done: 0 };
  ["todo", "doing", "done"].forEach(st => {
    const listEl = document.getElementById("list-" + st);
    listEl.innerHTML = "";
    const items = filtered.filter(t => t.status === st);
    counts[st] = items.length;
    document.getElementById("count-" + st).textContent = String(items.length);

    items.forEach(item => {
      const card = document.createElement("div");
      card.className = "task-card atoms-card";
      const prioLabel = item.priority === "high" ? "高" : item.priority === "medium" ? "中" : "低";
      card.innerHTML = \`
        <div class="task-top">
          <span class="badge prio-\${item.priority}">\${prioLabel}优先级</span>
          <span class="tag">#\${item.tag}</span>
        </div>
        <div class="task-title">\${item.title}</div>
        <div class="task-footer">
          <div>
            \${st !== "todo" ? '<button class="mini-btn" data-act="prev">← 上一步</button>' : ""}
            \${st !== "done" ? '<button class="mini-btn" data-act="next">下一步 →</button>' : ""}
          </div>
          <button class="mini-btn" data-act="del">删除</button>
        </div>
      \`;
      card.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          const act = btn.dataset.act;
          if (act === "del") {
            tasks = tasks.filter(x => x.id !== item.id);
          } else if (act === "next") {
            item.status = st === "todo" ? "doing" : "done";
          } else if (act === "prev") {
            item.status = st === "done" ? "doing" : "todo";
          }
          save();
          render();
        });
      });
      listEl.appendChild(card);
    });
  });

  const total = tasks.length;
  const doneRate = total ? Math.round((tasks.filter(t => t.status === "done").length / total) * 100) : 0;
  document.getElementById("statsBar").innerHTML = \`
    <div class="stat-card atoms-card"><div class="stat-label">总任务数</div><div class="stat-val">\${total}</div></div>
    <div class="stat-card atoms-card"><div class="stat-label">进行中</div><div class="stat-val">\${tasks.filter(t => t.status === "doing").length}</div></div>
    <div class="stat-card atoms-card"><div class="stat-label">完成率</div><div class="stat-val atoms-accent-text">\${doneRate}%</div></div>
  \`;
}

document.getElementById("searchInput").addEventListener("input", e => {
  keyword = e.target.value.trim().toLowerCase();
  render();
});

const dialog = document.getElementById("taskDialog");
document.getElementById("newTaskBtn").addEventListener("click", () => dialog.showModal());
document.getElementById("cancelDialog").addEventListener("click", () => dialog.close());
document.getElementById("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  if (!title) return;
  tasks.unshift({
    id: "t_" + Date.now(),
    title,
    priority: document.getElementById("taskPriority").value,
    tag: document.getElementById("taskTag").value.trim() || "General",
    status: "todo"
  });
  save();
  render();
  document.getElementById("taskForm").reset();
  dialog.close();
});

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "pulseboard-tasks.json";
  a.click();
});

render();`,
    },
  ];
}

function makeExpenseFiles(theme: "dark" | "light" = "dark"): ProjectFile[] {
  const isLight = theme === "light";
  return [
    {
      path: "index.html",
      language: "html",
      content: `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FinFlow — 智能收支记账仪表盘</title>
</head>
<body>
  <div class="container">
    <header class="header">
      <div>
        <h1>FinFlow 智能记账仪表盘</h1>
        <p>收支实时统计 · 分类占比分析 · 本地持久化</p>
      </div>
      <button id="csvBtn" class="btn-secondary">导出 CSV</button>
    </header>

    <section class="summary-grid">
      <div class="card atoms-card"><span class="label">本月总收入</span><strong id="totalIn" class="in">¥0</strong></div>
      <div class="card atoms-card"><span class="label">本月总支出</span><strong id="totalOut" class="out">¥0</strong></div>
      <div class="card atoms-card"><span class="label">当前结余</span><strong id="balance" class="atoms-accent-text">¥0</strong></div>
    </section>

    <div class="main-grid">
      <section class="card atoms-card">
        <h3>记一笔</h3>
        <form id="txForm" class="form">
          <select id="txType">
            <option value="expense">支出</option>
            <option value="income">收入</option>
          </select>
          <input id="txAmount" type="number" step="0.01" placeholder="金额 (元)" required />
          <select id="txCategory">
            <option value="餐饮美食">餐饮美食</option>
            <option value="交通出行">交通出行</option>
            <option value="云服务/AI">云服务/AI</option>
            <option value="薪资/奖金">薪资/奖金</option>
            <option value="其他">其他</option>
          </select>
          <input id="txNote" placeholder="备注说明" required />
          <button type="submit" class="btn-primary atoms-primary-btn">保存记录</button>
        </form>
        <div class="chart-box">
          <h4>支出分类占比</h4>
          <div id="categoryBars"></div>
        </div>
      </section>

      <section class="card atoms-card">
        <div class="list-head">
          <h3>交易明细</h3>
          <select id="filterType">
            <option value="all">全部</option>
            <option value="expense">仅支出</option>
            <option value="income">仅收入</option>
          </select>
        </div>
        <div id="txList" class="tx-list"></div>
      </section>
    </div>
  </div>
</body>
</html>`,
    },
    {
      path: "styles.css",
      language: "css",
      content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: Inter, -apple-system, sans-serif;
  background: ${isLight ? "#f8fafc" : "#090d16"};
  color: ${isLight ? "#0f172a" : "#e2e8f0"};
  padding: 24px;
}
.container { max-width: 1080px; margin: 0 auto; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.header h1 { font-size: 20px; }
.header p { font-size: 12px; color: #94a3b8; margin-top: 4px; }
.summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 18px; }
.card {
  background: ${isLight ? "#ffffff" : "#121827"};
  border: 1px solid ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.08)"};
  border-radius: 14px; padding: 18px;
}
.label { font-size: 12px; color: #94a3b8; display: block; }
.card strong { font-size: 24px; display: block; margin-top: 6px; }
.in { color: #34d399; }
.out { color: #fb7185; }
.main-grid { display: grid; grid-template-columns: 360px 1fr; gap: 16px; }
@media (max-width: 820px) { .main-grid { grid-template-columns: 1fr; } }
.form { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
input, select {
  background: ${isLight ? "#f1f5f9" : "#1a2234"};
  border: 1px solid ${isLight ? "#cbd5e1" : "rgba(255,255,255,0.1)"};
  color: inherit; padding: 9px 12px; border-radius: 10px; font-size: 13px;
}
button { cursor: pointer; border: none; padding: 9px 14px; border-radius: 10px; font-weight: 600; font-size: 13px; }
.btn-primary { background: #6366f1; color: #fff; }
.btn-secondary { background: ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.08)"}; color: inherit; }
.chart-box { margin-top: 20px; }
.chart-box h4 { font-size: 13px; margin-bottom: 10px; color: #94a3b8; }
.bar-row { margin-bottom: 10px; font-size: 12px; }
.bar-meta { display: flex; justify-content: space-between; margin-bottom: 4px; }
.bar-track { height: 8px; background: rgba(255,255,255,0.08); border-radius: 999px; overflow: hidden; }
.bar-fill { height: 100%; background: linear-gradient(90deg, #6366f1, #06b6d4); border-radius: 999px; }
.list-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.tx-list { display: flex; flex-direction: column; gap: 8px; max-height: 420px; overflow-y: auto; }
.tx-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 12px; border-radius: 10px;
  background: ${isLight ? "#f8fafc" : "#182032"};
  border: 1px solid ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.06)"};
}
.tx-note { font-size: 14px; font-weight: 500; }
.tx-meta { font-size: 11px; color: #94a3b8; margin-top: 2px; }
.tx-right { display: flex; align-items: center; gap: 10px; }
.del-btn { background: transparent; color: #94a3b8; font-size: 12px; padding: 4px 6px; }
.del-btn:hover { color: #fb7185; }`,
    },
    {
      path: "app.js",
      language: "javascript",
      content: `const KEY = "finflow_records_v1";
const seed = [
  { id: 1, type: "income", amount: 18500, category: "薪资/奖金", note: "12月研发薪资", date: "2026-12-05" },
  { id: 2, type: "expense", amount: 268, category: "云服务/AI", note: "Atoms & API 算力额度", date: "2026-12-08" },
  { id: 3, type: "expense", amount: 145, category: "餐饮美食", note: "团队咖啡与简餐", date: "2026-12-12" },
  { id: 4, type: "expense", amount: 88, category: "交通出行", note: "地铁通勤充值", date: "2026-12-14" }
];
let records = JSON.parse(localStorage.getItem(KEY) || "null") || seed;

function save() { localStorage.setItem(KEY, JSON.stringify(records)); }

function render() {
  const filter = document.getElementById("filterType").value;
  const totalIn = records.filter(r => r.type === "income").reduce((s, r) => s + r.amount, 0);
  const totalOut = records.filter(r => r.type === "expense").reduce((s, r) => s + r.amount, 0);
  document.getElementById("totalIn").textContent = "¥" + totalIn.toLocaleString();
  document.getElementById("totalOut").textContent = "¥" + totalOut.toLocaleString();
  document.getElementById("balance").textContent = "¥" + (totalIn - totalOut).toLocaleString();

  const catMap = {};
  records.filter(r => r.type === "expense").forEach(r => {
    catMap[r.category] = (catMap[r.category] || 0) + r.amount;
  });
  const bars = document.getElementById("categoryBars");
  bars.innerHTML = "";
  Object.entries(catMap).sort((a, b) => b[1] - a[1]).forEach(([cat, val]) => {
    const pct = totalOut ? Math.round((val / totalOut) * 100) : 0;
    bars.innerHTML += \`
      <div class="bar-row">
        <div class="bar-meta"><span>\${cat}</span><span>¥\${val} (\${pct}%)</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:\${pct}%"></div></div>
      </div>
    \`;
  });

  const list = document.getElementById("txList");
  list.innerHTML = "";
  records
    .filter(r => filter === "all" || r.type === filter)
    .forEach(r => {
      const el = document.createElement("div");
      el.className = "tx-item";
      el.innerHTML = \`
        <div>
          <div class="tx-note">\${r.note}</div>
          <div class="tx-meta">\${r.category} · \${r.date}</div>
        </div>
        <div class="tx-right">
          <span class="\${r.type === "income" ? "in" : "out"}">\${r.type === "income" ? "+" : "-"}¥\${r.amount}</span>
          <button class="del-btn">✕</button>
        </div>
      \`;
      el.querySelector(".del-btn").onclick = () => {
        records = records.filter(x => x.id !== r.id);
        save();
        render();
      };
      list.appendChild(el);
    });
}

document.getElementById("txForm").onsubmit = e => {
  e.preventDefault();
  const amount = parseFloat(document.getElementById("txAmount").value);
  if (!amount || amount <= 0) return;
  records.unshift({
    id: Date.now(),
    type: document.getElementById("txType").value,
    amount,
    category: document.getElementById("txCategory").value,
    note: document.getElementById("txNote").value.trim(),
    date: new Date().toISOString().slice(0, 10)
  });
  save();
  render();
  e.target.reset();
};
document.getElementById("filterType").onchange = render;
document.getElementById("csvBtn").onclick = () => {
  const csv = ["类型,金额,分类,备注,日期", ...records.map(r => \`\${r.type},\${r.amount},\${r.category},\${r.note},\${r.date}\`)].join("\\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  a.download = "finflow-export.csv";
  a.click();
};
render();`,
    },
  ];
}

function makePomodoroFiles(theme: "dark" | "light" = "dark"): ProjectFile[] {
  const isLight = theme === "light";
  return [
    {
      path: "index.html",
      language: "html",
      content: `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ZenFocus — 沉浸式番茄钟工作台</title>
</head>
<body>
  <div class="wrap">
    <div class="card atoms-card">
      <div class="mode-tabs">
        <button class="tab active" data-min="25">专注 25m</button>
        <button class="tab" data-min="5">短休 5m</button>
        <button class="tab" data-min="15">长休 15m</button>
      </div>
      <div class="timer" id="timerDisplay">25:00</div>
      <input id="focusGoal" class="goal-input" placeholder="输入当前专注目标..." value="完成 Atoms Demo 核心交互打磨" />
      <div class="controls">
        <button id="startPauseBtn" class="btn-primary atoms-primary-btn">开始专注</button>
        <button id="resetBtn" class="btn-secondary">重置</button>
      </div>
      <div class="stats">
        <div><span>今日完成番茄</span><strong id="doneCount">0</strong></div>
        <div><span>累计专注分钟</span><strong id="doneMins">0 min</strong></div>
      </div>
    </div>
  </div>
</body>
</html>`,
    },
    {
      path: "styles.css",
      language: "css",
      content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: Inter, -apple-system, sans-serif;
  background: ${isLight ? "#f8fafc" : "#09090b"};
  color: ${isLight ? "#0f172a" : "#fafafa"};
  min-height: 100vh; display: grid; place-items: center; padding: 24px;
}
.wrap { width: min(440px, 100%); }
.card {
  background: ${isLight ? "#ffffff" : "#121217"};
  border: 1px solid ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.1)"};
  border-radius: 20px; padding: 28px; text-align: center;
  box-shadow: 0 24px 60px rgba(0,0,0,0.35);
}
.mode-tabs { display: flex; gap: 8px; justify-content: center; margin-bottom: 24px; }
.tab {
  border: none; padding: 8px 14px; border-radius: 999px; cursor: pointer;
  background: rgba(255,255,255,0.06); color: #94a3b8; font-size: 13px; font-weight: 600;
}
.tab.active { background: rgba(99,102,241,0.2); color: #818cf8; }
.timer { font-size: 68px; font-weight: 800; letter-spacing: -2px; font-variant-numeric: tabular-nums; margin-bottom: 18px; }
.goal-input {
  width: 100%; padding: 10px 14px; border-radius: 10px; text-align: center;
  border: 1px solid ${isLight ? "#cbd5e1" : "rgba(255,255,255,0.12)"};
  background: ${isLight ? "#f1f5f9" : "#1a1a22"}; color: inherit; margin-bottom: 18px;
}
.controls { display: flex; gap: 10px; justify-content: center; margin-bottom: 24px; }
button { cursor: pointer; border: none; padding: 10px 22px; border-radius: 12px; font-weight: 600; font-size: 14px; }
.btn-primary { background: #6366f1; color: #fff; }
.btn-secondary { background: rgba(255,255,255,0.08); color: inherit; }
.stats {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
  padding-top: 18px; border-top: 1px solid rgba(255,255,255,0.08);
}
.stats span { font-size: 12px; color: #94a3b8; display: block; }
.stats strong { font-size: 18px; margin-top: 4px; display: block; }`,
    },
    {
      path: "app.js",
      language: "javascript",
      content: `let baseMinutes = 25;
let secondsLeft = baseMinutes * 60;
let timerId = null;
const saved = JSON.parse(localStorage.getItem("zenfocus_stats") || '{"count":2,"mins":50}');

function updateDisplay() {
  const m = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const s = String(secondsLeft % 60).padStart(2, "0");
  document.getElementById("timerDisplay").textContent = m + ":" + s;
  document.getElementById("doneCount").textContent = saved.count;
  document.getElementById("doneMins").textContent = saved.mins + " min";
}

document.querySelectorAll(".tab").forEach(btn => {
  btn.onclick = () => {
    clearInterval(timerId); timerId = null;
    document.getElementById("startPauseBtn").textContent = "开始专注";
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    baseMinutes = parseInt(btn.dataset.min, 10);
    secondsLeft = baseMinutes * 60;
    updateDisplay();
  };
});

document.getElementById("startPauseBtn").onclick = () => {
  const btn = document.getElementById("startPauseBtn");
  if (timerId) {
    clearInterval(timerId); timerId = null;
    btn.textContent = "继续专注";
  } else {
    btn.textContent = "暂停";
    timerId = setInterval(() => {
      secondsLeft--;
      if (secondsLeft <= 0) {
        clearInterval(timerId); timerId = null;
        btn.textContent = "开始专注";
        if (baseMinutes >= 25) {
          saved.count += 1;
          saved.mins += baseMinutes;
          localStorage.setItem("zenfocus_stats", JSON.stringify(saved));
        }
        secondsLeft = baseMinutes * 60;
      }
      updateDisplay();
    }, 1000);
  }
};

document.getElementById("resetBtn").onclick = () => {
  clearInterval(timerId); timerId = null;
  document.getElementById("startPauseBtn").textContent = "开始专注";
  secondsLeft = baseMinutes * 60;
  updateDisplay();
};

updateDisplay();`,
    },
  ];
}

function makeSaasFiles(title: string, theme: "dark" | "light" = "dark"): ProjectFile[] {
  const isLight = theme === "light";
  const safeTitle = title.slice(0, 32) || "NovaAI Studio";
  return [
    {
      path: "index.html",
      language: "html",
      content: `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body>
  <nav class="nav">
    <div class="logo">✦ ${safeTitle}</div>
    <div class="nav-links">
      <a href="#features">核心特性</a>
      <a href="#pricing">定价方案</a>
      <button id="demoBtn" class="btn-primary atoms-primary-btn">预约演示</button>
    </div>
  </nav>

  <header class="hero">
    <span class="pill">Multi-Agent Powered · 2026</span>
    <h1>用自然语言，在几分钟内构建<span class="atoms-accent-text">可上线产品</span></h1>
    <p>融合研究、架构、全栈工程与增长智能体，告别繁琐配置，让创意直接变成可运行的网页应用。</p>
    <div class="hero-cta">
      <button id="ctaStart" class="btn-primary atoms-primary-btn">立即免费体验</button>
      <button id="billingToggle" class="btn-secondary">切换年付 (省 20%)</button>
    </div>
  </header>

  <section id="features" class="grid">
    <div class="card atoms-card"><h3>🤖 多智能体协作</h3><p>PM、架构师、工程师与 QA 分工协作，透明展示每一步推理。</p></div>
    <div class="card atoms-card"><h3>⚡ 实时沙箱预览</h3><p>代码生成即刻渲染，支持桌面/移动端切换与源码热修改。</p></div>
    <div class="card atoms-card"><h3>🎨 Visual Editor</h3><p>无需改代码即可可视化调整主题色、圆角与排版密度。</p></div>
  </section>

  <section id="pricing" class="pricing">
    <div class="card atoms-card">
      <h4>Starter</h4>
      <div class="price" data-month="$0" data-year="$0">$0<span>/月</span></div>
      <p>适合个人快速验证想法</p>
    </div>
    <div class="card atoms-card featured">
      <h4>Pro Team</h4>
      <div class="price" data-month="$29" data-year="$23">$29<span>/月</span></div>
      <p>解锁 Race Mode 与无限项目持久化</p>
    </div>
  </section>

  <dialog id="leadDialog" class="modal">
    <form id="leadForm">
      <h3>预约产品演示</h3>
      <input id="leadEmail" type="email" placeholder="输入工作邮箱..." required />
      <button type="submit" class="btn-primary atoms-primary-btn">提交预约</button>
    </form>
  </dialog>
  <div id="toast" class="toast"></div>
</body>
</html>`,
    },
    {
      path: "styles.css",
      language: "css",
      content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: Inter, -apple-system, sans-serif;
  background: ${isLight ? "#ffffff" : "#090d16"};
  color: ${isLight ? "#0f172a" : "#f8fafc"};
  line-height: 1.6;
}
.nav {
  max-width: 1080px; margin: 0 auto; padding: 20px 24px;
  display: flex; justify-content: space-between; align-items: center;
}
.logo { font-weight: 800; font-size: 18px; }
.nav-links { display: flex; align-items: center; gap: 18px; }
.nav-links a { color: #94a3b8; text-decoration: none; font-size: 14px; }
.hero { max-width: 760px; margin: 56px auto 48px; text-align: center; padding: 0 24px; }
.pill {
  display: inline-block; font-size: 12px; padding: 4px 12px; border-radius: 999px;
  background: rgba(99,102,241,0.16); color: #818cf8; margin-bottom: 16px;
}
.hero h1 { font-size: clamp(28px, 5vw, 46px); line-height: 1.15; margin-bottom: 16px; }
.hero p { color: #94a3b8; font-size: 16px; margin-bottom: 24px; }
.hero-cta { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }
button { cursor: pointer; border: none; padding: 10px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; }
.btn-primary { background: #6366f1; color: #fff; }
.btn-secondary { background: ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.08)"}; color: inherit; }
.grid, .pricing {
  max-width: 1080px; margin: 0 auto 40px; padding: 0 24px;
  display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px;
}
.card {
  background: ${isLight ? "#f8fafc" : "#111827"};
  border: 1px solid ${isLight ? "#e2e8f0" : "rgba(255,255,255,0.08)"};
  border-radius: 14px; padding: 22px;
}
.card h3 { font-size: 16px; margin-bottom: 8px; }
.card p { font-size: 13px; color: #94a3b8; }
.featured { border-color: #6366f1; box-shadow: 0 0 28px rgba(99,102,241,0.2); }
.price { font-size: 32px; font-weight: 800; margin: 10px 0; }
.price span { font-size: 14px; font-weight: 400; color: #94a3b8; }
.modal { margin: auto; border-radius: 16px; padding: 24px; border: 1px solid rgba(255,255,255,0.12); background: #151b2b; color: #fff; }
.modal form { display: flex; flex-direction: column; gap: 12px; width: 280px; }
.modal input { padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: #0f172a; color: #fff; }
.toast {
  position: fixed; bottom: 20px; right: 20px; background: #10b981; color: #fff;
  padding: 10px 16px; border-radius: 10px; font-size: 13px; display: none;
}`,
    },
    {
      path: "app.js",
      language: "javascript",
      content: `let yearly = false;
document.getElementById("billingToggle").onclick = () => {
  yearly = !yearly;
  document.getElementById("billingToggle").textContent = yearly ? "已切换年付 (省 20%)" : "切换年付 (省 20%)";
  document.querySelectorAll(".price").forEach(el => {
    const val = yearly ? el.dataset.year : el.dataset.month;
    el.innerHTML = val + "<span>/月</span>";
  });
};
const dlg = document.getElementById("leadDialog");
document.getElementById("demoBtn").onclick = () => dlg.showModal();
document.getElementById("ctaStart").onclick = () => dlg.showModal();
document.getElementById("leadForm").onsubmit = e => {
  e.preventDefault();
  const email = document.getElementById("leadEmail").value;
  localStorage.setItem("nova_demo_email", email);
  dlg.close();
  const t = document.getElementById("toast");
  t.textContent = "已收到预约：" + email;
  t.style.display = "block";
  setTimeout(() => (t.style.display = "none"), 3000);
};`,
    },
  ];
}

export function generateFallbackApp(
  prompt: string,
  existingFiles?: ProjectFile[]
): { files: ProjectFile[]; summary: string; title: string } {
  const lower = prompt.toLowerCase();
  const wantsLight = /浅色|亮色|白色|light/.test(lower);
  const wantsDark = /暗色|深色|黑|dark/.test(lower);
  const theme: "dark" | "light" = wantsLight ? "light" : "dark";

  // Multi-turn iterative refinement on existing files
  if (existingFiles && existingFiles.length > 0 && /改|换|加|增|色|主题|title|标题|dark|light/.test(lower)) {
    const updated = existingFiles.map((f) => ({ ...f }));
    const css = updated.find((f) => f.path === "styles.css");
    const html = updated.find((f) => f.path === "index.html");

    if (css) {
      if (wantsLight) {
        css.content = css.content
          .replace(/#0b0f19|#090d16|#09090b/g, "#f8fafc")
          .replace(/#121826|#121827|#121217|#111827/g, "#ffffff")
          .replace(/#f1f5f9|#e2e8f0|#f8fafc|#fafafa/g, "#0f172a");
      } else if (wantsDark) {
        css.content = css.content
          .replace(/#f8fafc|#ffffff/g, "#0b0f19")
          .replace(/#0f172a/g, "#f1f5f9");
      }
      if (/紫|purple|赛博/.test(lower)) {
        css.content = css.content.replace(/#6366f1/g, "#a855f7");
      } else if (/绿|emerald|green/.test(lower)) {
        css.content = css.content.replace(/#6366f1/g, "#10b981");
      } else if (/蓝|blue|cyan/.test(lower)) {
        css.content = css.content.replace(/#6366f1/g, "#0ea5e9");
      }
    }

    if (html && /标题|title/.test(lower)) {
      const m = prompt.match(/(?:为|成|叫)\s*[“"']?([^”"'\n]+)[”"']?/);
      if (m && m[1]) {
        html.content = html.content.replace(/<h1>.*?<\/h1>/, `<h1>${m[1].trim()}</h1>`);
      }
    }

    return {
      files: updated,
      title: "迭代优化版本",
      summary: `已根据你的新指令「${prompt.slice(0, 40)}」完成代码增量更新，并在右侧实时预览中生效。`,
    };
  }

  if (/看板|kanban|任务|todo|敏捷/.test(lower)) {
    return {
      files: makeKanbanFiles(theme),
      title: "PulseBoard 敏捷任务看板",
      summary: "已为你生成可交互的敏捷任务看板，支持新建任务、状态流转、实时搜索、JSON 导出与本地持久化。",
    };
  }
  if (/记账|收支|财务|预算|expense|finance/.test(lower)) {
    return {
      files: makeExpenseFiles(theme),
      title: "FinFlow 智能记账仪表盘",
      summary: "已构建个人收支记账仪表盘，支持收支录入、分类占比柱状图、筛选及 CSV 导出，数据自动保存在本地。",
    };
  }
  if (/番茄|专注|计时|pomodoro|timer/.test(lower)) {
    return {
      files: makePomodoroFiles(theme),
      title: "ZenFocus 番茄钟工作台",
      summary: "已完成沉浸式番茄钟工作台，支持 25/5/15 分钟模式切换、专注目标设定与今日番茄统计持久化。",
    };
  }

  return {
    files: makeSaasFiles(prompt.slice(0, 24), theme),
    title: "定制化 Web 应用",
    summary: "已根据你的需求完成产品规划与全栈代码生成，支持交互式功能体验与本地数据保存。",
  };
}

export function generateFallbackRaceCandidates(prompt: string): RaceCandidate[] {
  return [
    {
      id: "cand_a",
      label: "方案 A · 深色专业工作台",
      styleTag: "Dark Pro",
      description: "高对比度暗色工程风，适合高频效率操作与长时间使用",
      files: generateFallbackApp(prompt + " dark").files,
    },
    {
      id: "cand_b",
      label: "方案 B · 极简亮色商务风",
      styleTag: "Light Minimal",
      description: "清爽明快的浅色卡片布局，适合展示汇报与日常轻量使用",
      files: generateFallbackApp(prompt + " light").files,
    },
  ];
}
