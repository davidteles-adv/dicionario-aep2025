# CLAUDE.md

Orientações para assistentes de IA que trabalham neste repositório.

## O que é este projeto

Painel visual (grafo interativo) do **Dicionário Estatístico-Jurisprudencial da Execução
Penal** — Agravo em Execução Penal, TJDFT, 2ª edição, recorte 2025. O usuário navega por
um grafo de forças onde cada **família temática** é um hub e cada **verbete** (subtema) é
um satélite; clicar num nó abre um painel lateral com o conteúdo doutrinário e o quadro
estatístico daquele recorte.

Não é uma aplicação com backend, build ou dependências. É **uma única página HTML
autocontida**, publicada em GitHub Pages.

## Estrutura do repositório

```
CNAME        # aep2025.davidteles.com.br — domínio custom do GitHub Pages
index.html   # a aplicação inteira: fontes, CSS, dados e JS (~1,3 MB, 4.622 linhas)
```

Não há `package.json`, build, testes, lint, CI ou `.gitattributes`. **Não introduza
nenhum deles sem pedido explícito** — a autocontenção do arquivo único é uma decisão de
projeto, não um acidente.

## Mapa do `index.html`

O arquivo tem seções bem delimitadas. Use estas faixas para localizar e editar por
`sed -n`/`grep -n` em vez de abrir o arquivo inteiro:

| Linhas      | Conteúdo |
|-------------|----------|
| 1–2         | `<meta charset>` e `<title>` |
| 3–9         | `<style>` + **6 blocos `@font-face` em base64** (Inter ×3, Source Serif 4 ×3) |
| 10–194      | CSS da aplicação (variáveis em `:root`, topbar, legenda, painel `#detail`) |
| 195–220     | Markup: `#app`, `canvas#graph`, `#topbar`, `#legend`, `aside#detail`, `#hint` |
| 222–4063    | `<script>` com `const DATA = { … }` — **o dicionário inteiro em JSON literal** |
| 4064–4622   | `<script>` com a IIFE da aplicação (física, render, interação, painel, busca) |

### Restrições críticas de edição

1. **As linhas 4 a 9 têm ~110–190 KB cada** (base64 das fontes). Nunca leia o arquivo
   inteiro de uma vez, nunca imprima essas linhas e nunca as reescreva. Para inspecionar
   o arquivo use faixas: `sed -n '195,240p' index.html`.
2. **O arquivo usa CRLF em todas as 4.622 linhas.** Qualquer edição deve preservar `\r\n`.
   Ferramentas que normalizam quebras de linha produzirão um diff de 4.622 linhas
   mascarando a mudança real — confira com `git diff --stat` antes de commitar.
3. **Não reformate nem "embeleze" o arquivo.** Não rode prettier, não reindente o CSS, não
   reserialize o JSON com outro estilo. O `DATA` usa indentação de 1 espaço por nível e
   `ensure_ascii=False` (acentos literais, UTF-8).
4. **Nenhuma requisição externa.** Fontes são data-URIs; não há `<link>`, `<img>` nem CDN.
   Manter isso: o painel precisa funcionar offline e por `file://`.

## Modelo de dados (`DATA`)

```js
DATA = {
  meta:     { total_acordaos: 2940, total_familias: 20, total_verbetes: 79, total_remissoes: 162 },
  familias: [...20],
  verbetes: [...79],
  arestas:  [...241]
}
```

### `familias[]` — hubs do grafo

```jsonc
{
  "id": "F01",            // "F" + número com zero à esquerda
  "tipo": "familia",
  "familia": "01",        // chave de agrupamento; é o que legenda e filtros comparam
  "titulo": "Progressão de Regime",
  "n": 104,               // acórdãos da família
  "pct": 3.5,             // % do recorte total
  "cor": "#0e5f66",       // cor da família — herdada por todos os seus verbetes
  "subtemas": ["1.1", "1.2", ...]   // ids de verbetes, na ordem de exibição
}
```

### `verbetes[]` — folhas do grafo e conteúdo do painel

```jsonc
{
  "id": "1.1",                    // "<família sem zero>.<sequencial>"
  "tipo": "verbete",
  "familia": "01",                // sempre igual ao campo "familia" da família dona
  "titulo": "Progressão Comum (Art. 112, *caput*, LEP): Fração e Requisitos Gerais",
  "epiteto": "núcleo estrutural do sistema progressivo",
  "n": 33,
  "cor": "#0e5f66",               // sempre idêntica à cor da família
  "estatisticas": { "Desprovido": "21 (63,6%)", "Por Turma": "1ªTC 13 · 3ªTC 11 · 2ªTC 9" },
  "remissoes": ["1.2", "1.4", "1.5", "3.1"],

  // campos de texto longo, todos opcionais (string vazia = seção some do painel):
  "visao_geral": "…", "marco_normativo": "…", "dica_memorizacao": "…",
  "posicionamento_dominante": "…", "divergencia_nuance": "…",
  "aplicacao_pratica": "…", "evolucao_temporal": "…", "teses_superiores": "…"
}
```

