# SpaceFlow

https://github.com/user-attachments/assets/e2670eb0-0a78-48aa-82b5-facb55e98db3

Gerenciamento de espaços.
Next.js 15, Prisma 7, PostgreSQL, Tailwind e shadcn/ui.

## Rodando

Precisa de Node 24+ e Docker.

```bash
npm ci
cp .env.example .env    # preencha SESSION_SECRET, MICROSOFT_* e LOGIN_DOMAINS
npm run db:up           # sobe o PostgreSQL na porta 55432
npm run db:deploy       # cria as tabelas
npm run dev             # http://localhost:3000
```

## Variáveis de ambiente

| Variável                        | Para que serve                                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `APP_URL`                       | Endereço público. Em produção, com `https://`                                                        |
| `DATABASE_URL`                  | PostgreSQL                                                                                           |
| `REDIS_URL`                     | Cache e limite de requisições. Vazio: usa só o banco e a memória                                     |
| `SESSION_SECRET`                | Assina a sessão. Gere com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `MICROSOFT_CLIENT_ID` e outras  | Login com a Microsoft (abaixo). `MICROSOFT_TENANT_ID` vazio não fixa o login em um diretório         |
| `LOGIN_DOMAINS`                 | Domínios de e-mail que podem entrar, separados por vírgula. Vazio: ninguém entra                     |
| `ADMIN_EMAILS`                  | Primeiros administradores, separados por vírgula. Vale no próximo login                              |
| `CALENDAR_ORGANIZER_EMAIL`      | Caixa de correio que manda os convites da agenda (abaixo). Vazio: sem convites                       |
| `RESEND_API_KEY`, `EMAIL_FROM`  | Envio de e-mails                                                                                     |
| `RESERVATION_COPY_EMAILS`       | Quem recebe cópia dos formulários com fórum por e-mail                                               |
| `WEBHOOK_ALLOW_PRIVATE_NETWORK` | `true` libera webhooks para a rede interna em produção                                               |
| `GOOGLE_ANALYTICS_ID`           | `G-XXXXXXXXXX`. Vazio: sem medição e sem aviso de cookies                                            |
| `PRIVACY_CONTROLLER_NAME`       | Nome da organização responsável pelos dados, mostrado na política                                    |
| `PRIVACY_OFFICER_NAME`          | Encarregado pelos dados (DPO)                                                                        |
| `PRIVACY_CONTACT_EMAIL`         | E-mail para pedidos sobre dados pessoais                                                             |
| `AUDIT_RETENTION_DAYS`          | Dias de auditoria guardados. Padrão 365, mínimo 180                                                  |

## Produção com Docker

A imagem fica em `ghcr.io/luizndev/portal-reservas`. Na VPS ou na sua máquina, só são precisos o
`docker-compose.production.yml` e um `.env` ao lado dele:

```bash
POSTGRES_PASSWORD=      # opcional (padrão: spaceflow); só letras e números, defina antes da primeira subida
SESSION_SECRET=
APP_URL=https://espacos.exemplo.com
DOMAIN=espacos.exemplo.com
MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=
LOGIN_DOMAINS=empresa.com.br
ADMIN_EMAILS=
```

```bash
docker compose -f docker-compose.production.yml up -d --wait                   # http://localhost:3000
docker compose -f docker-compose.production.yml --profile https up -d --wait   # com HTTPS no DOMAIN
docker compose -f docker-compose.production.yml pull                           # baixa a versão nova
```

As tabelas são criadas e atualizadas quando o contêiner inicia. As outras variáveis da tabela acima também valem, e podem
ser escritas direto no arquivo. `SPACEFLOW_VERSION` fixa uma versão, como `2.1.0`. Fora do `localhost`, o login exige
HTTPS. O portal só abre para a própria máquina: use o perfil `https` ou outro proxy na frente dele, porque o limite de
requisições confia no endereço que o proxy informa. Faça backup do volume `db-data`.

## E-mails

