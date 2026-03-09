# 📥 Como Baixar e Usar o Almoxarifado Pro na Sua Máquina

## 🎯 Resumo Rápido

Este é um **sistema full-stack profissional de gestão de almoxarifado** com:
- ✅ Frontend React moderno com tema escuro
- ✅ Backend Node.js/Express com tRPC
- ✅ Banco de dados Supabase (PostgreSQL)
- ✅ Sincronização automática com localStorage
- ✅ Pronto para produção

## 📥 Passo 1: Baixar o Código

### Opção A: Clone do Git (Recomendado)

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/almoxarifado-pro.git
cd almoxarifado-pro

# Instale as dependências
pnpm install
```

### Opção B: Download como ZIP

1. Clique em **Code** → **Download ZIP**
2. Extraia em uma pasta
3. Abra o terminal nessa pasta
4. Execute: `pnpm install`

## ⚙️ Passo 2: Configurar Supabase

### 2.1 Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "Start your project"
3. Faça login com GitHub ou email
4. Clique em "New Project"
5. Preencha:
   - **Name**: `almoxarifado-pro`
   - **Password**: Guarde bem!
   - **Region**: Escolha a mais próxima
6. Clique em "Create new project"
7. Aguarde ~2 minutos

### 2.2 Obter as Credenciais

Após criar o projeto:

1. Vá em **Settings** → **API**
2. Copie:
   - **Project URL** (ex: `https://dhjypwlvtfzxpzslvlyk.supabase.co`)
   - **anon public key** (começa com `sb_publishable_`)
   - **service_role secret** (começa com `sb_secret_`)

### 2.3 Criar o Arquivo `.env.local`

Na raiz do projeto (mesma pasta que `package.json`), crie um arquivo chamado `.env.local`:

```bash
# Copie e preencha com seus dados:

SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sb_publishable_sua_chave_publica
SUPABASE_SERVICE_ROLE_KEY=sb_secret_sua_chave_secreta

DATABASE_URL=postgresql://postgres:sua_senha@seu-projeto.supabase.co:5432/postgres

JWT_SECRET=gere_uma_chave_aleatoria_aqui_32_caracteres_minimo

VITE_APP_ID=local
OAUTH_SERVER_URL=http://localhost:3000
VITE_OAUTH_PORTAL_URL=http://localhost:3000
OWNER_OPEN_ID=local-user
OWNER_NAME=Local User
```

⚠️ **IMPORTANTE**: Esse arquivo `.env.local` já está no `.gitignore`, então não será commitado no git. Perfeito para manter suas credenciais seguras!

## 🗄️ Passo 3: Criar as Tabelas

### 3.1 No Supabase SQL Editor

1. No Supabase, vá em **SQL Editor** (no menu esquerdo)
2. Clique em **New Query**
3. Abra o arquivo `supabase_setup.sql` do projeto
4. Copie **TODO** o conteúdo
5. Cole no editor do Supabase
6. Clique em **Run**

Pronto! As tabelas estão criadas.

### 3.2 Verificar as Tabelas

Vá em **Database** → **Tables** e confirme que existem:
- `produtos`
- `movimentacoes`
- `lista_compras`
- `categorias`

## 🚀 Passo 4: Rodar Localmente

```bash
# No terminal, na pasta do projeto:
pnpm dev

# Aguarde aparecer:
# Server running at http://localhost:3000
```

Abra seu navegador em: **http://localhost:3000**

Pronto! O sistema está rodando! 🎉

## 📱 Testando as Funcionalidades

### Dashboard
- Veja os KPIs em tempo real
- Gráficos de movimentações
- Alertas de produtos críticos

### Adicionar um Produto
1. Clique em **Produtos**
2. Clique em **Novo Produto**
3. Preencha:
   - Nome: "Luva de Segurança"
   - Categoria: "EPIs"
   - Estoque Mínimo: 50
   - Estoque Máximo: 200
   - Unidade: "unidade"
4. Clique em **Salvar**

### Registrar uma Movimentação
1. Clique em **Movimentações**
2. Clique em **Nova Movimentação**
3. Selecione o produto
4. Tipo: "Entrada"
5. Quantidade: 100
6. Responsável: Seu nome
7. Clique em **Registrar**

### Ver Lista de Compras
1. Clique em **Lista de Compras**
2. Produtos com estoque baixo aparecem automaticamente
3. Mude o status: Pendente → Solicitado → Recebido

## 🔄 Sincronização Automática

O sistema sincroniza automaticamente:
- **Supabase**: Dados persistem na nuvem
- **localStorage**: Fallback para offline
- Quando voltar online, tudo sincroniza

## 📦 Build para Produção

```bash
# Compilar para produção
pnpm build

# Testar localmente
pnpm start
```

## 🌐 Deploy em Produção

### Railway (Recomendado)
```bash
# 1. Crie conta em railway.app
# 2. Conecte seu GitHub
# 3. Importe este repositório
# 4. Configure as variáveis de ambiente
# 5. Deploy automático!
```

### Vercel
```bash
# 1. Crie conta em vercel.com
# 2. Importe este repositório
# 3. Configure as variáveis de ambiente
# 4. Deploy com um clique!
```

## 🐛 Troubleshooting

### "Erro ao conectar ao Supabase"
- Verifique as credenciais no `.env.local`
- Confirme que o projeto Supabase está ativo
- Teste a URL no navegador

### "Tabelas não encontradas"
- Execute novamente o script `supabase_setup.sql`
- Verifique em **Database** → **Tables**

### "Porta 3000 já está em uso"
```bash
PORT=3001 pnpm dev
```

### "Erro ao fazer login"
- Verifique o console (F12) para mensagens de erro
- Confirme que as variáveis de ambiente estão corretas

## 📚 Arquivos Importantes

```
almoxarifado-pro/
├── SETUP_LOCAL.md          ← Guia detalhado de setup
├── supabase_setup.sql      ← Script para criar tabelas
├── .env.example            ← Template de variáveis
├── .env.local              ← Suas credenciais (não commitar!)
├── client/                 ← Frontend React
├── server/                 ← Backend Express
└── package.json            ← Dependências
```

## 🔐 Segurança

**Nunca compartilhe:**
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `.env.local`

**Sempre:**
- Guarde `.env.local` em local seguro
- Use `.gitignore` para não commitar credenciais
- Regenere chaves regularmente em produção

## 📞 Suporte

Se tiver dúvidas:
1. Verifique o console (F12)
2. Veja os logs do servidor
3. Consulte a documentação do Supabase
4. Abra uma issue no GitHub

## 🎓 Estrutura do Projeto

```
Frontend (React 19)
    ↓
tRPC Client
    ↓
Backend (Express + tRPC)
    ↓
Supabase (PostgreSQL)
    ↓
localStorage (offline)
```

## 📝 Próximos Passos

1. ✅ Baixe o código
2. ✅ Configure Supabase
3. ✅ Rode localmente
4. ✅ Customize as categorias
5. ✅ Adicione seus produtos
6. ✅ Registre movimentações
7. ✅ Deploy em produção

---

**Desenvolvido com ❤️ para gerenciamento de almoxarifado**

Versão: 1.0.0 | Full-Stack | Supabase + React + Express
