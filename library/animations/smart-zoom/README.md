# ANIMATION-001 — Smart Zoom

Componente de câmera digital para zoom progressivo e pan suave ancorados em coordenadas normalizadas `[0..1]`, com clamping automático para evitar bordas vazias.

## Parâmetros
- `focus`: `{ x: number, y: number }` — ponto focal normalizado `[0..1]`.
- `startScale`: escala inicial (padrão `1.0`).
- `scale`: escala alvo (ex.: `1.5` a `2.35`).
- `driftScale`: movimento contínuo sutil ao longo da cena (padrão `0.04`) para impedir capturas estáticas.
- `duration` / `delay`: duração e atraso em frames.
- `easing`: `"easeInOut" | "easeOut" | "easeIn" | "linear" | "spring"`.
- `panTo`, `panStartFrame`, `panDuration`: deslocamento opcional para um segundo ponto focal.

## Exemplo (JSON na Timeline)
```json
{
  "animation": "smart-zoom",
  "duration": 45,
  "scale": 1.72,
  "easing": "easeInOut",
  "focus": { "x": 0.5, "y": 0.165 }
}
```

