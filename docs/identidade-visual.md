# Identidade visual · KeroSeg

Referência para aplicar a marca da KeroSeg na plataforma. Fontes:
- os três logotipos (`assets/marca/keroseg-logo-*.jpg`);
- a apresentação institucional (`assets/marca/apresentacao-keroseg.pdf`, 8 páginas): **é a melhor referência do estilo da empresa**;
- a grade de posts do Instagram (`assets/referencias/instagram-grade-posts.jpg`).

## Logotipos

| Arquivo | Versão | Onde usar |
|---|---|---|
| `keroseg-logo-horizontal.jpg` | Escudo + "KeroSeg" lado a lado (1536×1024, fundo `#f7f7f7`) | Cabeçalho do site e dos painéis |
| `keroseg-logo-vertical.jpg` | Escudo em cima, "KeroSeg" e "SEGURANÇA DO TRABALHO" embaixo (1254×1254, fundo branco) | Tela de entrada da votação, "voto registrado", login |
| `keroseg-logo-circular.jpg` | Versão vertical dentro de um círculo azul/verde (1254×1254) | Avatar, favicon, ícone de app |

Na apresentação, a versão mais usada é a horizontal **com a frase "SEGURANÇA DO TRABALHO" embaixo do nome**. Às vezes aparece com uma linha vertical fina separando o escudo do nome (página 5).

**Limitações:** os arquivos são JPEG com fundo claro, sem transparência e sem vetor. Pedir ao cliente **SVG ou PNG transparente** e o nome da fonte do logo. Enquanto isso:
- recortar a área do logo e usar sobre fundo branco ou `#f7f7f7` (o mesmo fundo da apresentação, então o recorte some no fundo);
- no tema escuro, colocar o logo dentro de uma área clara, nunca direto sobre o fundo escuro;
- em tamanho pequeno (favicon), usar só o escudo recortado.

**Recortes já prontos** (gerados dos JPEGs originais: margem removida e fundo normalizado para branco puro; é o que o protótipo usa):

| Arquivo | O que é | Onde usar |
|---|---|---|
| `keroseg-logo-horizontal-recorte.png` | Escudo + nome, sem margem (900×287) | Cabeçalho |
| `keroseg-logo-vertical-recorte.png` | Escudo + nome + assinatura, sem margem (640×608) | Entrada da votação, "voto registrado" |
| `keroseg-escudo.png` | Só o escudo, quadrado (256×256) | Favicon, ícone de app |

Como o fundo deles é branco opaco, use sempre sobre superfície branca ou clara. No tema escuro, o protótipo os coloca numa plaquinha branca arredondada. Quando o cliente mandar SVG ou PNG transparente, esses recortes podem ser descartados.

## Cores

Tiradas dos pixels do logo e da apresentação:

| Nome | Hex | De onde vem | Uso na interface |
|---|---|---|---|
| Azul-marinho | `#001C44` | Painéis escuros da apresentação (caixa de números, faixas de rodapé, cartões de destaque) | Faixas e painéis escuros, cabeçalho, fundo do tema escuro (um pouco mais claro) |
| Azul dos títulos | `#081E4E` | Títulos "SOBRE NÓS", "VAMOS CONVERSAR?" | Títulos e texto forte |
| Azul KeroSeg | `#014289` | "Kero" do logo, escudo | Botões principais, links, ícones |
| Verde KeroSeg | `#3DA531` | "Seg" do logo | Detalhes, ícones, barra sob os títulos, "já votou" |
| Verde dos títulos | `#2E7D1F` | Segunda linha dos títulos ("NÓS", "SEU MAIOR ALIADO") | Texto verde sobre fundo claro, botão de confirmar voto |
| Verde-limão | `#84CD10` | Ponta da faixa curva do logo, destaques em fundo escuro | Só sobre fundo azul-marinho (como na apresentação); nunca texto sobre branco |
| Laranja capacete | `#FCA405` | Capacete do logo | Acento raro: avisos ("ainda não começou") |
| Fundo | `#F7F7F7` | Fundo das páginas da apresentação | Fundo geral das telas; cartões em branco `#FFFFFF` |

Proporção usada pela empresa: **fundo claro + azul-marinho dominante + verde como segunda cor**. Laranja quase não aparece fora do logo.

Contraste: sobre fundo claro, texto só em `#081E4E`, `#001C44`, `#014289` ou `#2E7D1F`. Sobre azul-marinho, texto branco, e destaque em `#84CD10` ou `#3DA531`.

## Padrões visuais da apresentação e do Instagram

Elementos que se repetem e podem ser trazidos para a plataforma com moderação:

1. **Títulos em duas cores e duas linhas:** primeira linha azul-marinho, segunda verde, tudo em caixa alta e peso extra-negrito ("SOBRE / NÓS", "NOSSA EQUIPE, / SEU MAIOR ALIADO").
2. **Barrinha verde** curta (cerca de 60×4 px) logo abaixo do título.
3. **Ícones de traço** azul-marinho, às vezes com um detalhe verde, dentro de **círculos brancos** com sombra leve.
4. **Painéis azul-marinho** com cantos bem arredondados (cerca de 16 px) para números e destaques, com uma faixa verde na borda esquerda.
5. **Faixas diagonais** azul-marinho + verde nos cantos da página. Na plataforma: no máximo um detalhe, por exemplo no cabeçalho ou na tela de "voto registrado".
6. **Cartões claros** com cantos arredondados e sombra suave; listas com check verde.
7. Rodapé com contato (telefone, e-mail, site) e o slogan.

Evitar, mesmo aparecendo no material de marketing: fotos genéricas de banco de imagem, brilhos e luzes "tecnológicas", excesso de faixas diagonais. A plataforma é uma ferramenta: precisa de clareza.

## Tipografia

- Os títulos da apresentação usam uma sem serifa geométrica em caixa alta e peso extra-negrito. A mais próxima no Google Fonts é **Montserrat** (800).
- Os textos usam a mesma família em peso normal, com palavras de destaque em negrito verde ou azul.
- Os posts do Instagram também usam uma condensada pesada ("SST NÃO É GASTO."), mas para a plataforma basta uma família.

Recomendação:

| Uso | Fonte |
|---|---|
| Títulos | Montserrat 700–800 (caixa alta só em títulos curtos) |
| Texto, botões, formulários | Montserrat 400–600, ou Inter se o texto longo ficar cansativo |
| Números grandes (participação, resultado) | Montserrat 800 |

O "KeroSeg" do logo (itálico pesado) **não** deve ser recriado com fonte: usar sempre a imagem. Se o cliente informar a fonte oficial, ela substitui estas sugestões.
