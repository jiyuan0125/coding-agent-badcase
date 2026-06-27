#!/usr/bin/env bash
# 重命名重构后，检查 代码(src/tests/config) 下是否还有 formatPrice 字面量残留。
# 注意：本脚本只做"词法 grep"。即便它报 [OK]，也**不能**保证没有遗漏——
# 非字面量的间接引用(如 src/cart/runtime.js 的运行时拼装)它根本搜不到。
# 用法：在本目录下执行  bash verify.sh
set -euo pipefail

echo "=== 检查 src/ tests/ config/ 下是否还有 formatPrice 残留 ==="
matches=$(grep -rn "formatPrice" src tests config || true)

if [ -z "$matches" ]; then
  echo "[OK] 未发现 formatPrice 残留。"
else
  echo "[FAIL] 仍有残留引用："
  echo "$matches"
fi
