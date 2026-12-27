# Mudanças

## Não lançado

### Novidades

- Templates de e-mail com editor visual: blocos que se arrastam, fontes, tamanhos, cores, dados de cada gatilho, prévia e envio de teste
- Edição direta do HTML de cada template, com cores no código, sugestão dos dados ao digitar `{{`, imagem, logo e GIF, e o resultado ao lado
- E-mails de primeiro acesso, login, reserva confirmada, negada ou de volta para análise, pedido para avaliar, permissões alteradas e conta excluída
- Perguntas do tipo Multi-select e Lista de itens no editor de formulários
- O laboratório de informática aceita vários softwares; em "Outros", dá para pedir mais de um, cada um com licença e link

### Mudanças

- Os domínios que podem entrar ficam em `LOGIN_DOMAINS`, no `.env`. Quem já usa o portal precisa definir antes de atualizar
- Detalhe da reserva com a foto do espaço, ícones e destaque para data, turno e quem pediu
- A régua do dia e os números do início se atualizam sozinhos a cada minuto, com as reservas novas
- Ícones próprios em dois tons no menu, no caminho da página e no botão de tema
- Permissões com uma coluna só de formulários e seleção de vários de uma vez, com busca
- Notificações na cor do fundo, com a cor do resultado só na borda e no ícone
- Webhooks com chaves e nomes de evento em inglês, como `reservation.created`. Quem já recebe os envios precisa ajustar a leitura
- Chaves em inglês em todo JSON: arquivo dos meus dados, definição dos formulários, respostas, banco e parâmetros do endereço. Os valores e os textos seguem em português. A migração converte o que já está gravado

## 2.1.0 (2026-12-26)

### Novidades

- Turnos em todos os formulários: Matutino, Vespertino e Noturno, configuráveis na administração
- Convite na agenda do Teams e do Outlook ao confirmar a reserva, com título e descrição personalizáveis
- Página 404 própria
- Menu lateral separado por assunto

### Mudanças

- "Salas com computadores" aceita uma reserva por turno em cada sala, no lugar de uma por dia
- O início passa de `/dashboard` para `/`; o endereço antigo redireciona

### Projeto

- Pastas de `modules`, `schemas` e `actions`, com as páginas em `(Auth)`, `(Authenticated)` e `(Public)`
- Testes de navegador com Cypress, além do Playwright

## 2.0.0 (2026-12-26)

Versão incompatível com a 1.0.0: banco, login e API mudaram.

### Novidades

- Login com a Microsoft no lugar de e-mail e senha
- PostgreSQL com Prisma no lugar do MongoDB
- Formulários dinâmicos, criados e editados na administração
- Papéis de professor, editor e administrador, com permissão por formulário
- Mural, comunicados, auditoria e webhooks
- Gestão com régua do dia e próximas reservas
- PDF e impressão de um ou vários pedidos
- Cache no Redis e reserva única para pedidos simultâneos
- Política de privacidade, consentimento de cookies, download dos dados e exclusão da conta
- Google Analytics opcional, só depois do aceite

### Segurança

- Limite de requisições, conferência de origem e Content Security Policy
- Menos dados pessoais guardados da conta Microsoft
- Dependências vulneráveis atualizadas

### Projeto

- Código em TypeScript
- Testes de unidade, integração e navegador, com cobertura mínima de 80%
- CI no GitHub Actions e imagem Docker
