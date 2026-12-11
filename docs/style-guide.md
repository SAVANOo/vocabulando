# Style Guide — Vocabulando (*Caderno Lexicográfico Tátil*)

Identidade visual oficial do **Vocabulando** para Mobile (React Native / Expo) e Web (React / Vite).

---

## 1. Direção Estética & Princípios Anti-AI-Slop

- **Conceito:** *Caderno Lexicográfico Tátil* — papel quente de dicionário impresso com tinta sálvia e dourado de marcador de página no **Modo Dia (Sálvia & Papel)**, e grafite sereno sem preto puro no **Modo Noite (Noturno Suave)**.
- **Zero estética genérica de IA:**
  - Proibido roxo/violeta como cor primária ou de tema.
  - Proibido fundos `#000000` ou `#FFFFFF` clínico puro como fundo global.
  - Proibido eyebrows `UPPERCASE` repetitivos acima de todos os títulos.
  - Proibido grids simétricos de 3 cards idênticos para métricas (usar blocos editoriais assimétricos com hierarquia tipográfica).
  - Proibido dingbats Unicode (`✓`, `✕`, `▲`, `▾`, `▼`, `★`) na interface — usar exclusivamente ícones SVG do componente `AppIcon` / `lucide-react`.
  - Proibido vazar IDs internos (`wordId`, UUIDs, chaves técnicas) ou jargão técnico (`RBAC`, `guest`, `SRS`) na UI voltada ao usuário final.

---

## 2. Paletas & Contraste WCAG AA

### Modo Dia — *Sálvia & Papel* (padrão)

| Token | Hex | Uso | Contraste |
| :--- | :--- | :--- | :--- |
| `bg` | `#F6F3EC` | Fundo principal de página/tela (papel creme) | — |
| `surface` | `#FFFFFF` | Superfície de cards, verbetes e modais | — |
| `surfaceAlt` | `#EDE8DD` | Superfície secundária, skeletons, pílulas | — |
| `border` | `#DFD8CA` | Fios editoriais `1px` e divisórias | — |
| `text` | `#1C1B18` | Texto principal (tinta carvão quente) | `15.5:1` sobre `#FFFFFF` |
| `muted` | `#656056` | Metadados, transcrição fonética, legendas | `5.8:1` sobre `#FFFFFF` |
| `accent` | `#246A52` | Ação primária, selo I4, destaque editorial | `6.4:1` sobre `#FFFFFF` |
| `accentSoft` | `rgba(36, 106, 82, 0.12)` | Realce suave de seleções e tags | — |
| `accentInk` | `#FFFFFF` | Texto sobre `accent` | `6.4:1` |
| `gold` | `#8A5A10` | **Corrigido WCAG AA** — marcos, ofensiva, marcador | `>= 4.8:1` sobre `#FFFFFF` |
| `success` | `#246A52` | Acertos e domínio lexical | `6.4:1` sobre `#FFFFFF` |
| `danger` | `#B42318` | **Corrigido WCAG AA** — erros e alertas | `>= 6.1:1` sobre `#FFFFFF` |

### Modo Noite — *Noturno Suave*

| Token | Hex | Uso | Contraste |
| :--- | :--- | :--- | :--- |
| `bg` | `#13161C` | Fundo principal noturno (ardósia profunda) | — |
| `surface` | `#1B1F28` | Superfície de cards e modais | — |
| `surfaceAlt` | `#232834` | Superfície secundária e skeletons | — |
| `border` | `#2F3545` | Fios editoriais `1px` | — |
| `text` | `#EFEDE8` | Texto principal (marfim suave) | `13.8:1` sobre `#1B1F28` |
| `muted` | `#9EA5B3` | Metadados e legendas | `6.4:1` sobre `#1B1F28` |
| `accent` | `#67B897` | Sálvia luminoso | `7.3:1` sobre `#1B1F28` |
| `accentSoft` | `rgba(103, 184, 151, 0.14)` | Realce suave | — |
| `accentInk` | `#0E1914` | Texto sobre `accent` | `8.4:1` |
| `gold` | `#E8B86D` | Marcos e marcador dourado | `9.2:1` sobre `#1B1F28` |
| `success` | `#67B897` | Acertos | `7.3:1` sobre `#1B1F28` |
| `danger` | `#FF8C7A` | Erros | `7.1:1` sobre `#1B1F28` |

