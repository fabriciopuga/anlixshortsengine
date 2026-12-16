# AGENT_INSTRUCTIONS — ANLIX SHORTS ENGINE

Este documento contém as instruções permanentes para agentes de IA que produzem vídeos técnicos da **Universidade Anlix** utilizando o **Anlix Shorts Engine**.

---

## 1. Regra de Ouro: Biblioteca Primeiro

Antes de criar qualquer nova animação, transição ou template:
1. Consulte `config/animation-presets.json` e `library/index.ts`.
2. Reutilize os componentes existentes (`ANIMATION-001` a `ANIMATION-008`, `IntroScene`, `TutorialScene`, `TroubleshootingScene`, `FeatureShowcaseScene`, `OutroScene`, `SubtitleOverlay`, `AudioBed`).
3. Só crie um novo componente se o padrão visual ainda não existir — e, nesse caso, parametrize-o, documente-o na `library/` e registre-o em `config/animation-presets.json`.

---

## 2. Fluxo Padrão de Produção (10 Etapas)

Sempre que receber um pedido simplificado, como:
- *"Produza um Short sobre como configurar os limites de latência no Flashboard."*
- *"Crie um vídeo de até 45 segundos demonstrando como identificar uma CPE offline no Flashman."*

Execute obrigatoriamente este fluxo:

1. **Receber o material de entrada**: gravação de tela ou conjunto de capturas.
2. **Identificar o(s) produto(s)**: consultar `products/<produto>/product.json`.
3. **Identificar a funcionalidade**: mapear menus, abas, cards, campos e valores exatos presentes no material.
4. **Interpretar o objetivo do vídeo**: definir dúvida central, mensagem principal e categoria (`tutorial`, `troubleshooting`, `feature`).
5. **Consultar a biblioteca**: selecionar templates e animações em `library/` e `config/animation-presets.json`.
6. **Criar o storyboard**: salvar em `projects/<NNN-slug>/storyboard/storyboard.md`.
7. **Preparar e sanitizar ativos**: configurar `assetPipeline` em `projects/<NNN-slug>/project.json` e executar `python3 engine/screen-analysis/prepare_assets.py projects/<NNN-slug>/project.json`.
8. **Gerar timeline e legendas**: criar `timeline/timeline.json`, `subtitles/subtitles.json` e `subtitles/subtitles.srt`, e registrar a composição em `src/Root.tsx`.
9. **Renderizar prévia e validar**:
   - Prévia rápida: `node engine/rendering/render-project.mjs projects/<NNN-slug>/project.json --preview`
   - Revisão visual dos frames de cada cena antes da aprovação final.
   - Render final: `node engine/rendering/render-project.mjs projects/<NNN-slug>/project.json`
   - Validação automática: `node engine/rendering/validate-output.mjs projects/<NNN-slug>/project.json`
10. **Salvar o projeto organizado**: manter todos os arquivos em `projects/<NNN-slug>/` prontos para versionamento.

---

## 3. Regras Inegociáveis de Identidade, Segurança e Fidelidade

### Identidade Visual, Template Oficial, Capa e Encerramento Obrigatórios (`brand/backgrounds/`, `brand/colors.json`)
- **Background Oficial (OBRIGATÓRIO sem exceção em todos os Shorts/vídeos)**:
  - Utilizar sempre o background oficial da Anlix (`brand/backgrounds/anlix-template-bg-9x16.png` e `anlix-template-bg-16x9.png` nas cenas de conteúdo; variantes `-clean` sem lockup no canto superior esquerdo na capa e no encerramento para **jamais duplicar a logo**).
- **Tela de Capa / Abertura (`IntroScene.tsx` — Zero Redundância)**:
  - Apresentar **exclusivamente 1 única vez** o conjunto `[Lagarto Logo + anlix]` (`<AnlixLogo />`) centralizado sobre o background oficial limpo e, logo abaixo (quando especificado), a pergunta/gancho direto do vídeo (ex.: *"De onde vem os dados do campo Qualidade do ACS?"*).
  - **Proibido repetir** `"ANLIX"` escrito abaixo da logo, repetir logo no canto, ou incluir `"Universidade Anlix"`, slogans, subtítulos ou categorias genéricas.
- **Tela de Encerramento (`OutroScene.tsx` — Contatos Oficiais)**:
  - Apresentar o bloco oficial **`Nossos Contatos!`** (LinkedIn `https://www.linkedin.com/company/anlix/`, Instagram `https://www.instagram.com/anlix.io/` e Site `https://www.anlix.io`) e a assinatura no canto inferior direito (`anlix / Inteligência que / acelera futuros.`), sem duplicar a logo em outro ponto da tela.
