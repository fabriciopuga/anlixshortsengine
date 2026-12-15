# Diretrizes Audiovisuais — Universidade Anlix

## Ritmo e Dinâmica Editorial
- **Duração alvo**: 45 a 60 segundos (máximo absoluto: 60s para compatibilidade com YouTube Shorts).
- **Movimento contínuo**: nenhuma captura estática deve permanecer completamente imóvel por mais de 3 segundos. Utilize `SmartZoom` (`driftScale >= 0.03`) ou `SmoothZoom` para manter vida visual sutil sem distração.
- **Hierarquia de atenção**:
  1. Contextualize o produto no cabeçalho superior (`StageChrome`).
  2. Direcione o olhar na captura real via `BackgroundBlur` + `SpotlightFocus` + `HighlightBox`.
  3. Reforce campos e valores exatos em cartões `CalloutLabel` de alta legibilidade móvel.
  4. Mantenha legendas sincronizadas na zona segura inferior (`SubtitleOverlay`).

## Áudio Corporativo
- Trilha ambiente minimalista, quente e discreta (`volume: 0.20–0.26`), sem batidas agressivas ou frequências estridentes.
- Sinais sutis de transição (`anlix-soft-cue.wav`) sincronizados às mudanças de cena para reforçar o ritmo didático.
- Sempre exportar com áudio **AAC** (`192k`, `48kHz`) em contêiner **MP4 (H.264, yuv420p)**.

## Política de Capturas Estáticas vs. Gravações de Tela
- Capturas estáticas recebem câmera digital (pan/zoom), destaques geométricos e callouts — **nunca** cursor simulado ou cliques inventados.
- Quando a explicação depender de demonstrar uma interação em tempo real (ex.: arrastar, preencher múltiplos formulários, aguardar feedback assíncrono), solicitar gravação de tela antes de produzir o vídeo.

