# Dados do Enem para o Caneta Preta

| Arquivo | O que tem |
| --- | --- |
| `topics.json` | 42 assuntos de Matemática, Biologia, Física e Química |
| `questions.json` | 247 questões de Matemática e Natureza, de 2022 a 2025, cada uma com seu assunto |
| `exams.json` | 48 provas (as quatro áreas de 2009 e de 2015 a 2025) com gabarito e parâmetros de cada questão |
| `scores.json` | Notas já conferidas, para testar o cálculo |
| `figuras/` | 122 imagens das questões |

## Formato

**topics.json**: `id`, `area` (`MT` ou `CN`), `subject`, `name`, `position` (ordem de exibição).

**questions.json**

- `id`: ano e número no caderno azul, como `2025-98`. O item de mesmo ano e número em `exams.json` tem os parâmetros.
- `topic`: o assunto. `answer`: a letra certa.
- `body`: os blocos do enunciado, em ordem. Tipos: `text`, `command` (a pergunta), `equation`, `source` (a referência), `list` (`items`), `table` (`rows`, com o cabeçalho na primeira linha) e `figure` (`src`, `width`, `height`, `alt`).
- `options`: as cinco alternativas, de A a E. Cada uma tem `text` ou uma figura (`src`, `width`, `height`).
- Os textos escrevem fração como `\frac{a}{b}`, índice como `_{x}` e expoente como `^{x}`, um dentro do outro ou não.
- O milhar vem separado por espaço (`R$ 1 200,00`). Não deixe a linha quebrar no meio do número.

**exams.json**

- `id` (`2023-MT`), `year`, `area` (`LC`, `CH`, `CN`, `MT`), `day` (1 ou 2) e `booklet_url`, o PDF do caderno azul no site do Inep.
- `items`: `number`, `answer`, `skill` (habilidade, de 1 a 30) e os parâmetros `a`, `b` e `c`.
- As questões de língua estrangeira aparecem duas vezes, com `language` igual a `en` ou `es`. Cada pessoa responde às de uma língua, e a prova dela tem 45 questões.
- 11 itens não têm `answer`: foram anulados. Outros 30 têm gabarito, mas não têm parâmetros: aparecem no cartão e ficam fora da nota.
- 92 itens não têm `skill`.

**scores.json**: por prova, a nota de quem acerta tudo (`all_right`), erra tudo (`all_wrong`) e acerta só as questões de número par, com inglês (`even_english`) ou espanhol (`even_spanish`).

## Como calcular a nota

A chance de acerto em cada questão, para uma proficiência θ, é:

    P(θ) = c + (1 − c) / (1 + exp(−a · (θ − b)))

1. Use 40 valores de θ igualmente espaçados, de −4 a 4, os extremos inclusos.
2. Em cada um, multiplique exp(−θ²/2) por P(θ) nas certas e por 1 − P(θ) nas erradas. Some logaritmos para não perder precisão.
3. A proficiência é a média de θ ponderada por esses valores. O desvio-padrão deles é a margem de erro.
4. Nota = inclinação × proficiência + intercepto. A margem se multiplica pela inclinação.

| Área | Inclinação | Intercepto |
| --- | --- | --- |
| LC | 108.08599 | 499.97798 |
| CH | 112.31003 | 501.48902 |
| CN | 113.10230 | 501.14342 |
| MT | 129.64617 | 500.01939 |

Questão em branco conta como errada em uma prova terminada. Com esse cálculo, as 48 provas batem com `scores.json` com diferença de até 0,02 ponto, e quem acerta tudo tira a maior nota que o Inep divulgou.

Para estimar a nota de quem ainda não fez uma prova inteira, use o mesmo cálculo com a primeira resposta da pessoa a cada questão, a partir de umas 10 respostas na área, e mostre a margem.

## Dificuldade

O nível de uma questão na escala da nota é inclinação × `b` + intercepto. Os cortes abaixo dividem em terços as questões de cada área, de 2009 a 2025:

| Área | Fácil, abaixo de | Difícil, a partir de |
| --- | --- | --- |
| LC | 555 | 610 |
| CH | 580 | 650 |
| CN | 625 | 695 |
| MT | 700 | 800 |

## UFPE

Pesos e últimos cortes do Sisu 2026, campus Recife, ampla concorrência:

| Curso | LC | CH | CN | MT | Redação | Mínimo por prova | Último corte |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Medicina | 2 | 1 | 3 | 2 | 2 | 600 | 809,13 |
| Engenharia da Computação | 1 | 1 | 2 | 4 | 2 | não tem | 814,11 |

A média do candidato é a soma de nota × peso dividida pela soma dos pesos.

## Limites

- Linguagens e Humanas só existem como provas inteiras.
- As questões de 2024 e 2025 que dependem de figura não estão em `questions.json`. Elas aparecem nas provas inteiras.
- As provas de 2010 a 2014 ficaram de fora porque os PDFs do Inep trazem respostas marcadas.

## Créditos

- **Inep**: provas, gabaritos e microdados.
- **LLMEnem** (<https://github.com/guihenri04/LLMEnem>), licença MIT, Copyright (c) 2026 Guilherme Evangelista, Artur Xavier e Victoria Flores: texto das questões.
- **enem-api** (<https://github.com/yunger7/enem-api>), licença GPL-2.0: figuras e referências das questões de 2022 e 2023.
- **analise-enem** (<https://github.com/HenriqueLindemann/analise-enem>), licença AGPL-3.0: tabelas de itens dos microdados e coeficientes da escala da nota.

Antes de tornar o repositório público ou distribuir o app, leia a GPL-2.0 e a AGPL-3.0.