---

## 3. Os 8 Temas Lexicais (`tintDay` & `tintNight`)

Cada tema possui cor calibrada para leitura confortável e contraste AA sobre `#FFFFFF` (`tintDay >= 4.8:1`) e sobre `#1B1F28` (`tintNight >= 5.5:1`). O helper `getThemeTint(themeId, isDark)` seleciona automaticamente o tom correto.

| ID | Rótulo | `tintDay` | `tintNight` | Ícone (`AppIcon`) |
| :--- | :--- | :--- | :--- | :--- |
| `cinema-arte` | Cinema & Arte | `#8F4A28` | `#E09B76` | `film` |
| `escola-estudo` | Escola & Estudo | `#2E5A78` | `#7BA7C7` | `graduation` |
| `ferias-praia` | Férias & Praia | `#1F5F8B` | `#6FB6E8` | `sun` |
| `trabalho-negocios` | Trabalho & Negócios | `#285E61` | `#76C1C4` | `briefcase` |
| `tecnologia-digital` | Tecnologia & Digital | `#365372` | `#86ADDA` | `cpu` |
| `saude-bem-estar` | Saúde & Bem-estar | `#246A52` | `#67B897` | `heart` |
| `gastronomia-casa` | Gastronomia & Casa | `#8A5A10` | `#E2B05B` | `coffee` |
| `geral` | Uso Geral | `#246A52` | `#67B897` | `book` |

---

## 4. Tipografia Editorial & `tabular-nums`

- **Display / Lema (`serif`):**
  - Web: `'Newsreader', Georgia, 'Times New Roman', serif`
  - Mobile: `Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" })`
- **Corpo / Interface (`sans`):**
  - Web: `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
  - Mobile: fonte padrão do sistema com pesos `400`, `600`, `700`
- **Fonética IPA & Códigos (`mono`):**
  - Web: `'JetBrains Mono', ui-monospace, SFMono-Regular, monospace`
  - Mobile: `Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" })`
- **Alinhamento numérico (`tabular-nums`):**
  - Obrigatório em contadores de ofensiva, XP, porcentagens de precisão, paginadores (`1 / 25`), cronômetros e eixos de gráficos (`fontVariant: ["tabular-nums"]` no RN; `font-variant-numeric: tabular-nums` no CSS).

---

## 5. Geometria Concêntrica & Alvos de Toque

- **Raios concêntricos:** `R_inner = max(8, R_outer - padding)`
  - Card / Ficha principal: `cardRadius = 24px`
  - Respiro / Padding interno: `16px` (`20px` na Web)
  - Elementos internos (botões, tags, pílulas, inputs): `innerRadius = 8px` (ou `10px`/`12px` quando o card tem `padding: 20px`)
- **Alvos de toque e clique:** mínimo `44 × 44px` para botões de fechar, navegação, áudio, favoritos e ações do header.
- **Foco e Movimento Reduzido:**
  - Web: `:focus-visible` com anel `2px solid var(--accent)` e `outline-offset: 2px`.
  - Mobile & Web: respeitar `AccessibilityInfo.isReduceMotionEnabled()` e `@media (prefers-reduced-motion: reduce)`.

---

## 6. Símbolo Oficial **I4** & Selo **Ex-Libris Editorial**

- **Símbolo I4 (`BrandLogoAnimated` / `BrandLogoI4`):**
  - Livro aberto com capa sálvia, 4 páginas pautadas que se abrem em leque, marcador lateral dourado e o traço caligráfico em `"V"` animado via `stroke-dashoffset`, culminando no ponto dourado.
  - Disponível em duas variantes: `splash` (abertura completa) e `inline` (compacta para header e estados de carregamento).
- **Selo Ex-Libris Editorial (`ExLibrisSealSvg`):**
  - Substitui qualquer mascote genérico por um carimbo tipográfico editorial minimalista (moldura de livro/marcador com monograma e estado de humor expresso em traços discretos).
