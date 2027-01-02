# App do zete

Feito em [Lynx](https://lynxjs.org). O código da interface fica em `src/` e a lógica sem interface, em `src/core/`. As questões e provas vêm de `../data` e entram no pacote. As figuras são baixadas do GitHub Pages.

```sh
npm ci
npm run dev
npm test
npm run build
```

`npm run dev` mostra um QR code para abrir no Lynx Go, com o iPhone na mesma rede do computador. `npm run build` gera `dist/main.lynx.bundle`. Para publicar, veja o [README da raiz](../README.md#publicar).

As respostas ficam no aparelho, no armazenamento que o aplicativo hospedeiro oferece. Se ele não oferecer nenhum, o app avisa em Progresso.

Para refazer os ícones e as onças de `src/assets/` a partir de `art/`, rode `python generate_assets.py` com o Pillow instalado.
