# Guia Completo: Rodando o Projeto no VSCode

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

1. **Node.js** (versão 18 ou superior)
   - Download: https://nodejs.org/
   - Verifique: `node --version`

2. **pnpm** (gerenciador de pacotes)
   ```bash
   npm install -g pnpm
   ```
   - Verifique: `pnpm --version`

3. **Git** (para clonar o repositório)
   - Download: https://git-scm.com/

4. **VSCode** (editor de código)
   - Download: https://code.visualstudio.com/

## Passo 1: Clonar o Repositório

Abra o terminal e execute:

```bash
git clone <URL-DO-REPOSITORIO>
cd networking_platform
```

Ou, se você já tem o projeto em uma pasta:

```bash
cd /caminho/para/networking_platform
```

## Passo 2: Abrir no VSCode

```bash
code .
```

Isso abrirá o projeto no VSCode.

## Passo 3: Instalar Dependências

No terminal integrado do VSCode (Ctrl + `), execute:

```bash
pnpm install
```

Isso pode levar alguns minutos. Aguarde até que todas as dependências sejam instaladas.

## Passo 4: Configurar Variáveis de Ambiente

1. Na raiz do projeto, crie um arquivo chamado `.env`
2. Adicione as seguintes variáveis:

```env
# Banco de Dados
DATABASE_URL=mysql://root:password@localhost:3306/networking_platform

# Autenticação
JWT_SECRET=sua_chave_secreta_super_segura_aqui

# OAuth (Manus)
VITE_APP_ID=seu_app_id_aqui
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# Frontend
VITE_FRONTEND_URL=http://localhost:5173
```

**Nota:** Se você não tiver um banco MySQL configurado, veja a seção "Configurar Banco de Dados" abaixo.

## Passo 5: Configurar Banco de Dados (MySQL)

### Opção A: Usando Docker (Recomendado)

Se você tiver Docker instalado, execute:

```bash
docker run --name networking-mysql -e MYSQL_ROOT_PASSWORD=password -e MYSQL_DATABASE=networking_platform -p 3306:3306 -d mysql:8.0
```

Isso criará um container MySQL com:
- Usuário: `root`
- Senha: `password`
- Banco: `networking_platform`
- Porta: `3306`

### Opção B: Instalar MySQL Localmente

1. Download: https://dev.mysql.com/downloads/mysql/
2. Instale seguindo o assistente
3. Crie um banco de dados:

```bash
mysql -u root -p
# Digite sua senha

CREATE DATABASE networking_platform;
EXIT;
```

### Opção C: Usar SQLite (Mais Simples)

Se preferir não usar MySQL, modifique o `.env.local`:

```env
DATABASE_URL=file:./dev.db
```

## Passo 6: Aplicar Migrações do Banco de Dados

No terminal do VSCode, execute:

```bash
pnpm db:push
```

Isso criará todas as tabelas necessárias no banco de dados.

## Passo 7: Iniciar o Servidor de Desenvolvimento

Execute:

```bash
pnpm dev
```

Você verá uma saída similar a:

```
VITE v5.0.0  ready in 123 ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

## Passo 8: Acessar a Aplicação

Abra seu navegador e acesse:

```
http://localhost:5173
```

Você verá a página inicial da Plataforma de Networking!

## Estrutura de Pastas no VSCode

```
networking_platform/
├── client/                 # Frontend (React)
│   └── src/
│       ├── pages/         # Páginas da aplicação
│       ├── components/    # Componentes reutilizáveis
│       └── App.tsx        # Componente raiz
├── server/                # Backend (Node.js + Express)
│   ├── routers.ts         # Procedures tRPC
│   └── db.ts              # Funções de banco de dados
├── drizzle/               # Schema do banco de dados
│   └── schema.ts          # Definição das tabelas
├── .env.local             # Variáveis de ambiente
└── README.md              # Documentação
```

## Testando as Funcionalidades

### 1. Submeter Intenção (Página Pública)

1. Acesse: `http://localhost:5173/intencao`
2. Preencha o formulário com seus dados
3. Clique em "Enviar"

### 2. Área do Administrador

1. Faça login (clique em "Login" no canto superior direito)
2. Acesse: `http://localhost:5173/admin`
3. Você verá as intenções submetidas
4. Clique em "Aprovar" para gerar um convite

### 3. Completar Cadastro

1. Após aprovar uma intenção, um token será gerado
2. Acesse: `http://localhost:5173/cadastro/TOKEN_AQUI`
3. Complete o formulário de cadastro

### 4. Sistema de Indicações

1. Faça login como membro
2. Acesse: `http://localhost:5173/indicacoes`
3. Clique em "Nova Indicação"
4. Preencha os dados da oportunidade

## Atalhos Úteis no VSCode

| Atalho | Função |
|--------|--------|
| `Ctrl + ~` | Abrir/fechar terminal integrado |
| `Ctrl + Shift + P` | Abrir paleta de comandos |
| `Ctrl + F` | Buscar no arquivo |
| `Ctrl + H` | Buscar e substituir |
| `Alt + Up/Down` | Mover linha para cima/baixo |
| `Ctrl + /` | Comentar/descomentar linha |

## Troubleshooting

### Erro: "Cannot find module 'pnpm'"

**Solução:**
```bash
npm install -g pnpm
```

### Erro: "ECONNREFUSED" ao conectar ao banco de dados

**Solução:**
- Verifique se o MySQL está rodando
- Se usar Docker: `docker ps` para verificar se o container está ativo
- Confirme a `DATABASE_URL` no `.env.local`

### Erro: "Port 5173 already in use"

**Solução:**
```bash
# Matar o processo na porta 5173
# No Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# No Mac/Linux:
lsof -i :5173
kill -9 <PID>
```

### Erro: "TypeScript errors"

**Solução:**
```bash
# Limpar cache e reinstalar
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Página em branco ao acessar

**Solução:**
1. Abra o DevTools (F12)
2. Verifique a aba "Console" para erros
3. Verifique se o servidor está rodando: `pnpm dev`

## Extensões Recomendadas para VSCode

Para melhor experiência de desenvolvimento, instale estas extensões:

1. **ES7+ React/Redux/React-Native snippets**
   - ID: `dsznajder.es7-react-js-snippets`

2. **Prettier - Code formatter**
   - ID: `esbenp.prettier-vscode`

3. **ESLint**
   - ID: `dbaeumer.vscode-eslint`

4. **TypeScript Vue Plugin**
   - ID: `Vue.volar`

5. **Tailwind CSS IntelliSense**
   - ID: `bradlc.vscode-tailwindcss`

6. **Thunder Client** (para testar APIs)
   - ID: `rangav.vscode-thunder-client`

## Desenvolvendo no VSCode

### Estrutura de Desenvolvimento

1. **Terminal 1:** Servidor de desenvolvimento
   ```bash
   pnpm dev
   ```

2. **Terminal 2:** Monitorar mudanças (opcional)
   ```bash
   pnpm build:watch
   ```

### Hot Reload

O projeto está configurado com **Hot Module Replacement (HMR)**. Isso significa que:
- Mudanças no código frontend são refletidas automaticamente
- Não é necessário recarregar a página manualmente
- Basta salvar o arquivo (Ctrl + S)

### Debugging

Para debugar o código:

1. Abra o DevTools do navegador (F12)
2. Vá para a aba "Sources"
3. Coloque breakpoints clicando nos números das linhas
4. Recarregue a página (F5)
5. O código parará nos breakpoints

## Próximas Etapas

Após rodar o projeto com sucesso:

1. **Explore o código:** Abra os arquivos em `client/src/pages/` para entender a estrutura
2. **Modifique componentes:** Tente alterar cores, textos ou layouts
3. **Adicione novas páginas:** Crie novos arquivos em `client/src/pages/`
4. **Estude a API:** Veja os procedures em `server/routers.ts`

## Suporte

Se encontrar problemas:

1. Verifique este guia novamente
2. Consulte o `README.md` do projeto
3. Verifique o arquivo `ARQUITETURA.md` para entender a estrutura

Bom desenvolvimento! 🚀
