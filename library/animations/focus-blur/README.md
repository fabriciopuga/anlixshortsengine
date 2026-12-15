# ANIMATION-007 — Background Blur

Aplica desfoque seletivo (`backdrop-filter: blur`) nas quatro faixas ao redor de um retângulo alvo, preservando nitidez total na região destacada.

## Parâmetros
- `rect`: `{ x, y, width, height }` em `[0..1]`.
- `blurRadius`: raio em px (padrão `5`).
- `dimOpacity`: leve escurecimento auxiliar (padrão `0.28`).
- `startFrame`, `endFrame`, `enterDuration`.

