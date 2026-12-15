#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

REPO_NAME="atoms-studio-demo"
gh auth setup-git >/dev/null 2>&1 || true
GH_USER=$(gh api /user -q .login)
REMOTE_URL=$(git remote get-url origin)

echo "=================================================="
echo "⚡ 1/3 构建 GitHub Pages 静态站点..."
echo "=================================================="
NEXT_PUBLIC_BASE_PATH="/$REPO_NAME" npm run build
touch ./out/.nojekyll

echo ""
echo "=================================================="
echo "🚀 2/3 推送静态站点到 gh-pages 分支并开启 GitHub Pages..."
echo "=================================================="
TMP_PAGES_DIR=$(mktemp -d)
cp -R ./out/. "$TMP_PAGES_DIR/"
(
  cd "$TMP_PAGES_DIR"
  git init -q
  git checkout -q -b gh-pages
  git add -A
  git -c user.name="Atoms Candidate" -c user.email="candidate@atoms.dev" commit -q -m "deploy: publish static export to GitHub Pages"
  git remote add origin "$REMOTE_URL"
  git push -f origin gh-pages
)
rm -rf "$TMP_PAGES_DIR"

if ! gh api "/repos/$GH_USER/$REPO_NAME/pages" >/dev/null 2>&1; then
  gh api --method POST "/repos/$GH_USER/$REPO_NAME/pages" \
    -f "source[branch]=gh-pages" \
    -f "source[path]=/" >/dev/null 2>&1 || true
else
  gh api --method PUT "/repos/$GH_USER/$REPO_NAME/pages" \
    -f "source[branch]=gh-pages" \
    -f "source[path]=/" >/dev/null 2>&1 || true
fi

PAGES_URL=$(gh api "/repos/$GH_USER/$REPO_NAME/pages" -q .html_url 2>/dev/null || true)

echo ""
echo "=================================================="
echo "📦 3/3 自动回填在线链接至 SUBMISSION.md 并推送 main 分支..."
echo "=================================================="
if [ -n "$PAGES_URL" ]; then
  PAGES_URL="$PAGES_URL" node -e '
  const fs = require("fs");
  let doc = fs.readFileSync("SUBMISSION.md", "utf8");
  doc = doc.replace("<部署后填入 Vercel 生产链接>", process.env.PAGES_URL);
  fs.writeFileSync("SUBMISSION.md", doc, "utf8");
  '
fi

git add -A
if ! git diff --cached --quiet; then
  git -c user.name="Atoms Candidate" -c user.email="candidate@atoms.dev" commit -m "feat: enable static export and deploy to GitHub Pages"
fi
git push -u origin main

echo ""
echo "=================================================="
echo "🎉 GitHub Pages 部署完成！（免绑卡、永久免费）"
echo "=================================================="
echo "1. 在线可测试访问链接（首次开启约 30~60 秒生效）:"
echo "   $PAGES_URL"
echo ""
echo "2. GitHub Public 代码仓库:"
echo "   ${REMOTE_URL%.git}"
echo ""
echo "3. 笔试说明文档（已自动填入上方两个链接，可直接复制到飞书文档）:"
echo "   $(pwd)/SUBMISSION.md"
echo "=================================================="
