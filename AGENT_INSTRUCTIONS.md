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

### Identidade Visual Anlix (`brand/colors.json` e `brand/typography.json`)
- **Paleta obrigatória**: Fake Black (`#181818`), Canopy Green (`#2A4518`), Adaptive Green (`#7CB316`), Lime (`#BCC82E`), Pulse Orange (`#FF9215`), Soft Sand (`#FAF7E8`).
- **Tipografia**: `Aeonik` / `Aeonik Mono` com fallback homologado `DM Sans` / `JetBrains Mono`.
- **Estilo**: corporativo, premium, tecnológico, moderno, minimalista e didático.
- **Proibido**: neon exagerado, cyberpunk, transições agressivas, animações infantis, poluição visual.

### Fidelidade às Interfaces
- **Nunca redesenhe** as telas do Flashman, Flashboard ou outros produtos Anlix.
- **Nunca invente** botões, abas, parâmetros, valores ou funcionalidades ausentes no material.
- **Não altere** os valores demonstrados nas capturas.
- **Não simule** cursor de mouse, cliques ou navegação em capturas estáticas. Use câmera digital (`SmartZoom`, `SmoothZoom`), `SpotlightFocus`, `HighlightBox`, `BackgroundBlur`, `SectionFocus` e `CalloutLabel`. Quando for necessária uma interação real, solicite uma gravação de tela.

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

