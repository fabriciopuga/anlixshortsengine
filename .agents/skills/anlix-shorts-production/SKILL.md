---
name: anlix-shorts-production
description: >-
  Padrão definitivo e motor de produção audiovisual da Anlix (Anlix Shorts Engine).
  Use sempre que produzir, editar ou revisar qualquer Short (9:16) ou vídeo (16:9) técnico
  a partir de capturas de tela ou gravações de tela dos produtos Anlix.
---

# ANLIX SHORTS PRODUCTION — SKILL OFICIAL

Esta skill consolida todas as regras validadas na produção de referência (`001-flashman-quality-configuration`) para garantir consistência de marca, nitidez máxima e edição limpa em todos os próximos vídeos.

---

## 1. Fluxo Obrigatório (Do Pedido ao Render Final)

1. Receber capturas PNG nativas ou gravação de tela e identificar produto(s) em `products/`.
2. Consultar componentes já existentes em `library/` e `config/animation-presets.json` antes de criar qualquer componente novo.
3. Preparar e sanitizar todos os ativos via `engine/screen-analysis/prepare_assets.py`:
   - **Imagens/Capturas**: aplicar `upscaleFactor: 2.0` (~4K via Lanczos3 + UnsharpMask suave + microcontraste `1.03`) preservando 100% da interface original.
   - **Gravações de tela**: aplicar `enhance_video_asset()` (upscale 2x até >= 3840px + `unsharp` + `-crf 14`) para nitidez máxima nos textos da interface.
   - **Privacidade**: aplicar redação em credenciais, senhas, e-mails administrativos (`admin@...`), MACs, números de série e IPs desnecessários; **descartar telas de login**.
4. Criar `projects/<NNN-slug>/storyboard/storyboard.md`, `project.json`, `timeline/timeline.json`, `subtitles/subtitles.json` e `subtitles/subtitles.srt`, e registrar a composição em `src/Root.tsx`.
5. Inspecionar stills (`npx remotion still`) de cada cena em `16:9` e `9:16` antes do render final.
6. Renderizar masters `16:9` e `9:16` em **PNG sem perda → H.264 `16M` + AAC `192k`** e validar com `validate-output.mjs`.

---

## 2. Regras Inegociáveis de Abertura, Marca e Encerramento

1. **Background Oficial Obrigatório (`StageChrome.tsx`)**:
   - Cenas de conteúdo: `brand/backgrounds/anlix-template-bg-9x16.png` e `anlix-template-bg-16x9.png`.
   - Capa (Abertura) e Encerramento: versões `-clean` sem o lockup do canto superior esquerdo para **jamais duplicar a logo**.
2. **Tela de Abertura / Capa (`IntroScene.tsx`)**:
   - Exibir **exclusivamente 1 única vez** a logo oficial `[Lagarto + anlix]` (`<AnlixLogo />`).
   - Logo abaixo dela, exibir **apenas a pergunta/título direto do vídeo** (ex.: *"De onde vem os dados do campo Qualidade do ACS?"*), quando aplicável.
   - **Proibido**: repetir `"ANLIX"` em texto separado, usar `"Universidade Anlix"`, `"Tutorial técnico"`, slogans ou descrições institucionais.
3. **Tela de Encerramento (`OutroScene.tsx`)**:
   - Utilizar exclusivamente o modelo oficial **`Nossos Contatos!`** (LinkedIn, Instagram, Site) com assinatura `anlix / Inteligência que acelera futuros.` no canto inferior direito.
4. **Nomenclatura Obrigatória das Ferramentas**:
   - Usar **exclusivamente** `Manager (Flashman)` e `Relatórios (Flashboard)` sempre que precisar identificar essas ferramentas no conteúdo.

---

## 3. Regras Críticas de Edição Visual & Roteiro

1. **NUNCA INSERIR 2 CIRCULAÇÕES / DUPLA BORDA**:
   - Jamais colocar `SpotlightFocus` (com borda) + `HighlightBox` no mesmo elemento, nem caixa externa com borda em volta de campos já destacados.
   - Quando `SpotlightFocus` for usado apenas para escurecer o fundo ao redor de uma seção inteira (`Latência & Perda`, `Sinal da PON`), passar obrigatoriamente **`"showBorder": false`**.
   - Destacar **1 elemento/campo por vez** em sequência temporal limpa (`startFrame` → `endFrame` sem acúmulo de caixas sobrepostas).
   - Usar `HighlightBox` com `borderWidth: 4.5`–`5` (linha grossa de alto contraste com sombra escura externa), `fillOpacity: 0` e **`arrow`** (`"bottom"`, `"right"`, `"bottom-left"`, etc.) apontando em tempo real para o campo/ícone mencionado sem cobrir os dados reais.
   - Em `TutorialScene.tsx` + `AnlixShortComposition.tsx`, manter todas as capturas `<Img>` montadas desde o frame 0 com `prefetch()` para **evitar tela preta / imagem quebrada** no preview ao vivo.
2. **NUNCA SUGERIR VALORES NUMÉRICOS PARA MÉTRICAS DO CLIENTE**:
   - Mesmo que a tela de demonstração exiba valores preenchidos (ex.: `5`, `10`, `1`, `2`, `-23 db`, `-26 db`), **nunca** citar ou recomendar esses valores nas legendas/roteiro como configuração sugerida.
   - Orientar sempre que o cliente deve preencher **com os parâmetros e critérios da sua própria operação**.
3. **ZERO SOBREPOSIÇÃO & ZERO REDUNDÂNCIA**:
   - Jamais colocar badges de clique, selos ou cartões flutuantes em cima dos campos reais da tela.
   - Não duplicar a explicação em coluna lateral + cabeçalho + legenda: manter o palco da captura em largura máxima (100% da área útil), a trilha concisa na barra superior da janela (fora da UI) e uma única barra de legenda sincronizada e legível na base.
4. **Enquadramento em 9:16 Sem Cortes nos Rótulos**:
   - Ao dar zoom em telas largas (`2:1`) no formato `9:16`, garantir via `SmartZoom` (`panSequence`) que tanto o rótulo do campo quanto o controle/valor permaneçam inteiramente visíveis no quadro sem cortar bordas (`focus.x = 0.35` esquerda / `0.65` direita para `scale <= 1.44` em formulários de 2 colunas).

---

## 4. Áudio Institucional

- Trilha oficial: `library/audio/anlix-official-background.mp3` (ou `public/audio/anlix-official-background.mp3`), com fade-in/out suave e auto-ducking em `AudioBed.tsx`, zero clipping e prioridade absoluta à informação técnica.

