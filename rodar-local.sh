#!/usr/bin/env bash
set -euo pipefail

# ANLIX SHORTS ENGINE — Inicialização Prática Local
cd "$(dirname "$0")"

export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  # Carrega Node.js v22 via NVM quando disponível
  . "$NVM_DIR/nvm.sh"
fi
export PATH="$HOME/.local/bin:$PATH"

echo "[ANLIX ENGINE] Node.js ativo: $(node -v) | npm: $(npm -v)"

if [ ! -d "node_modules" ]; then
  echo "[ANLIX ENGINE] Instalando dependências pela primeira vez..."
  npm install
fi

# Encerra instância antiga na porta 3000 para evitar cache antigo de ativos
if command -v fuser >/dev/null 2>&1; then
  fuser -k 3000/tcp >/dev/null 2>&1 || true
fi

echo "[ANLIX ENGINE] Iniciando Remotion Studio em http://localhost:3000 ..."
exec npx remotion studio src/index.ts --port 3000

