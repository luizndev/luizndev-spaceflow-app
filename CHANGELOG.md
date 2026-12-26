# Mudanças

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
