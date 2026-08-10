# Manutenção Rodar

Versão de manutenção do Sistema Rodar, que consiste em um sistema de gestão de manutenção de veículos da empresa.

## Login

- Usuário: `admin`
- Senha: `admin`

A autenticação usa NextAuth com sessão JWT e credenciais fixas no backend.

## Rodando localmente

```bash
npm install
npx prisma generate
npm run dev
```

Configure `.env` com `DATABASE_URL`, `NEXTAUTH_SECRET`, variáveis de Telegram, email e Ollama conforme o ambiente.

## Banco de dados

O schema Prisma atual mantém apenas os dados operacionais da frota:

- empresas
- usuários e membros legados
- veículos
- motoristas
- uso de veículos
- manutenções
- Telegram
- auditoria
- solicitações LGPD

Para popular dados de exemplo:

```bash
npm run seed
```

## Funcionalidades removidas

- páginas de cobrança
- checkout e portal de pagamento
- webhooks Stripe e AbacatePay
- histórico de pagamentos
- criação de conta pública
- recuperação/verificação de senha por email
