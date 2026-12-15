#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"
git branch -M main

echo "=========================================="
echo "1/2 正在创建并推送 GitHub Public 仓库..."
echo "=========================================="
if ! gh auth status >/dev/null 2>&1; then
  echo "检测到尚未登录 GitHub CLI，正在打开浏览器登录..."
  gh auth login -p https -w
fi

REPO_NAME="atoms-studio-demo"
if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
else
  git push -u origin main
fi

GITHUB_URL=$(gh repo view --json url -q .url)
echo "✅ GitHub Public 仓库地址: $GITHUB_URL"

echo ""
echo "=========================================="
echo "2/2 正在部署到 Vercel 获取在线访问链接..."
echo "=========================================="
npx vercel --prod --yes

echo ""
echo "🎉 部署完成！请将上方输出的 Production 链接与 GitHub 链接填入飞书笔试文档及 SUBMISSION.md。"
