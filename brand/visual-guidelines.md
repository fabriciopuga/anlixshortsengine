# Diretrizes Visuais — Universidade Anlix

## 1. Posicionamento Estético
Os vídeos técnicos da **Universidade Anlix** comunicam autoridade de engenharia para provedores de internet (ISPs). A linguagem visual deve ser:
- **Corporativa e Premium**: composição limpa, margens generosas, hierarquia clara.
- **Tecnológica e Moderna**: movimentos suaves de câmera digital, microdetalhes vetoriais precisos, alto contraste legível em telas móveis.
- **Minimalista e Didática**: cada elemento na tela existe para orientar o olhar do operador para a configuração ou indicador correto.

## 2. O Que Evitar
- Estética neon exagerada ou cyberpunk.
- Transições agressivas, glitch, shakes bruscos ou zoom explosivo.
- Animações infantis ou excesso de stickers/elementos decorativos.
- Poluição visual sobre a interface real dos produtos.
- Redesenhar a interface original do Flashman/Flashboard ou inventar telas/campos.

## 3. Paleta Institucional
| Token | Nome | Hex | Uso Principal |
|---|---|---|---|
| `fakeBlack` | Fake Black | `#181818` | Fundo escuro principal e alto contraste |
| `canopyGreen` | Canopy Green | `#2A4518` | Superfícies institucionais, cartões e abertura/fechamento |
| `adaptiveGreen` | Adaptive Green | `#7CB316` | Destaques primários, indicadores positivos e barra de progresso |
| `lime` | Lime | `#BCC82E` | Acentos sutis e detalhes de apoio |
| `pulseOrange` | Pulse Orange | `#FF9215` | Atenção pontual e destaque de alertas/limites críticos |
| `softSand` | Soft Sand | `#FAF7E8` | Tipografia clara confortável e superfícies neutras claras |

## 4. Tipografia
- **Primária**: `Aeonik` (display e corpo) e `Aeonik Mono` (valores numéricos, unidades como `5 ms`, `-23 dB`, `1%`, badges de rota).
- **Alternativa homologada**: `DM Sans` (e `JetBrains Mono` para dados técnicos) carregada automaticamente quando `Aeonik` não está presente no ambiente.

## 5. Enquadramento 9:16 (1080×1920)
- **Zona superior (`0–220px`)**: cabeçalho discreto com produto(s) ativo(s), contexto de cena e progresso.
- **Palco principal (`230–1440px`)**: exibição fiel das capturas em moldura técnica limpa com zoom progressivo, spotlight, desfoque seletivo e callouts alinhados.
- **Zona de legendas (`1470–1780px`)**: área segura de leitura acima dos controles nativos de YouTube Shorts / Reels / TikTok (`bottom safe margin >= 140px`).
- **Margem lateral segura**: mínimo `56px` nas bordas esquerda e direita.