Ordem fixa das seções no painel (ver `renderVerbete`): visão geral → quadro estatístico →
marco normativo → dica de memorização → posicionamento dominante → divergência/nuance →
aplicação prática → evolução temporal → teses superiores → remissões.

### `arestas[]` — arestas do grafo

```jsonc
{ "origem": "F01", "destino": "1.1", "tipo": "estrutural" }  // família → verbete (79)
{ "origem": "1.1", "destino": "1.2", "tipo": "remissao"   }  // verbete ↔ verbete (162)
```

### Invariantes dos dados

Devem valer após qualquer edição de `DATA`:

- `meta.total_familias` = `familias.length`; `meta.total_verbetes` = `verbetes.length`.
- Todo id em `familias[].subtemas` existe em `verbetes`, e todo verbete aparece em
  exatamente uma lista `subtemas`.
- Existe **uma** aresta `estrutural` por verbete (79), sempre `F<familia> → <verbete>`.
- As arestas `remissao` são os pares **não-direcionados e deduplicados** de
  `verbetes[].remissoes`: os 219 pares direcionados do campo colapsam em 162 arestas
  únicas (só uma direção é guardada). `meta.total_remissoes` = 162 = nº dessas arestas.
- As remissões **não são reciprocamente completas** no campo (105 pares só existem numa
  direção). Isso é intencional e não afeta o grafo, que trata a aresta como bidirecional
  — o painel de A lista B, mas o de B pode não listar A.
- `verbete.cor` == cor da família; `verbete.familia` == prefixo numérico do `verbete.id`.
- Nenhum campo de texto contém `<` ou `>`; asteriscos são sempre balanceados.

Verificação rápida (não commite o script; rode e descarte):

```bash
python3 - <<'EOF'
import json
h=open('index.html',encoding='utf-8').read()
d,_=json.JSONDecoder().raw_decode(h, h.index('const DATA = ')+len('const DATA = '))
fam={f['id']:f for f in d['familias']}; ver={v['id']:v for v in d['verbetes']}
ids=set(fam)|set(ver)
assert d['meta']['total_familias']==len(fam) and d['meta']['total_verbetes']==len(ver)
assert all(s in ver for f in d['familias'] for s in f['subtemas'])
assert all(a['origem'] in ids and a['destino'] in ids for a in d['arestas'])
est=[a for a in d['arestas'] if a['tipo']=='estrutural']
rem={frozenset((a['origem'],a['destino'])) for a in d['arestas'] if a['tipo']=='remissao'}
assert len(est)==len(ver) and {a['destino'] for a in est}==set(ver)
assert rem=={frozenset((v['id'],r)) for v in d['verbetes'] for r in v['remissoes']}
assert d['meta']['total_remissoes']==len(rem)
assert all(v['cor']==fam['F'+v['familia']]['cor'] for v in d['verbetes'])
assert all(v['familia'].lstrip('0')==v['id'].split('.')[0] for v in d['verbetes'])
print('OK —', len(fam),'famílias,',len(ver),'verbetes,',len(rem),'remissões')
EOF
```

### Inconsistências conhecidas — **não "corrija" sem pedido**

São propriedades do recorte editorial, não bugs de código:

- **Numeração com lacunas**: não existem a família `F14` nem o verbete `6.4`. Renumerar
  quebraria referências externas ao dicionário publicado.
- **Somas não fecham**: `sum(familias[].n)` = 2.935 contra `meta.total_acordaos` = 2.940;
  a soma dos `pct` dá 99,7%. Em 6 famílias (F02, F03, F08, F10, F13, F17) a soma dos `n`
  dos verbetes difere do `n` da família em ±1 a 3 acórdãos — um mesmo acórdão pode ser
  classificado em mais de um subtema, ou em nenhum.
- **Campos vazios são normais**: 38 verbetes sem `divergencia_nuance`, 16 sem
  `dica_memorizacao`/`evolucao_temporal`/`teses_superiores`, 8 sem `epiteto`. O render já
  omite a seção correspondente.
- Quatro campos (`6.1`, `6.2`, `6.3`, `10.1`) contêm `\n` literal no texto; o HTML colapsa
  o espaço em branco, então não há efeito visual.

## Como a aplicação funciona (`<script>` final)

Tudo roda dentro de uma IIFE em modo estrito, sem módulos e sem estado global além de `DATA`.

- **Nós** (`nodes`/`nodeById`): famílias e verbetes viram nós com raio derivado de `n`
  (`15 + √n × 1.15` para famílias; `4.5 + √n × 0.62` para verbetes).
- **Layout inicial**: famílias distribuídas num anel de raio 620; verbetes em órbita ao
  redor do seu hub.
- **Física** (`tick`): repulsão O(n²) — 99 nós, é barato — molas por aresta (`estrutural`
  curta e rígida: alvo 92, força 0.09; `remissao` longa e frouxa: 205 / 0.018),
  gravidade central e atrito 0.82. `alpha` decai a 0.985 por frame; interações reaquecem
  via `alphaTarget`.
