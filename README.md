# Gabarita

Preparação para o Enem 2027 e a UFPE no Recife. Treine com 247 questões de Matemática e Natureza ou responda aos 24 cadernos azuis do Inep, de 2009 e de 2015 a 2025. O Claude é opcional.

## Instalar e rodar

Use Go 1.27, Node.js 24.11 ou superior da série 24, npm e PostgreSQL. Execute na raiz com o PostgreSQL ativo. Ajuste DATABASE_URL no .env antes das migrações caso use outro usuário ou precise de senha. Exemplo de formato: postgres://usuario:senha@127.0.0.1/gabarita.

```sh
createdb -h 127.0.0.1 -U postgres gabarita
cp .env.example .env
go mod download
go run . key:generate
go run . migrate
npm ci
npm run build
go run .
```

Abra http://localhost:8000. As questões entram no build do Vite. O servidor lê data/ e public/figuras/ ao consultar o Claude. PostgreSQL guarda contas, sessões, atividades, respostas geradas e uso diário. Para desenvolvimento com recompilação, substitua o último comando por npm run dev.

## Configurar a conta e o Claude

- A autenticação usa sessões do Laravel Go. Após cinco tentativas com o mesmo login e origem, aguarde um minuto.
- Para a recuperação de senha, rode `go run . queue:work` em outro terminal. MAIL_MAILER=log é para desenvolvimento e não envia e-mails. Proteja os logs que podem conter links de recuperação. Para enviar, configure MAIL_MAILER=resend, RESEND_API_KEY e MAIL_FROM_ADDRESS de domínio verificado no .env.
- Cole a chave somente em ANTHROPIC_API_KEY no .env e reinicie o servidor. ANTHROPIC_MODEL vem com claude-sonnet-5-6. Confira a disponibilidade do identificador na sua conta.
- Peça uma explicação depois de responder, selecione um assunto no treino ou informe o tema e anexe foto ou texto em Redação. O Claude recebe o material e o histórico da conversa. Evite dados pessoais. Confira as notas sugeridas antes de registrar.
- Há 20 pedidos novos por conta e dia em Recife. Uma falha externa pode consumir uma tentativa. Respostas concluídas ficam salvas por conta. Pedidos idênticos usam o cache.

## Estudar

Em Plano, a conversa guiada funciona sem chave e aceita respostas curtas. O rascunho guarda as últimas 32 trocas até aplicar ou cancelar. Com o Claude ativo, até 14 trocas anteriores acompanham cada pedido. Escolha objetivo, matérias STEM, assunto, dias, minutos, dificuldade, intervalo de revisão, atividades extras e data. Cada questão vale cinco minutos na estimativa. A semana começa na segunda, conta questões distintas e prioriza a revisão de erros. A previsão inicial é 7 de novembro de 2027.
Com a chave, o Claude propõe ajustes com base no pedido, no plano, no progresso e nos assuntos com erros. Apenas as preferências validadas entram em vigor ao aplicar. O Claude não edita notas ou contas. A câmera depende do navegador. A foto (até 20 MB) é reduzida localmente e enviada como JPEG ao pedir correção. O cache privado da resposta pode incluir a transcrição. O Inep ainda não confirmou a data.

Abra o PDF e use o cartão de cada dia. O tempo continua ao sair. Com a página aberta, as marcações pendentes ficam no navegador por conta e sincronizam ao reconectar. Abrir a página ou o PDF do zero exige rede. Evite editar o mesmo cartão em dois aparelhos ao mesmo tempo, pois prevalece a revisão mais recente.

O painel usa a última prova finalizada de cada área ou, sem prova, a primeira resposta de pelo menos dez itens calibrados. A margem é um desvio-padrão posterior. Para redação vale o último registro. Consulte [a auditoria](DADOS.md) e [o método e os créditos originais](data/LEIA-ME.md).

## Testar

Use um usuário local com permissão para criar bancos de teste. A suíte simula questões, assuntos, redação por texto ou foto e planejamento com Claude sem chave real.

```sh
go test ./...
npm run types:check
node tests/score.mjs
npm run build
```

Com Python 3, curl e poppler-utils, execute `python3 tests/audit.py` para baixar e conferir PDFs e tabelas. O primeiro argumento opcional é o diretório de cache.

## Publicar

1. Use PostgreSQL com usuário dedicado. No servidor, crie .env com APP_ENV=production, APP_DEBUG=false, APP_URL com HTTPS, DATABASE_URL e as variáveis de e-mail. Gere uma APP_KEY exclusiva uma vez e preserve-a nas atualizações.
2. Rode `npm ci && npm run build && go build -o app .` para o sistema de destino. Envie o binário, public/, data/ e storage/. Não exponha a raiz do projeto.
3. Faça backup e rode `./app migrate --force`. Inicie `./app` e `./app queue:work` como serviços na raiz, com reinício automático. Confira /up. A porta padrão é 8000.
4. No proxy HTTPS, preserve Host, desative o buffering de /claude e permita tempo para streaming. Configure somente IPs confiáveis em bootstrap/app.go conforme a [documentação](https://laravel.com/go/docs/deployment).
5. Mantenha o projeto privado e revise as licenças de dados e imagens antes de distribuir.

Para enviar esta cópia usando uma conta autorizada, rode `gh repo create araujodgdev/gabarita --private --source=. --remote=origin --push`. Se o repositório privado já existir vazio, use `git remote add origin https://github.com/araujodgdev/gabarita.git` e `git push -u origin main`.
