# DJ EUDES · Portfólio

Site portfólio futurista do DJ Eudes, feito com **HTML5, CSS3 e JavaScript puro** (sem frameworks).

## Estrutura

```
/dj-eudes-portfolio
├── index.html          → todo o conteúdo (textos, links, fotos, vídeos)
├── css/style.css       → visual (cores, fontes, layout, animações)
├── js/script.js        → interações (animações, modal, lightbox, player, formulário)
├── assets/
│   ├── images/         → fotos do DJ e frames do vídeo
│   ├── videos/         → vídeos MP4
│   └── icons/          → favicon
└── README.md
```

## Como abrir

Abra o `index.html` direto no navegador. Para testar como no servidor (recomendado, por causa do vídeo):

```bash
cd dj-eudes-portfolio
python3 -m http.server 8000
# acesse http://localhost:8000
```

Para publicar, envie a pasta inteira para qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, Hostinger etc.).

## O que editar (textos e contatos)

| O quê | Onde |
|---|---|
| Frase e apresentação do hero | `index.html`, seção `HERO` (`.hero__tagline`, `.hero__intro`, `.hero__chips`) |
| Texto do Sobre | `index.html`, seção `ABOUT` (palavras em destaque usam `<strong>`, `<mark>` e `<em>`) |
| Estilos musicais | cards `.style-card` na seção `ESTILOS` (cor em `--c`, selo grande em `data-mark`) |
| Tipos de evento | cards `.xp-card` e lista `.lineup` na seção `EVENTOS` |
| Contatos | seção `BOOKING`, menu mobile e rodapé |

### Contatos oficiais já configurados

- WhatsApp / telefone: **+55 84 99131-5374** → `https://wa.me/5584991315374`
- Instagram: **@djeudes.oficial** → `https://www.instagram.com/djeudes.oficial/`
- E-mail: **eudesfaustino@gmail.com** → `mailto:eudesfaustino@gmail.com`

Para trocar o número que recebe os orçamentos do formulário, edite `whatsapp` no topo de `js/script.js`.

## Fotos

Troque os arquivos em `assets/images/` mantendo o nome, ou altere o `src` no HTML.

- `dj-eudes-retrato.jpg`: foto principal do hero (funciona melhor com fundo escuro, formato retrato).
- `dj-eudes-cabine-neon.jpg`: Sobre e card "Festas anos 80".
- `dj-eudes-club-luzes.jpg`: card principal de Eventos.
- `dj-eudes-setup-evento.jpg`: card "Eventos & confraternizações".
- `video-poster-01.jpg`: capa do vídeo.

Qualquer foto com o atributo `data-lightbox` abre ampliada ao clicar (legenda em `data-caption`). O enquadramento de cada foto pode ser ajustado com `object-position` (ex.: `style="object-position: 35% 25%"`).

## Vídeos

Cada card de vídeo (`.video-card`) aceita:

```html
data-video="assets/videos/meu-video.mp4"                 <!-- arquivo MP4 -->
data-embed="https://www.youtube.com/embed/ID_DO_VIDEO"    <!-- vídeo hospedado -->
data-orientation="vertical"                               <!-- ou "horizontal" -->
data-title="Nome que aparece no player"
```

- O primeiro card já usa o vídeo real enviado (`dj-eudes-live-01.mp4`).
- Os outros três são **espaços reservados** (`video-card--placeholder`). Para ativar: preencha `data-video` ou `data-embed`, troque a imagem de capa e remova a classe `video-card--placeholder`.
- Para a prévia ao passar o mouse, inclua dentro de `.video-card__media`:
  `<video class="video-card__preview" muted loop playsinline preload="none" data-src="assets/videos/meu-video.mp4"></video>`

Dica: comprima vídeos para web (H.264, ~720p) para o site carregar rápido.

## Player musical

O player começa **desligado** e só toca depois do clique do visitante. Sem configuração, ele toca uma prévia instrumental no estilo synth-pop anos 80, gerada no próprio navegador (Web Audio). Para usar uma faixa real, crie `assets/audio/` e defina em `js/script.js`:

```js
audioSrc: "assets/audio/meu-set.mp3",
audioTitle: "Nome da faixa",
```

## Formulário de booking

Ao enviar, o formulário **abre o WhatsApp do DJ com a mensagem pronta** (nome, contato, tipo de evento, data, local e detalhes). Se preferir receber por e-mail, crie um formulário grátis no [Formspree](https://formspree.io) e cole o endpoint em `js/script.js`:

```js
formEndpoint: "https://formspree.io/f/SEU_ID",
```

## Cores e fontes

Tudo em variáveis no topo do `css/style.css`:

```css
--bg: #050505;      /* fundo */
--violet: #9b5cff;  /* roxo neon */
--blue: #2de2ff;    /* azul elétrico */
--pink: #ff3ea5;    /* rosa neon retrô */
--green: #39ff88;   /* verde neon */
```

Fontes (Google Fonts): **Unbounded** (títulos), **Space Grotesk** (texto), **JetBrains Mono** (detalhes técnicos) **Michroma** (textos em contorno) e **Monoton** (letreiro neon anos 80).

## Recursos

- Preloader com equalizador, entrada animada letra por letra
- Hero com parallax (mouse, scroll e giroscópio no celular), luz neon e onda sonora animada
- Cursor personalizado, botões magnéticos e cards com tilt 3D (desktop)
- Scroll reveal com Intersection Observer, contadores animados, marquee
- Modal de vídeo (MP4 ou YouTube) e fotos ampliáveis com teclado e swipe
- Seção de estilos musicais com cards neon e line-up de tipos de evento
- Formulário de orçamento que envia pelo WhatsApp
- Menu mobile em tela cheia, layout responsivo do celular ao desktop
- Respeita `prefers-reduced-motion` (acessibilidade)
