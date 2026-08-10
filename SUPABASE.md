# Supabase

O projeto usa Prisma com PostgreSQL, entao o Supabase entra como banco gerenciado sem trocar a camada de dados.

Banco/projeto: `manutecao-rodar`

## Variaveis de ambiente

Use duas conexoes:

```env
DATABASE_URL="postgresql://...pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[SENHA]@db.[PROJECT_REF].supabase.co:5432/postgres"
```

- `DATABASE_URL`: conexao pooled/transaction pooler para a aplicacao em runtime.
- `DIRECT_URL`: conexao direta para migrations do Prisma.

## Aplicar schema no Supabase

Depois de configurar as credenciais:

```bash
npx prisma generate
npx prisma migrate deploy
npm run seed
```

## Validar

Com o app rodando:

```bash
curl http://localhost:3000/api/health
```

O retorno esperado inclui:

```json
{
  "ok": true,
  "database": "ok"
}
```