- **Render** (`draw`): canvas 2D com DPR limitado a 2; grade de pontos, arestas, nós,
  rótulos. Rótulos de família são sempre desenhados; os de verbete, só com
  `cam.scale > 0.85` ou sob hover/seleção.
- **Câmera** (`cam {x,y,scale}`): pan por arrasto, zoom por roda/pinça ancorado no cursor,
  escala travada em `[0.12, 3.2]`.
- **Realce**: com um nó selecionado, tudo que não for ele ou vizinho direto é esmaecido
  (`nodeDimmed`); a legenda oculta famílias inteiras via `hiddenFamilies` (compara
  `n.data.familia`, por isso o campo `familia` precisa bater entre família e verbete).
- **Painel** (`renderFamilia`/`renderVerbete`): HTML montado por template string.
  Remissões e subtemas viram elementos com `data-goto="<id>"`, religados a `selectNode`
  após cada render.
- **Busca**: índice normalizado sem acentos (`norm`) sobre título + epíteto + visão geral;
  filtra o grafo (`searchMatches`) e mostra até 8 sugestões.

### Convenções de conteúdo

- **Idioma**: todo o conteúdo, rótulos de UI e textos são em **português brasileiro**.
- **Markdown-lite**: os campos de texto aceitam **apenas** `**negrito**` e `*itálico*`,
  processados por `mdInline` (que escapa HTML antes). Não há suporte a listas, links,
  parágrafos ou quebras de linha — cada campo é renderizado como um bloco único.
  Os valores de `estatisticas` são escapados **sem** markdown: asteriscos ali aparecem
  literalmente. Em `titulo`, os asteriscos são removidos (`cleanMd`) nos rótulos do canvas
  e na busca, mas o `<h2>` do painel também usa `cleanMd` — ou seja, markdown em `titulo`
  nunca é renderizado como formatação.
- **Cores**: paleta fixa por família, dessaturada, sobre fundo escuro (`--bg: #0d1113`,
  acento dourado `--accent: #c9a227`). Ao criar uma família, escolha uma cor distinta das
  20 existentes e replique-a em todos os seus verbetes.
- **CSS**: sempre via variáveis de `:root`; o tema é dark-only (`color-scheme: dark`).

### Pontos do código a conhecer antes de mexer

- Em `draw()`, a variável `strokeColor` só chega ao canvas para arestas `estrutural`; o
  ramo `'var(--accent)'` das arestas de remissão é inerte (canvas não resolve variáveis
  CSS) e o traço acaba sempre `#c9a227`. O realce da aresta selecionada vem de
  `alphaLine`/`width`, não da cor.
- A flag `moved` é atualizada só no `mousemove`; o `touchend` a consulta sem que o
  caminho de toque a redefina.
- O grafo não persiste posições: cada carregamento roda o layout do zero (com jitter
  aleatório nos verbetes), então a disposição varia entre sessões.

## Fluxo de desenvolvimento

**Não há build.** Editar é editar `index.html`.

```bash
# ver o resultado
python3 -m http.server 8000    # http://localhost:8000  (ou abrir o arquivo direto)

# conferir que a edição não estourou o arquivo
git diff --stat                # espere poucas linhas; milhares = CRLF normalizado
```

Antes de commitar, verifique no navegador: o grafo estabiliza, a legenda liga/desliga
famílias, a busca encontra o verbete alterado e o painel abre sem erro no console.

### Deploy

GitHub Pages serve a branch `main` na raiz, com domínio custom em `CNAME`
(`aep2025.davidteles.com.br`). **Push para `main` publica.** Trabalhe sempre em branch de
feature e só faça merge quando a página tiver sido conferida no navegador.

## Receitas comuns

**Adicionar um verbete** — cinco lugares precisam mudar, em conjunto:

1. objeto novo em `DATA.verbetes` (id `<fam>.<n>`, `familia` e `cor` da família dona);
2. id acrescentado em `familias[].subtemas` da família correspondente;
3. aresta `{"origem":"F<fam>","destino":"<id>","tipo":"estrutural"}` em `arestas`;
4. uma aresta `remissao` por par novo (só uma direção) + o campo `remissoes` dos verbetes
   envolvidos;
5. `meta.total_verbetes` e `meta.total_remissoes` atualizados.

Depois rode o script de verificação acima.

**Editar texto de um verbete** — localize pelo id e edite in loco:

```bash
grep -n '"id": "10.3"' index.html
sed -n '2870,2890p' index.html
```

Para alterações grandes em `DATA`, prefira extrair o JSON, editar com Python e reinjetar
apenas a faixa de linhas do `DATA` (mantendo `indent=1`, `ensure_ascii=False` e CRLF),
sem tocar no restante do arquivo.

**Trocar a cor de uma família** — atualize `familias[].cor` **e** a `cor` de cada verbete
dela; o canvas lê `n.color`, que é copiado no momento da construção dos nós.
