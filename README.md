# ANLIX SHORTS ENGINE

Motor audiovisual reutilizável e biblioteca modular para produção automatizada de Shorts técnicos da **Universidade Anlix** (9:16 • 1080×1920 • H.264 + AAC).

Projetado com **Remotion**, **React**, **TypeScript**, **FFmpeg** (integrado via `@remotion/compositor`), **JSON** e **Python (Pillow/NumPy)** para escalar a produção de tutoriais, troubleshooting e apresentações de funcionalidades dos produtos Anlix.

---

## Estrutura do Projeto

```text
anlix-shorts-engine/
├── README.md
├── AGENT_INSTRUCTIONS.md          # Fluxo permanente para produção de novos vídeos
├── package.json
├── remotion.config.ts
├── tsconfig.json
├── brand/                         # Paleta oficial, tipografia, logos SVG e diretrizes
├── config/                        # Presets de vídeo, presets de animação e regras de QA
├── library/                       # Biblioteca reutilizável de animações, transições, efeitos e templates
│   ├── animations/                # smart-zoom, smooth-zoom, highlight, spotlight, cursor, text-reveal, focus-blur
│   ├── transitions/               # SmoothTransition (ANIMATION-005)
│   ├── effects/                   # CalloutLabel (ANIMATION-006), SectionFocus (ANIMATION-008), AnlixLogo, StageChrome
│   ├── subtitles/                 # SubtitleOverlay
│   ├── audio/                     # AudioBed + gerador de trilha/cues corporativos
│   └── templates/                 # intro, tutorial, troubleshooting, feature, outro
├── engine/                        # Composição Remotion, schema de timeline, sanitizador Python e QA
│   ├── composition/
│   ├── timeline/
│   ├── screen-analysis/
│   ├── rendering/
│   └── subtitles/
├── products/                      # Metadados dos produtos Anlix (Flashman, Flashboard, etc.)
├── references/                    # Diretrizes audiovisuais da Universidade Anlix
└── projects/                      # Projetos versionáveis de cada Short
    └── 001-flashman-quality-configuration/
```

---

## Componentes Reutilizáveis da Biblioteca

| Código | Componente | Pasta | Finalidade |
|---|---|---|---|
| `ANIMATION-001` | `SmartZoom` | `library/animations/smart-zoom/` | Zoom e pan digital com ancoragem exata `[0..1]` e clamping de bordas |
| `ANIMATION-002` | `HighlightBox` | `library/animations/highlight/` | Destaque retangular arredondado com pulso discreto |
| `ANIMATION-003` | `SpotlightFocus` | `library/animations/spotlight/` | Foco luminoso com escurecimento seletivo do restante da tela |
| `ANIMATION-004` | `TextReveal` | `library/animations/text-reveal/` | Revelação tipográfica com máscara vertical limpa |
| `ANIMATION-005` | `SmoothTransition` | `library/transitions/` | Transições suaves entre cenas e capturas |
| `ANIMATION-006` | `CalloutLabel` | `library/effects/` | Cartão técnico com nome do campo e valor em fonte mono |
| `ANIMATION-007` | `BackgroundBlur` | `library/animations/focus-blur/` | Desfoque seletivo de áreas secundárias mantendo o alvo nítido |
| `ANIMATION-008` | `SectionFocus` | `library/effects/` | Destaque sequencial para grupos de configurações/menus |

---

## Como Executar

### 1. Instalar dependências
```bash
npm install
```

### 2. Gerar ativos de áudio corporativo (uma vez)
```bash
python3 library/audio/generate_audio_assets.py
```

### 3. Preparar e sanitizar capturas de um projeto
```bash
npm run sanitize:001
```

### 4. Visualizar no Remotion Studio (interativo)
```bash
npm run studio
```

### 5. Renderizar prévia e vídeo final (1080×1920 H.264 + AAC)
```bash
npm run render:001:preview
npm run render:001
```

### 6. Executar Controle de Qualidade (QA automático + extração de frames)
```bash
npm run validate:001
```

---

## Como Criar um Novo Short

Consulte [AGENT_INSTRUCTIONS.md](./AGENT_INSTRUCTIONS.md) para o fluxo completo em 10 etapas. Em resumo:
1. Crie `projects/<NNN-nome>/` com `project.json`, `storyboard/storyboard.md`, `timeline/timeline.json` e `subtitles/subtitles.json`.
2. Execute `python3 engine/screen-analysis/prepare_assets.py projects/<NNN-nome>/project.json`.
3. Registre a composição em `src/Root.tsx`.
4. Renderize a prévia (`--preview`), inspecione os frames, renderize o master final e rode `validate-output.mjs`.

