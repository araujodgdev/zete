# zete para iPhone e iPad

Abra `Zete.xcodeproj` no Xcode 26 ou posterior e selecione o esquema Zete. O alvo é iOS 17 ou posterior. No iOS 26, as abas e os botões usam Liquid Glass do sistema. Em versões anteriores, o app usa os controles disponíveis no aparelho. Para um aparelho físico, selecione sua equipe em **Signing & Capabilities** e use um identificador disponível. Este projeto não inclui certificados nem perfis de distribuição.

## Treino local

Hoje abre o próximo exercício ou a lista de assuntos de cada matéria. Em Progresso, a última resposta de cada questão determina os acertos e a fila de revisão. Os registros ficam nas preferências locais do app em iOS, separados do histórico online. Não há sincronização automática entre os dois modos.

O arquivo Bank.swift contém 127 questões do acervo original. O gerador seleciona itens completos com textos simples e cinco alternativas, sem fórmulas em LaTeX, imagens, listas estruturadas ou tabelas. Para regenerar, execute `python3 ios/generate_bank.py` na raiz do repositório. Consulte [fontes e licenças](../licenses/README.md).

## Conta e recursos online

Em iOS, **Minha conta** abre o site publicado em WKWebView com armazenamento persistente. Entre na conta do zete para usar o banco completo, o Claude, o plano, a redação e as provas. Os PDFs externos abrem pelo sistema. A chave da Anthropic permanece no servidor. Para usar outro servidor HTTPS, altere a constante address em Zete.swift e valide o login e a política de navegação.

## Compilar sem um Mac

O workflow [iOS](../.github/workflows/ios.yml) roda no GitHub Actions a cada mudança em `ios/`, ou pelo botão **Run workflow**. Ele usa o app em um iPhone simulado e compila a versão para aparelhos. Em cada execução, **Artifacts** traz:

- `telas`: capturas de cada tela do teste.
- `zete-simulador`: o app para o Simulador do iOS.
- `zete-iphone-sem-assinatura`: um IPA que precisa ser assinado antes de instalar.

## Codex Cloud

A prévia compila os mesmos arquivos Swift da pasta Zete para WebAssembly. Ela executa o treino local em memória. Recarregar o aplicativo zera a sessão. Os recursos exclusivos do iOS, como WebKit, câmera e UserDefaults, dependem de teste no Xcode ou no aparelho. A prévia não produz um IPA assinado.
