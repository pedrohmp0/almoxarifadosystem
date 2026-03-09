# Almoxarifado Pro - Guia de Setup Local

Esse guia vai te ajudar a rodar o sistema na sua máquina com Supabase como banco de dados.

## 📋 Pré-requisitos

- Node.js 18+ instalado ([download](https://nodejs.org))
- pnpm instalado (`npm install -g pnpm`)
- Conta no Supabase ([criar aqui](https://supabase.com))
- Git instalado

## 🚀 Passo 1: Clonar o Projeto

```bash
# Clone o repositório
git clone <seu-repositorio-aqui>
cd almoxarifado-pro

# Instale as dependências
pnpm install
```

## 🔑 Passo 2: Configurar Supabase

### 2.1 Criar um Novo Projeto no Supabase

1. Acesse [app.supabase.com](https://app.supabase.com)
2. Clique em "New Project"
3. Escolha uma organização
4. Nome do projeto: `almoxarifado-pro`
5. Defina uma senha (guarde bem!)
6. Selecione a região mais próxima
7. Clique em "Create new project" e aguarde

### 2.2 Obter as Credenciais

1. Vá em **Settings** → **API**
2. Copie:
   - **Project URL** (ex: `https://dhjypwlvtfzxpzslvlyk.supabase.co`)
   - **anon public key** (começa com `sb_publishable_`)
   - **service_role secret** (começa com `sb_secret_`)

### 2.3 Criar o Arquivo `.env.local`

Na raiz do projeto, crie um arquivo `.env.local`:

```bash
# Supabase
SUPABASE_URL=https://seu-url-aqui.supabase.co
SUPABASE_ANON_KEY=sb_publishable_sua_chave_publica
SUPABASE_SERVICE_ROLE_KEY=sb_secret_sua_chave_secreta

# Database (MySQL - deixe como está se usar Supabase PostgreSQL)
DATABASE_URL=postgresql://postgres:sua_senha@seu-url.supabase.co:5432/postgres

# JWT Secret (gere uma chave aleatória)
JWT_SECRET=sua_chave_secreta_aleatoria_aqui_32_caracteres_minimo

# Outras variáveis (deixe como está)
VITE_APP_ID=local
OAUTH_SERVER_URL=http://localhost:3000
VITE_OAUTH_PORTAL_URL=http://localhost:3000
OWNER_OPEN_ID=local-user
OWNER_NAME=Local User
```

⚠️ **IMPORTANTE:** Nunca commite o arquivo `.env.local` no git! Ele já está no `.gitignore`.

## 🗄️ Passo 3: Criar as Tabelas no Supabase

### 3.1 Executar o Script SQL

1. No Supabase, vá em **SQL Editor**
2. Clique em "New Query"
3. Copie todo o conteúdo do arquivo `supabase_setup.sql`
4. Cole no editor
5. Clique em "Run"

Aguarde a execução. Se tudo correr bem, você verá as tabelas criadas em **Database** → **Tables**.

### 3.2 Verificar as Tabelas

Você deve ver:
- `produtos`
- `movimentacoes`
- `lista_compras`
- `categorias`

## 💻 Passo 4: Rodar Localmente

### 4.1 Iniciar o Servidor de Desenvolvimento

```bash
# Terminal 1 - Backend
pnpm dev

# Aguarde até ver: "Server running at http://localhost:3000"
```

### 4.2 Acessar a Aplicação

Abra seu navegador e vá para:
```
http://localhost:3000
```

Você deve ver o dashboard do Almoxarifado Pro!

## 🧪 Passo 5: Testar a Conexão com Supabase

```bash
# Rode os testes
pnpm test

# Você deve ver algo como:
# ✓ Supabase Connection (123ms)
```

Se falhar, verifique:
- As credenciais no `.env.local`
- Se as tabelas foram criadas no Supabase
- Se o projeto Supabase está ativo

## 📱 Funcionalidades Implementadas

### ✅ Dashboard
- KPIs em tempo real
- Gráficos de tendência
- Alertas de produtos críticos

### ✅ Produtos
- CRUD completo (Create, Read, Update, Delete)
- Filtros por categoria
- Status automático (OK, Baixo, Crítico)
- Sincronização com Supabase

### ✅ Movimentações
- Registro de entradas, saídas e ajustes
- Histórico completo
- Filtros por tipo
- Responsável e motivo

### ✅ Lista de Compras
- Geração automática baseada em estoque mínimo
- Status: Pendente → Solicitado → Recebido
- KPIs de acompanhamento

### ✅ Configurações
- Gerenciamento de categorias
- Exportação de dados
- Informações do sistema

### ✅ Sincronização
- **Supabase**: Dados persistidos na nuvem
- **localStorage**: Fallback para offline
- Sincronização automática quando online

## 🔄 Fluxo de Dados

```
Frontend (React)
    ↓
tRPC Client
    ↓
Backend (Express + tRPC)
    ↓
Supabase (PostgreSQL)
    ↓
localStorage (fallback offline)
```

## 📦 Build para Produção

```bash
# Compilar
pnpm build

# Testar build localmente
pnpm start

# Fazer deploy (veja a seção de Deploy abaixo)
```

## 🌐 Deploy (Opcional)

### Opção 1: Railway
```bash
# 1. Crie conta em railway.app
# 2. Conecte seu GitHub
# 3. Crie novo projeto
# 4. Selecione este repositório
# 5. Configure as variáveis de ambiente (.env)
# 6. Deploy automático!
```

### Opção 2: Vercel
```bash
# 1. Crie conta em vercel.com
# 2. Importe este repositório
# 3. Configure as variáveis de ambiente
# 4. Deploy com um clique!
```

### Opção 3: Seu Servidor
```bash
# 1. SSH no seu servidor
# 2. Clone o repositório
# 3. Configure .env.local
# 4. Rode: pnpm build && pnpm start
# 5. Use PM2 ou similar para manter rodando
```

## 🐛 Troubleshooting

### "Erro de conexão com Supabase"
- Verifique as credenciais no `.env.local`
- Confirme que o projeto Supabase está ativo
- Teste a URL diretamente no navegador

### "Tabelas não encontradas"
- Execute novamente o script `supabase_setup.sql`
- Verifique em **Database** → **Tables** se estão criadas

### "Porta 3000 já está em uso"
```bash
# Use outra porta
PORT=3001 pnpm dev
```

### "localStorage não sincroniza com Supabase"
- Verifique a conexão de internet
- Abra o DevTools (F12) → Console para ver erros
- Verifique as políticas RLS no Supabase

## 📚 Estrutura do Projeto

```
almoxarifado-pro/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── pages/         # Páginas (Dashboard, Produtos, etc)
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── lib/           # Utilitários (tRPC client)
│   │   └── App.tsx        # Roteamento
│   └── index.html         # HTML principal
├── server/                # Backend Express + tRPC
│   ├── routers.ts         # Endpoints da API
│   ├── db.ts              # Queries do banco
│   └── _core/             # Configuração interna
├── drizzle/               # Schema do banco (migrations)
├── supabase_setup.sql     # Script para criar tabelas
├── .env.local             # Variáveis de ambiente (não commitar!)
└── package.json           # Dependências
```

## 🔐 Segurança

### Boas Práticas
1. **Nunca commite `.env.local`** - Já está no `.gitignore`
2. **Regenere a JWT_SECRET** - Use uma chave aleatória forte
3. **Use HTTPS em produção** - Supabase já fornece
4. **Ative RLS no Supabase** - Já está configurado no script
5. **Rotacione as chaves regularmente** - Vá em Settings → API

### Variáveis de Ambiente
- `SUPABASE_ANON_KEY`: Segura para usar no frontend
- `SUPABASE_SERVICE_ROLE_KEY`: ⚠️ Secreta! Apenas no backend
- `JWT_SECRET`: ⚠️ Secreta! Nunca compartilhe

## 📞 Suporte

Se encontrar problemas:
1. Verifique o console do navegador (F12)
2. Veja os logs do servidor (`pnpm dev`)
3. Consulte a documentação do Supabase
4. Abra uma issue no GitHub

## 📝 Próximos Passos

1. **Customizar categorias** - Vá em Configurações
2. **Adicionar produtos** - Vá em Produtos → Novo
3. **Registrar movimentações** - Vá em Movimentações
4. **Monitorar estoque** - Veja o Dashboard
5. **Exportar dados** - Vá em Configurações

---

**Desenvolvido com ❤️ para gerenciamento de almoxarifado**

Versão: 1.0.0
Última atualização: 2026-03-04
