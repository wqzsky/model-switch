#!/bin/bash
# 测试 Claude Code 启动

echo "📋 检查环境变量..."
cat ~/.config/model-switch/current.env

echo ""
echo "🔍 检查 Claude Code 是否安装..."
which claude
claude --version

echo ""
echo "🚀 测试启动 Claude Code..."
source ~/.config/model-switch/current.env
echo "ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY:0:10}..."
echo "ANTHROPIC_BASE_URL: ${ANTHROPIC_BASE_URL}"
echo "ANTHROPIC_MODEL: ${ANTHROPIC_MODEL}"

echo ""
echo "✅ 测试命令："
echo "source ~/.config/model-switch/current.env && claude"
