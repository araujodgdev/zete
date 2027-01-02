# zete

App para treinar para o Enem 2027 e a UFPE no Recife: 247 questões de Matemática e Natureza, os 24 cadernos azuis do Inep de 2009 e de 2015 a 2025, redação, plano de estudo e nota estimada pela TRI.

O zete é só app. Não existe versão para navegador, conta nem servidor: as respostas ficam no aparelho. A [página de apresentação](https://araujodgdev.github.io/zete/) explica como instalar.

## O que tem aqui

- [`mobile/`](mobile/README.md): o app, em Lynx e TypeScript.
- [`ios/`](ios/README.md): uma versão menor em SwiftUI, só com o treino de questões.
- `data/`: questões, figuras, provas e parâmetros usados pelos dois. Veja o [formato e o método](data/LEIA-ME.md) e a [auditoria](DADOS.md).
- `landing/`: a página de apresentação, em HTML puro.
- `tests/`: conferência dos dados e do cálculo da nota.

Consulte as [fontes e licenças](licenses/README.md) antes de redistribuir o material.

## Testar

Use Node.js 24.

```sh
node tests/score.mjs
cd mobile && npm ci && npm test && npx tsc -p src --noEmit
```

Com Python 3, curl e poppler-utils, `python3 tests/audit.py` baixa e confere os PDFs e as tabelas oficiais. O primeiro argumento opcional é o diretório de cache.

## Publicar

`sh publish.sh` compila o app e envia o pacote, as figuras e a página de apresentação para a branch `gh-pages`, que o GitHub Pages serve. O endereço do app não muda, então o QR code continua valendo. O cache leva até 10 minutos para renovar.

O app baixa as figuras de lá. Não apague a pasta `figuras/` dessa branch.
