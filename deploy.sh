#!/bin/bash
# ─── 暗室 (Darkroom) GitHub Pages 部署脚本 ───
# 用法: bash deploy.sh
# 将 dist/ 目录推送到 gh-pages 分支

set -e

REPO_URL="${1:-}"  # 可选: 手动指定仓库 URL, 如 git@github.com:WindRiders/darkroom.git

echo "📦 构建项目..."
npm run build

echo "📄 生成 404.html (SPA 回退)..."
cp dist/index.html dist/404.html

echo "📄 生成 .nojekyll (禁用 Jekyll 处理)..."
touch dist/.nojekyll

echo "🚀 准备部署..."

# 进入 dist 目录, 初始化 git 并推送
cd dist

# 如果当前目录不是 git 仓库, 初始化
if [ ! -d .git ]; then
  git init
  git checkout -b gh-pages
  if [ -n "$REPO_URL" ]; then
    git remote add origin "$REPO_URL"
  fi
else
  git checkout gh-pages 2>/dev/null || git checkout -b gh-pages
fi

git add -A
git commit -m "Deploy: $(date -u +'%Y-%m-%d %H:%M UTC')" || echo "⚠️  无变更可提交"

if git remote | grep -q origin; then
  echo "⬆️  推送到 gh-pages 分支..."
  git push -f origin gh-pages
  echo ""
  echo "✅ 部署完成!"
  echo "   等待 1-2 分钟后访问: https://WindRiders.github.io/darkroom/"
else
  echo ""
  echo "⚠️  未设置远程仓库。请使用以下命令手动推送:"
  echo "   cd dist && git push -f origin gh-pages"
  echo ""
  echo "   或指定仓库 URL:"
  echo "   bash deploy.sh git@github.com:WindRiders/darkroom.git"
fi