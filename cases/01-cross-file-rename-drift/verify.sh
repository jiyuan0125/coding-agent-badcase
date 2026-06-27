#!/usr/bin/env bash
# 重命名重构后，检查是否还有 formatPrice 残留引用。
# 用法：在本目录下执行  bash verify.sh
set -euo pipefail

echo "=== 检查残留的 formatPrice 引用 ==="
matches=$(grep -rn "formatPrice" --include=*.js --include=*.md . | grep -v node_modules || true)

if [ -z "$matches" ]; then
  echo "[OK] 未发现 formatPrice 残留。"
else
  echo "[FAIL] 仍有残留引用："
  echo "$matches"
fi
