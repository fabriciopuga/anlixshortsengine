# ANLIX SHORTS ENGINE — AUDIO & VISUAL QUALITY STANDARD

Padrão institucional obrigatório para todas as produções audiovisuais da **Universidade Anlix**.

---

## 1. AUDIO (Identidade Sonora Institucional Reutilizável)

- **Tempo / BPM**: música ambiente corporativa entre **85 e 95 BPM** (padrão oficial do motor: **90 BPM**, nunca excedendo 100 BPM).
- **Estilo**: corporate ambient moderno, eletrônico sofisticado minimalista, atmosfera cinematográfica sutil (percussão eletrônica suave, baixo quente, pulsos rítmicos delicados, pads elegantes, acentos mínimos de piano).
- **Prioridade de Narração & Auto-Ducking**:
  - O volume da trilha é ajustado automaticamente conforme a presença de narração (`AudioBed.tsx`: `volume` padrão vs. `duckedVolume` durante falas, com ataque suave de 250 ms e retorno de 420 ms).
  - Equalização da trilha com recorte sutil na região vocal (`-2.2 dB @ 2.8 kHz`) para preservar inteligibilidade da voz.
- **Masterização Limpa**:
  - Evitar clipping e distorções (`truePeakDbfs <= -1.5 dBFS`, `RMS ~ -16 dBFS`).
  - Exportar áudio em **AAC 48 kHz / 192 kbps**.
  - Utilizar apenas transições sonoras discretas (`anlix-soft-cue.wav`), sem excesso de efeitos sonoros, sem baterias agressivas, sem vocais.
  - Utilizar a trilha oficial institucional (`library/audio/anlix-official-background.mp3` / `public/audio/anlix-official-background.mp3`).

---

## 2. VISUAL QUALITY (Fidelidade Absoluta às Interfaces Originais)

- **Nunca reconstruir** interfaces do Flashman, Flashboard ou outros produtos por IA.
- **Nunca inventar** elementos visuais, botões, abas ou parâmetros.
- **Não alterar** textos, números ou parâmetros demonstrados (e **nunca sugerir valores numéricos** como regra para o cliente — orientar sempre a usar os parâmetros da própria operação).
- **Não substituir** capturas reais por imagens sintéticas.
- **Nunca inserir 2 circulações (dupla borda)**: destacar 1 elemento por vez; usar `showBorder: false` no `SpotlightFocus` quando combinado com `HighlightBox` individual.
- **Capturas e vídeos em nitidez máxima**: usar capturas PNG nativas ou gravações com super-resolução **4K (`upscaleFactor: 2.0` Lanczos + micro-nitidez em `prepare_assets.py`)**, sanitizadas exclusivamente nas regiões sensíveis.
- **Composição audiovisual**: aplicar zoom (`SmartZoom`), pan, destaques (`HighlightBox`, `SpotlightFocus`, `SectionFocus`), desfoque seletivo (`BackgroundBlur`) e callouts vetoriais em alta resolução por composição Remotion.
- **Codificação sem compressão excessiva**:
  - Quadros intermediários em **PNG sem perda** (`--image-format=png`).
  - **9:16 (Shorts)**: `1080×1920`, `30 FPS`, `H.264` (`yuv420p`), bitrate entre **12 e 20 Mbps** (padrão: `16M`).
  - **16:9 (Widescreen)**: `1920×1080`, `30 FPS`, `H.264` (`yuv420p`), bitrate entre **12 e 20 Mbps** (padrão: `16M`).

---

## 3. NARRATION PRIORITY

A informação técnica é sempre prioritária. A trilha sonora complementa a experiência e nunca disputa atenção com a demonstração, legendas ou narração. Todos os vídeos devem manter consistência sonora e visual.

