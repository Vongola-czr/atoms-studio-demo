#!/usr/bin/env bash

cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
git branch -M main

REPO_NAME="atoms-studio-demo"
LIVE_URL=""
GITHUB_URL=""

echo ""
echo "=================================================="
echo "🚀 第 1 步 (1/2)：部署到 Vercel 获取在线可测试链接"
echo "=================================================="
if ! npx --yes vercel whoami >/dev/null 2>&1; then
  echo "🔑 首次使用 Vercel CLI，请在弹出的网页/链接中完成登录授权..."
  npx --yes vercel login
fi

VERCEL_OUT=$(mktemp)
npx --yes vercel --prod --yes 2>&1 | tee "$VERCEL_OUT"
LIVE_URL=$(grep -Eo 'https://[a-zA-Z0-9._-]+\.vercel\.app' "$VERCEL_OUT" | tail -n 1)
rm -f "$VERCEL_OUT"

if [ -n "$LIVE_URL" ]; then
  echo "✅ Vercel 在线访问链接已生成: $LIVE_URL"
else
  echo "⚠️ 未自动提取到 .vercel.app 链接，请查看上方 Vercel 输出的 Production 地址。"
fi

echo ""
echo "=================================================="
echo "📦 第 2 步 (2/2)：创建并推送 GitHub Public 代码仓库"
echo "=================================================="
if ! gh auth status >/dev/null 2>&1; then
  echo "🔑 检测到未登录 GitHub，正在调起浏览器登录..."
  gh auth login -p https -w
fi

gh auth setup-git >/dev/null 2>&1 || true
GH_USER=$(gh api /user -q .login 2>/dev/null || true)

if [ -n "$GH_USER" ]; then
  echo "👤 当前 GitHub 账号: $GH_USER"
  # 绕开 gh repo create 的 GraphQL 500 错误，改用更稳定的 REST API 创建 Public 仓库
  if gh api "/repos/$GH_USER/$REPO_NAME" >/dev/null 2>&1; then
    echo "ℹ️ 仓库 $GH_USER/$REPO_NAME 已存在，准备直接推送..."
    REMOTE_URL="https://github.com/$GH_USER/$REPO_NAME.git"
  else
    CREATE_ERR=$(mktemp)
    if gh api --method POST /user/repos \
      -f name="$REPO_NAME" \
      -f description="Atoms Studio — Multi-Agent AI Web App Builder Demo" \
      -F private=false >/dev/null 2>"$CREATE_ERR"; then
      REMOTE_URL="https://github.com/$GH_USER/$REPO_NAME.git"
    else
      echo "⚠️ GitHub API 自动建仓返回异常："
      cat "$CREATE_ERR"
      echo ""
      echo "💡 你可以打开 https://github.com/new 手动创建一个名为 atoms-studio-demo 的 Public 空仓库，"
      read -r -p "然后把仓库 HTTPS/SSH 地址粘贴到这里（直接回车可稍后手动推送）: " MANUAL_URL
      REMOTE_URL="$MANUAL_URL"
    fi
    rm -f "$CREATE_ERR"
  fi

  if [ -n "$REMOTE_URL" ]; then
    if git remote get-url origin >/dev/null 2>&1; then
      git remote set-url origin "$REMOTE_URL"
    else
      git remote add origin "$REMOTE_URL"
    fi
    if git push -u origin main; then
      GITHUB_URL="${REMOTE_URL%.git}"
      echo "✅ GitHub Public 仓库推送成功: $GITHUB_URL"
    fi
  fi
else
  echo "⚠️ 无法获取 GitHub 登录账号，可运行 'gh auth login -p https -w' 重新授权后再试。"
fi

# 自动把拿到的真实链接回填进 SUBMISSION.md
LIVE_URL="$LIVE_URL" GITHUB_URL="$GITHUB_URL" node -e '
const fs = require("fs");
let doc = fs.readFileSync("SUBMISSION.md", "utf8");
if (process.env.LIVE_URL) {
  doc = doc.replace("<部署后填入 Vercel 生产链接>", process.env.LIVE_URL);
}
if (process.env.GITHUB_URL) {
  doc = doc.replace("<推送后填入 GitHub 仓库链接>", process.env.GITHUB_URL);
}
fs.writeFileSync("SUBMISSION.md", doc, "utf8");
'

if ! git diff --quiet SUBMISSION.md 2>/dev/null; then
  git add SUBMISSION.md
  git -c user.name="Atoms Candidate" -c user.email="candidate@atoms.dev" commit -m "docs: fill deployed Vercel and GitHub links in SUBMISSION.md" >/dev/null 2>&1 || true
  if [ -n "$GITHUB_URL" ]; then
    git push origin main >/dev/null 2>&1 || true
  fi
fi

echo ""
echo "=================================================="
echo "🎉 笔试交付物汇总（可直接粘贴至飞书文档【4.笔试结果回收处】）"
echo "=================================================="
echo "1. 已部署的可测试在线链接: ${LIVE_URL:-请查看上方 Vercel Production 输出}"
echo "2. GitHub Public 代码链接: ${GITHUB_URL:-待推送}"
echo "3. 笔试说明文档 (可直接复制全文): $(pwd)/SUBMISSION.md"
echo "=================================================="
