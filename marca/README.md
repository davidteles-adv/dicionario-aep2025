# Mapa da Pena — kit de marca

Identidade visual do perfil **@mapadapena**: execução penal explicada para famílias.
Marca institucional, sem rosto e sem divulgação de advogado. Conteúdo informativo.

## Conceito

A execução penal já é um tabuleiro: tem casas, regras escritas e peças que avançam e
recuam. O que ninguém entrega à família é o tabuleiro à vista. A metáfora admite que é
complicado e promete que existe regra — complexo, mas decifrável.

**A linha vermelha:** o lúdico está na forma, nunca no que está em jogo.
Vale ilustrar o percurso e as regras (casas, trilha, marcos, peça, mapa, bússola).
Não entra nada que sugira acaso ou aposta (dado, roleta, baralho, ficha, "sorte",
"ganhar o jogo") nem nada que infantilize a dor.

## Símbolo

O **peão-marcador**: alfinete de mapa e peça de tabuleiro têm a mesma silhueta.
Dentro da cabeça, o X que marca o destino.

| Arquivo | Uso |
|---|---|
| `simbolo-ambar.svg` | Versão principal, âmbar. Fundo noite ou papel. |
| `simbolo-noite.svg` | Versão escura, para fundo claro ou âmbar. |
| `avatar.svg` · `avatar-1080.png` | Foto de perfil do Instagram. |
| `simbolo-ambar-1024.png` | Símbolo isolado, fundo transparente. |
| `assinatura-horizontal.png` | Símbolo + nome + descritor. Fundo claro. |
| `capa-modelo-1080x1350.png` | Template de capa de carrossel. |

Área de respiro: a altura da cabeça da peça em volta de todo o conjunto.
Nunca esticar, girar, contornar, aplicar sombra ou trocar a cor do vazado do X por
outra que não seja a do fundo.

## Cores (`paleta.css`)

Cada cor tem **um** significado. É o que faz o seguidor entender o post antes de ler.

| Cor | Hex | Significa |
|---|---|---|
| Azul-noite | `#0D1B2A` | Base institucional: capa, avatar, destaques |
| Papel | `#EFE9DC` | Fundo de texto longo, glossário, slides explicativos |
| Âmbar-marco | `#E9A13B` | Marco, requisito, prazo, atenção — a cor da marca |
| Verde-avanço | `#3E9E70` | A peça anda: progressão, remição, indulto, livramento |
| Terracota-recuo | `#C4553F` | A peça volta: falta grave, regressão, perda de dias |
| Azul-rota | `#6E9CC4` | O caminho e a lei: trilha, setas, citação de artigo |

Texto sobre âmbar é sempre noite, nunca branco. Texto sobre noite é papel.
Verde e terracota só como faixa, selo ou ícone — nunca como fundo de parágrafo.

## Tipografia

Todas gratuitas (SIL Open Font License) e disponíveis no Canva e no Google Fonts.

- **Fraunces** — títulos e capas. Peso 700, entreletra −1,5%, eixo óptico em 20.
- **Instrument Sans** — texto de slide e legenda. Pesos 400 e 600.
- **DM Mono** — número da casa e selo de fonte legal. Caixa alta, entreletra +10%.

## Kit do tabuleiro

1. **Trilha pontilhada** — tracejado atravessando a arte de borda a borda, sempre na
   mesma altura. É o que emenda as capas e faz o feed inteiro virar um caminho.
2. **Casa numerada** — em DM Mono, no alto à esquerda.
3. **A peça** — de pé sobre a trilha. A posição dela na linha indica a fase da pena.
4. **Selo de fonte** — rodapé fixo: `LEP art. 126 · atual. 08/2026`.
5. **Carta da LEP** — cartão de canto dobrado para destacar um dispositivo. Carta *da lei*.
6. **X do destino** — só em post sobre extinção da pena. Escasso, por isso significa.

## Regras de texto

1. Fale com a mãe, não com o juiz.
2. Toda sigla é traduzida na primeira aparição, em todo post.
3. Um post, uma dúvida — e a dúvida vira o título.
4. Termine no próximo passo concreto.
5. Nunca prometa resultado.

## Limites

- Nada de caso concreto em comentário ou direct: explique a regra geral e indique a
  Defensoria Pública ou advogado de confiança.
- Nada de promessa, urgência fabricada, antes-e-depois ou depoimento.
- Fonte e data em toda arte.
- Aviso na bio e no último slide: "conteúdo informativo — não é consulta jurídica".
- Revisão do acervo a cada seis meses: atualize a data do selo e arquive o que envelheceu.

## Como regerar os arquivos

```sh
python3 rebuild.py        # monta manual-mapa-da-pena.html com as fontes embutidas
node gerar-pngs.mjs       # regera avatar, símbolo, assinatura e capa modelo
```

`fontes.json` guarda as três fontes em base64 — o manual é um arquivo único, sem
depender de CDN.