O envio usa o [Resend](https://resend.com). Crie a chave em **API Keys** e preencha `RESEND_API_KEY`.
Para entregar a qualquer pessoa, verifique um domínio em **Domains** e use-o em `EMAIL_FROM`:
o remetente de teste (`onboarding@resend.dev`) só entrega para o dono da conta do Resend.
Sem a chave, em desenvolvimento, os e-mails aparecem no terminal.

Em **Comunicação > Templates de e-mail** (só administradores), cada template diz **quando** sai, para quais formulários, e
como o e-mail fica: blocos que se arrastam (título, texto, botão, imagem, destaque, colunas, respostas do pedido…), fonte,
tamanho, cores e alinhamento. **Visualizar** mostra o resultado com dados de exemplo e **Enviar teste** manda para você.

| Gatilho                        | Quando                                         | Para quem               |
| ------------------------------ | ---------------------------------------------- | ----------------------- |
| `reservation.created`          | O pedido é enviado                             | Quem pediu              |
| `reservation.confirmed`        | O pedido é aceito                              | Quem pediu              |
| `reservation.denied`           | O pedido é recusado                            | Quem pediu              |
| `reservation.reopened`         | Um pedido avaliado volta a aguardar            | Quem pediu              |
| `reservation.review_requested` | Chega um pedido novo                           | Quem edita o formulário |
| `user.first_login`             | Primeira entrada                               | A pessoa                |
| `user.login`                   | Cada entrada depois da primeira                | A pessoa                |
| `user.access_changed`          | A administração muda o papel ou os formulários | A pessoa                |
| `user.deleted`                 | A pessoa exclui a conta                        | A pessoa                |

- **Dados**: os da pessoa (`{{firstName}}`, `{{jobTitle}}`…) valem em todos; os da reserva (`{{code}}`, `{{room}}`…), só
  nos gatilhos de reserva. Escolhendo formulários, as perguntas deles também entram, como `{{answers.software}}`. A lista
  fica em `email-triggers.constants.ts`. Um dado que não existe no gatilho não deixa salvar.
- **Mais de um template** ativo no mesmo gatilho vira mais de um e-mail. A exceção é o template de um formulário, que
  substitui o geral naquele formulário.
- **Fontes**: só as que já vêm instaladas nos computadores e celulares, porque a maioria dos leitores de e-mail ignora fontes da internet.
- **Falhas**: tenta mais duas vezes (2 e 10 segundos depois) e mostra o motivo no card. O pedido não depende do e-mail.
- **HTML**: o botão **HTML** no topo do editor transforma os blocos em código, que dá para mudar por inteiro ou trocar por
  outro. As chaves são as mesmas, mais `{{answersTable}}` (tabela com as respostas). Imagens e GIFs enviados viram
  anexo dentro do e-mail; os de fora usam o endereço `https://`. Vídeo não toca na maioria dos leitores: use um GIF ou
  uma imagem com link. Voltar para os blocos descarta o HTML.
- O desenho fica no banco em JSON, e o HTML sai do [React Email](https://react.email) (`render-template.tsx`). Links e
  estilos são conferidos ao salvar. No modo HTML vale o código escrito: os dados entram escapados, a prévia não roda
  scripts, e `<script>`, `<iframe>`, `<object>` e `<embed>` são recusados.

## Login com a Microsoft

1. Em [portal.azure.com](https://portal.azure.com), abra **Microsoft Entra ID > Registros de aplicativo > Novo registro**.
2. Em URI de redirecionamento, escolha **Web** e informe `http://localhost:3000/api/auth/microsoft/callback`.
   Em produção, adicione a mesma rota com o seu domínio.
3. Copie o **ID do aplicativo** para `MICROSOFT_CLIENT_ID` e o **ID do diretório** para `MICROSOFT_TENANT_ID`.
4. Em **Certificados e segredos**, crie um segredo e copie o **Valor** para `MICROSOFT_CLIENT_SECRET`.
5. Em **Permissões de API**, mantenha `User.Read` (Microsoft Graph, delegada).
6. Em `LOGIN_DOMAINS`, escreva os domínios que podem entrar, como `empresa.com.br,filial.com.br`. Vale o domínio exato da conta
   Microsoft: um subdomínio precisa entrar na lista.

A cada login, o perfil e a foto são atualizados no banco.

## Convite da agenda

Ao confirmar uma reserva, o portal cria um evento no Outlook, que é a mesma agenda do Teams. Quem pediu entra como
participante obrigatório, e os editores daquele formulário, como opcionais. Se a reserva for negada depois, o evento é
cancelado. O título e a descrição são escritos em **Configurações > Convite da agenda**.

O envio usa o mesmo aplicativo do login, com uma permissão a mais. Quem administra o Microsoft 365 precisa:

1. Em **Permissões de API**, adicionar `Calendars.ReadWrite` do Microsoft Graph, do tipo **Aplicativo**, e clicar em
   **Conceder consentimento do administrador**.
2. Escolher a caixa que vai organizar os convites, como `espacos@exemplo.com`, e informá-la em
   `CALENDAR_ORGANIZER_EMAIL`. Ela precisa ter licença do Exchange Online.
3. Preencher `MICROSOFT_TENANT_ID` com o ID do diretório. Sem ele, o aplicativo não consegue entrar sozinho.
4. Limitar o aplicativo a essa caixa com o
   [RBAC para aplicativos do Exchange Online](https://learn.microsoft.com/exchange/permissions-exo/application-rbac).
   Sem o limite, a permissão alcança a agenda de todas as pessoas da organização.

O convite sai depois da resposta e nunca impede a confirmação. São três tentativas; se todas falharem, o motivo aparece na
mesma página, com **Enviar de novo** (`sync-calendar.use-case.ts`). Datas que já passaram não geram convite.

## Papéis

| Papel         | O que faz                                                                       |
| ------------- | ------------------------------------------------------------------------------- |
| Professor     | Reserva e vê só os próprios pedidos. É o papel de quem entra pela primeira vez. |
| Editor        | Também vê, confirma e nega os pedidos dos formulários escolhidos para ele.      |
| Administrador | Vê e faz tudo: formulários, comunicação, permissões, auditoria e configurações. |

O primeiro administrador vem do `.env`: ponha a conta Microsoft em `ADMIN_EMAILS`, reinicie o portal e
entre de novo. Os outros papéis são dados em **Administração > Permissões**, com
o nível de acesso e os formulários de cada pessoa: os escolhidos para um editor são os que ele vê no início e na lista
de reservas. Quem continuar em
`ADMIN_EMAILS` volta a ser administrador a cada login.

O menu só esconde os links. O acesso é conferido no servidor, em cada página (`requirePageAdmin`,
`requirePageReviewer`), rota da API (`requireApiAdmin`) e pedido (`canManageForm`).

## Formulários dinâmicos

Cada tipo de reserva é uma linha de `Form`: `id` (o endereço), `name`, `description` e `definition`,
um JSON com etapas, campos, opções e regras. A tela, a validação no navegador e no servidor e o e-mail
saem desse JSON. Edite em **Reservas > Formulários**, clicando em cada pergunta ou direto no JSON.

| Chave da definição | O que faz                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| `prefix`           | Começo do código do pedido (`IT-1`, `IT-2`...; cada prefixo tem a sua sequência)                   |
| `leadDays`         | Prazo mínimo; uma opção pode pedir mais (`leadDays` nela)                                          |
| `lock`             | `nenhum`, `dia` ou `turno`: quando o ambiente fica reservado para um pedido só                     |
| `emailForum`       | Manda cópia do pedido para `RESERVATION_COPY_EMAILS`                                               |
| `steps[].fields[]` | `type`, `label`, `required`, `options`, `showWhen`, `role`, `width`, `max`, `minLabel`, `maxLabel` |

O campo `shift` recebe as opções de **Configurações > Turnos**, então não tem `options` no JSON.

Tipos: `texto`, `paragrafo`, `numero`, `escolha`, `caixas`, `selecao`, `multiselecao`, `laboratorio` (espaço com foto), `itens`, `arquivo`,
`escala`, `classificacao`, `dia`, `horario`, `aviso`, `data` (a data da reserva) e `turno`. `arquivo` aceita PDF, imagem,
Word, Excel e PowerPoint de até 4 MB; o conteúdo é conferido no servidor.

`multiselecao` é a lista suspensa que aceita uma, várias ou todas as opções. `itens` é uma lista que a pessoa aumenta: cada item
tem os campos de `columns` (texto, link ou opções), e `itemName` dá o nome ao botão, como em "Adicionar software".

Todo formulário tem os campos `date`, `shift` e `room`. As chaves são em inglês; os valores, em português. O formato completo está em
`src/schemas/form-definition.schema.ts`. Cada pedido guarda as respostas com o rótulo da época, então
editar um formulário não muda pedidos antigos.

## Turnos

Os horários que dá para reservar valem para todos os formulários e ficam em **Configurações > Turnos**. O portal começa com
Matutino (07:00 às 12:00), Vespertino (13:00 às 17:00) e Noturno (19:00 às 22:00). Dá para criar, renomear, mudar o horário,
desativar e excluir, desde que sobre um turno ativo e que os ativos não se cruzem.

Cada pedido guarda o nome e o horário do turno escolhido. Mudar um turno não muda o que já foi reservado, e um horário já
ocupado continua ocupado mesmo que o turno seja recriado com outro nome (`room-lock.ts`). Pedidos antigos, sem turno,
ocupam o dia todo.

## Regras de negócio

| Regra                                                                   | Onde                                |
| ----------------------------------------------------------------------- | ----------------------------------- |
| Login só com conta Microsoft dos domínios em `LOGIN_DOMAINS`            | `src/modules/auth`                  |
| Sem reservas em fins de semana e feriados nacionais fixos               | `reservation-dates.ts`              |
| Prazo, dias de funcionamento e campos obrigatórios de cada formulário   | `Form`                              |
| Todo formulário pergunta o turno, e os turnos ativos não se cruzam      | `manage-shifts.use-case.ts`         |
| Um pedido por ambiente bloqueado, garantido pelo banco (`labSlot`)      | `room-lock.ts`                      |
| O mesmo envio repetido vira um pedido só (`Idempotency-Key`)            | `create-reservation.use-case.ts`    |
| Negar um pedido solta o ambiente                                        | `review-reservations.use-case.ts`   |
| Os e-mails saem depois da ação gravada, pelos templates ativos          | `send-triggered-emails.use-case.ts` |
| Toda mudança administrativa é gravada junto com o registro de auditoria | `container.ts` (`transaction`)      |

Se duas pessoas pedem o mesmo espaço ao mesmo tempo, o índice único de `labSlot` aceita a primeira. A transação da
segunda é desfeita inteira (pedido, código, auditoria e webhook) e ela recebe um 409 com o aviso de que o espaço não está
mais disponível. Vale para formulários com `lock` `dia` ou `turno`.

## Início de quem administra

Editores e administradores têm duas visões: **Gestão** (números do dia, régua e próximas reservas dos formulários que
cuidam) e **Minhas reservas**. Na régua, o horário vem das perguntas marcadas no editor como **Hora de início** e **Hora de
fim** (tipo `horario`); sem elas, do turno; sem turno, a reserva ocupa o dia todo (`day-schedule.ts`).

## Imprimir e baixar

Um pedido (no **Ver**) ou vários (marcando na lista) saem num PDF A4 só, com um pedido por página, até 200 por vez. Quem
reserva exporta os próprios; quem administra, os dos formulários que cuida (`export-reservations.use-case.ts`).

## Cache

Com `REDIS_URL`, formulários, turnos e mural são lidos do Redis e limpos assim que alguém os muda; no pior caso, valem por 60
segundos. Pedidos, permissões e espaços ocupados vêm sempre do banco. Sem `REDIS_URL`, ou com o Redis fora do ar, o portal
funciona igual, lendo só do banco.

## Avisos, comunicados e fotos

- **Mural**: avisos da tela inicial. Cada um pode ser ativado, agendado e ter fim; o mural todo também desliga.
- **Comunicados**: janelas com imagem, GIF (até 5 MB) ou vídeo (até 20 MB) que abrem uma vez para todos, só
  professores ou só editores. Cada um tem início e fim opcionais. Se outro já ocupa o período para o mesmo
  público, quem publica escolhe entre manter os dois e substituir (`announcement-period.ts`).
- **Fotos dos espaços**: escolhidas ou enviadas (até 5 MB) no próprio editor de formulários. As que vêm com o portal
  ficam em `public/ambientes` (`form-photos.ts`); as enviadas ficam no banco e, como as outras, abrem sem login.

## Webhooks

Em **Controle > Webhooks** (só administradores), cada ação do sistema vira um `POST` em JSON para um endereço
de fora. O alcance é **o sistema todo** ou **só eu**: o que eu faço e o que acontece com os meus pedidos.

```json
{
  "id": "cm...",
  "event": "reservation.status_changed",
  "description": "Mudou o status de um pedido",
  "occurredAt": "2026-12-26T13:00:00.000Z",
  "actor": {
    "id": "cm...",
    "name": "Eduardo Lima",
    "email": "eduardo@empresa.com"
  },
  "target": "LAB-2",
  "details": "De Aguardando Confirmação para Confirmado",
  "data": {
    "code": "LAB-2",
    "status": "Confirmado",
    "previousStatus": "Aguardando Confirmação",
    "form": {
      "id": "multidisciplinar",
      "name": "Espaços especializados"
    },
    "space": "Auditório",
    "date": "2027-02-02",
    "requester": {
      "id": "cm...",
      "name": "Ana Souza",
      "email": "ana@empresa.com"
    },
    "answers": [
      { "field": "alunos", "question": "Participantes", "answer": "24" }
    ]
  }
}
```

- Os nomes dos eventos estão em `src/modules/webhooks/webhook-events.ts`. Pedidos, usuários e logins trazem `data`;
  os outros, só os campos comuns. Chaves e eventos são em inglês; os textos, em português.
- **Conferir a origem**: `X-SpaceFlow-Signature` é `sha256=` + HMAC-SHA256, com a chave do webhook, do texto
  `{X-SpaceFlow-Timestamp}.{corpo recebido}`.
- **Falhas**: qualquer resposta 2xx vale como recebida. Senão, tenta mais duas vezes (2 e 10 segundos depois). O
  histórico guarda 30 dias e permite reenviar. Um reenvio repete o `id`: use-o para ignorar repetidos.
- A fila é gravada junto com a ação. Se o servidor reiniciar no meio de um envio, ele fica como "Enviando" e pode ser
  reenviado pelo histórico.
- Em produção, endereços da rede interna são bloqueados, a não ser com `WEBHOOK_ALLOW_PRIVATE_NETWORK=true`.

## Organização

```
src/app/(Auth)            login
src/app/(Authenticated)   páginas que exigem sessão; o início é /
src/app/(Public)          páginas abertas, como a política de privacidade
src/app/api               só o que precisa de endereço: login, arquivos e downloads
src/actions               server actions: tudo o que muda dados ou lê dados da administração
src/modules               regras de negócio puras, por assunto
src/schemas               validações com zod
src/types                 tipos compartilhados
src/constants             valores fixos: menus, rótulos e listas
src/utils                 funções reutilizáveis
src/hooks                 estado das telas
src/components            interface usada por mais de uma página
src/services              chamadas do navegador para as actions e a API
src/server                casos de uso, repositórios, sessão e e-mail (ligados em container.ts)
src/__tests__             unit, integration e e2e
```

Componente usado por uma página só fica em `_components`, ao lado dela.

Uma server action não tem endereço fixo, mas continua recebendo requisições. Por isso toda action passa por
`run-action.ts`, que confere origem, limite de requisições, sessão e papel, e valida o que chegou com zod. O envio de
comunicado continua na API por causa do tamanho dos vídeos.

## Privacidade (LGPD)

- **Política** em `/privacidade`, aberta sem login. Preencha as variáveis `PRIVACY_*`.
- **Cookies**: com `GOOGLE_ANALYTICS_ID`, o aviso aparece e nada é enviado ao Google antes do aceite. Recusar é tão fácil
  quanto aceitar, e a escolha pode mudar no rodapé.
- **Medição**: envia só o caminho da tela, sem busca, código ou nome. No Google Analytics, desligue a opção
  **Alterações de página com base em eventos do histórico do navegador**, em Medição otimizada, para não contar em dobro.
- **Direitos**: em **Privacidade e meus dados**, cada pessoa baixa tudo o que é dela e exclui a conta. A auditoria fica, sem
  nome e e-mail.
- **Mínimo de dados**: da Microsoft ficam nome, e-mail, cargo, foto e o identificador da conta.
- **Prazo**: a auditoria antiga é apagada conforme `AUDIT_RETENTION_DAYS`. Pedidos ficam enquanto a conta existir.
- **Agenda**: o convite leva nome, e-mail e respostas do pedido para o Microsoft 365 da organização. Excluir a conta cancela
  os futuros.

## Segurança

| Risco                    | Proteção                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| Injeção de SQL           | Só consultas parametrizadas do Prisma, com testes que tentam o ataque                              |
| Scripts injetados        | Content Security Policy com nonce, sem scripts de fora além dos liberados                          |
| Outro site usar a sessão | Conferência de origem, cookie `HttpOnly` e `SameSite`; nenhuma origem é liberada por CORS          |
| Excesso de requisições   | Por minuto: 600 leituras, 120 mudanças e 20 exportações por pessoa; 100 tentativas de login por IP |
| Arquivo disfarçado       | Tipo conferido pelo conteúdo e tamanho limitado                                                    |

## Testes

```bash
npm test                    # unidade e componentes: Vitest e React Testing Library
npm run test:integration    # casos de uso e API com PostgreSQL e Redis de verdade
npm run test:coverage       # os dois, com mínimo de 80%
npm run test:e2e            # navegador: Playwright, com banco e build separados
npm run test:cypress        # navegador: Cypress, nos fluxos principais
npm run test:cypress:open   # o mesmo, na janela do Cypress
```

Integração e navegador usam os serviços de `npm run db:up`, em bancos próprios. Playwright e Cypress dividem o mesmo
banco e as mesmas portas: rode um por vez. O Cypress abre no Chrome; para outro navegador, defina `CYPRESS_BROWSER`.

## CI/CD

- `.github/workflows/ci.yml`: a cada branch e pull request, instala com `npm ci`, roda os testes com cobertura, lint, tipos,
  Prettier, build, Playwright e Cypress.
- `.github/workflows/docker.yml`: na `main` e em tags `v*`, repete tudo isso e publica a imagem.

Os commits seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br), conferidos pelo commitlint.
Para lançar uma versão, atualize o `package.json` e o `CHANGELOG.md` e crie a tag `vX.Y.Z`.
