# Storyboard — 001: Onde Configurar os Parâmetros de Qualidade do Flashman?

- **Produtos**: Flashman + Flashboard
- **Categoria**: Tutorial técnico / Dúvida frequente
- **Formato**: Vertical 9:16 • 1080×1920 • 30 fps • MP4 (H.264 + AAC)
- **Duração**: 59,5 segundos
- **Mensagem central**: Os parâmetros são configurados no Flashboard, dentro da seção Configurações. O Flashman apresenta os indicadores de qualidade utilizando os limites estabelecidos nessas configurações.

| Cena | Tempo | Template / Componentes | Captura Sanitizada | Texto / Legenda |
|---|---|---|---|---|
| 1. Abertura | 0–5s | `IntroScene`, `TextReveal`, `SmoothTransition` | Institucional Anlix | "ONDE CONFIGURAR OS PARÂMETROS DE QUALIDADE?" / "Flashman + Flashboard" |
| 2. Contextualização | 5–13s | `TutorialScene`, `SmartZoom`, `HighlightBox`, `CalloutLabel` | `01-flashman-qualidade-overview.png` → `02-flashman-qualidade-detalhes.png` | "Esses indicadores são apresentados no Flashman." |
| 3. Localização do Flashboard | 13–23s | `TutorialScene`, `SmartZoom`, `BackgroundBlur`, `SpotlightFocus`, `HighlightBox` | `03-manager-apps-flashboard.png` | "Mas onde esses parâmetros são configurados?" → "Acesse o Flashboard pelo menu Apps." |
| 4. Acesso às Configurações | 23–32s | `TutorialScene`, `SmartZoom`, `SpotlightFocus`, `HighlightBox`, `CalloutLabel` | `04-flashboard-menu-configuracoes.png` | "Dentro do Flashboard, acesse Configurações." |
| 5. Latência e Perda | 32–42s | `TutorialScene`, `SmartZoom`, `BackgroundBlur`, `HighlightBox`, `CalloutLabel` | `05-flashboard-config-latencia-pon.png` | "Aqui você define os limites utilizados na classificação dos indicadores de latência e perda." (`5 ms`, `10 ms`, `1%`, `2%`) |
| 6. Sinal da PON e Outros Grupos | 42–52s | `TutorialScene`, `SmartZoom`, `BackgroundBlur`, `HighlightBox`, `SectionFocus`, `CalloutLabel` | `05-flashboard-config-latencia-pon.png` → `06-flashboard-config-outros-grupos.png` | "Em Sinal da PON, ajuste os valores de referência de RX e TX." (`-23 dB`, `-26 dB`, `0 dB`, `-1 dB`) → "O Flashboard também centraliza outros parâmetros do ambiente." |
| 7. Encerramento | 52–59,5s | `OutroScene`, `TextReveal`, `SmoothTransition` | Institucional Anlix | "Configure no Flashboard. Acompanhe os resultados no Flashman." / "Universidade Anlix" |

## Controle de Privacidade e Fidelidade
- Captura de login (`image(20261215-171142).webp`) **descartada**.
- Credenciais PPPoE, endereços MAC, IPs WAN/gerência, identificações de CPE e e-mail `admin@anlix.io` **sanitizados** automaticamente via `engine/screen-analysis/prepare_assets.py`.
- Nenhum valor técnico foi alterado ou inventado.
- Nenhum clique ou cursor simulado foi adicionado sobre capturas estáticas.

