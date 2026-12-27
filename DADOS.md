# Conferência dos dados

O [termo de adesão da UFPE ao Sisu 2026](https://sisu.ufpe.br/arquivos/2026/leis-normativos/termo_adesao_580_UFPE%20-%20SiSU%202026.pdf) confirma os pesos e mínimos. Os cortes são os menores valores entre os aprovados AC/AC do Recife na [chamada regular](https://sisu.ufpe.br/arquivos/2026/Lista_Convocacao.pdf), 70 em Medicina e 50 em Engenharia da Computação.

| Curso | Linguagens | Humanas | Natureza | Matemática | Redação | Corte |
|---|---:|---:|---:|---:|---:|---:|
| Medicina (13601) | 2 / 600 | 1 / 600 | 3 / 600 | 2 / 600 | 2 / 600 | 809,13 |
| Engenharia da Computação (58854) | 1 / 400 | 1 / 400 | 2 / 500 | 4 / 550 | 2 / 500 | 814,11 |

Cada célula traz peso e mínimo. A indicação de ausência de mínimos em Engenharia no LEIA-ME original está incorreta. Os cortes são históricos.

## Inep e TRI

- Os 24 cadernos do [Inep](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos) abriram como PDFs. Os 24 [gabaritos oficiais](data/keys.txt) conferiram com as 2.215 entradas, incluindo ambas as línguas e 11 anulações. Outros 30 itens com gabarito ficam fora do cálculo por falta de parâmetros.
- As 247 questões têm cinco opções e resposta igual à do item da prova. Houve triagem de vocabulário por caderno com pdftotext. A comparação automática não certifica cada palavra, fórmula, figura, habilidade ou classificação pedagógica. Recuperamos a foto da questão 135 de 2022 da página 16 do caderno azul do segundo dia, elevando o total a 123 imagens. Na questão 119 de 2023, ajustamos a unidade e a referência ao IBAM conforme o PDF.
- Entre os 2.174 trios a/b/c, localizamos 2.173 no conjunto azul da mesma área e ano na [tabela de terceiros citada no pacote](https://github.com/HenriqueLindemann/analise-enem/tree/master/src/tri_enem/data/itens). Em 2.079 casos também coincidiu a letra. A numeração das tabelas pode diferir do PDF. Restam 94 associações com letra divergente em 2017, 2018 e 2019 e um trio não localizado em Matemática 2019, questão 146. A presença do trio não comprova a associação exata. Preservamos os parâmetros fornecidos para reproduzir os resultados. Não houve validação independente com todos os microdados brutos.
- A TRI reproduz os 192 casos de scores.json com erro máximo inferior a 0,005 ponto. A comparação verifica o cálculo contra a referência recebida. As estimativas, os limites de dificuldade e a correção por IA não são resultados oficiais.

## Créditos

Inep, UFPE, [LLMEnem](https://github.com/guihenri04/LLMEnem) (MIT, Copyright © 2026 Guilherme Evangelista, Artur Xavier e Victoria Flores), [enem-api](https://github.com/yunger7/enem-api) (GPL-2.0) e [analise-enem](https://github.com/HenriqueLindemann/analise-enem) (AGPL-3.0). Ver [material original](data/LEIA-ME.md). A licença do esqueleto Laravel Go não substitui as licenças dos dados. Nunito, DM Sans e Caveat são distribuídas pelo Fontsource.