- **Nomenclatura Obrigatória das Ferramentas**:
  - Utilizar **exclusivamente**: **`Manager (Flashman)`** e **`Relatórios (Flashboard)`**.
  - Não utilizar nomes alternativos, abreviações ou descrições genéricas para identificar essas ferramentas.
  - Exibir esses nomes somente durante o conteúdo quando houver necessidade de identificar as ferramentas (nunca na tela de identidade/abertura).
- **Paleta obrigatória**: Fake Black (`#181818`), Canopy Green (`#2A4518`), Adaptive Green (`#7CB316`), Lime (`#BCC82E`), Pulse Orange (`#FF9215`), Soft Sand (`#FAF7E8`).
- **Tipografia**: `Aeonik` / `Aeonik Mono` com fallback homologado `DM Sans` / `JetBrains Mono`.
- **Estilo**: corporativo, premium, tecnológico, moderno, minimalista e didático.
- **Proibido**: neon exagerado, cyberpunk, transições agressivas, animações infantis, poluição visual.

### Padrão de Áudio e Qualidade Visual (`references/audio-visual-quality-standard.md`)
- **Áudio**: trilha oficial (`public/audio/anlix-official-background.mp3`), redução automática de volume (auto-ducking via `AudioBed`) durante falas/narração, zero clipping (`truePeak <= -1.5 dBFS`), transições sonoras discretas e AAC 192 kbps.
- **Qualidade Visual**: usar sempre capturas nativas originais ou gravações de tela com super-resolução **4K (`upscaleFactor: 2.0` Lanczos + UnsharpMask suave via `prepare_assets.py`, ou `enhance_video_asset` para vídeos)** para nitidez máxima de texto na interface (nunca reconstruir interfaces por IA), frames intermediários em **PNG sem perda** e exportação **H.264 entre 12 e 20 Mbps** (`--video-bitrate=16M`, 30 FPS).

### Fidelidade às Interfaces, Destaque Único e Zero Sugestão de Métricas
- **Nunca redesenhe** as telas do Flashman, Flashboard ou outros produtos Anlix.
- **Nunca invente** botões, abas, parâmetros, valores ou funcionalidades ausentes no material.
- **Não altere** os valores demonstrados nas capturas, mas **nunca sugira valores numéricos nas legendas ou narração** — oriente sempre o cliente a preencher com os **parâmetros da sua própria operação**.
- **Nunca Inserir 2 Circulações / Dupla Borda**: jamais combinar `SpotlightFocus` com borda + `HighlightBox` no mesmo elemento ou colocar contorno externo envolvendo campos já destacados. Quando usar `SpotlightFocus` como máscara de destaque de grupo, passar `showBorder: false`. Destacar **um elemento por vez** sequencialmente.
- **Zero Sobreposição nos Campos Reais**: jamais posicionar badges, selos de clique, caixas de texto ou cards sobre os campos reais da interface (`HighlightBox` com `fillOpacity: 0`, apenas contorno limpo ao redor do campo).
- **Zero Redundância Informativa**: não duplicar a mesma explicação em colunas laterais, títulos e legendas simultaneamente. Manter o palco da captura em largura máxima (alta resolução), usando apenas a trilha concisa de caminho na barra superior da janela (fora da captura) e a barra única de explicação/legenda em alta resolução na base.
- **Não simule** cursor de mouse, cliques ou navegação em capturas estáticas. Use câmera digital suave (`SmartZoom`, `SmoothZoom`), `SpotlightFocus`, `HighlightBox`, `BackgroundBlur` e `SectionFocus`. Quando uma gravação de tela apresentar compressão excessiva ou movimentos bruscos, priorize capturas PNG nativas com super-resolução 2.0x.

### Segurança e Privacidade (LGPD / Operação)
- **Descarte** telas de login como cena (ou utilize somente se 100% sanitizada).
- **Nunca exponha** credenciais, senhas, e-mails administrativos (`admin@...`), identificadores de clientes, MACs, números de série ou endereços IP desnecessários.
- Toda captura deve passar por `engine/screen-analysis/prepare_assets.py` e gerar `assets/manifest.json` com `sanitized: true`.

---

## 4. Checklist Obrigatório de Controle de Qualidade

Antes de aprovar qualquer entrega:
- [ ] Duração `<= 60` segundos (ou dentro do limite solicitado).
- [ ] Proporção vertical `9:16` (`1080x1920`).
- [ ] Vídeo `H.264` (`yuv420p`) e áudio `AAC`.
- [ ] Legendas sincronizadas, sem sobreposição e dentro da zona segura móvel.
- [ ] Destaques (`HighlightBox` / `SpotlightFocus`) apontando exatamente para os campos corretos.
- [ ] Nenhuma informação técnica inventada.
- [ ] Identidade visual institucional Anlix consistente.
- [ ] Nenhuma credencial ou dado sensível exposto.
- [ ] Prévia revisada visualmente (frames inspecionados) antes da renderização final.

