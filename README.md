# Plataforma de Gestão para Grupos de Networking

Uma aplicação web full-stack para gerenciar membros de grupos de networking, indicações de negócios e acompanhamento de performance.

## Visão Geral

Esta plataforma foi desenvolvida como resposta a um teste técnico de desenvolvedor full-stack. Ela implementa um fluxo completo de admissão de membros e um sistema de indicações de negócios.

## Arquitetura

A aplicação segue uma arquitetura moderna full-stack:

- **Frontend:** React 19 + Next.js com Tailwind CSS 4
- **Backend:** Node.js + Express com tRPC para comunicação type-safe
- **Banco de Dados:** MySQL com Drizzle ORM
- **Autenticação:** Manus OAuth integrado

Para mais detalhes, consulte o arquivo `ARQUITETURA.md`.

## Funcionalidades Implementadas

### Fluxo Obrigatório: Admissão de Membros

1. **Página de Intenção Pública** (`/intencao`)
   - Formulário para manifestar interesse em participar do grupo
   - Campos: Nome, Email, Empresa, Intenção de participação
   - Submissão pública sem autenticação

2. **Área do Administrador** (`/admin`)
   - Visualização de todas as intenções de adesão
   - Funcionalidade para aprovar ou rejeitar intenções
   - Geração automática de convites com token único
   - Simulação de envio de e-mail (console.log)

3. **Página de Cadastro Completo** (`/cadastro/:token`)
   - Acesso via link único enviado por e-mail
   - Validação de token (expiração, utilização)
   - Formulário simplificado para completar cadastro
   - Criação de novo membro na plataforma

### Módulo Opcional: Sistema de Indicações

1. **Criar Indicação** (`POST /api/trpc/indicacoes.criar`)
   - Membro logado pode indicar oportunidades para outros membros
   - Campos: Membro Indicado, Empresa, Contato, Descrição da Oportunidade

2. **Listar Minhas Indicações** (`GET /api/trpc/indicacoes.minhas`)
   - Visualizar todas as indicações feitas pelo membro
   - Status: Nova, Em Contato, Fechada, Recusada

3. **Atualizar Status** (`PATCH /api/trpc/indicacoes.atualizarStatus`)
   - Atualizar o status de uma indicação
   - Rastreamento do progresso das oportunidades

## Instalação e Execução

### Pré-requisitos

- Node.js 22.13.0 ou superior
- pnpm (gerenciador de pacotes)
- MySQL ou banco de dados compatível

### Passos para Instalação

1. **Clone o repositório**
   ```bash
   git clone <seu-repositorio>
   cd networking_platform
   ```

2. **Instale as dependências**
   ```bash
   pnpm install
   ```

3. **Configure as variáveis de ambiente**
   
   Crie um arquivo `.env.local` na raiz do projeto com as seguintes variáveis:
   ```
   DATABASE_URL=mysql://usuario:senha@localhost:3306/networking_platform
   JWT_SECRET=sua_chave_secreta_aqui
   VITE_APP_ID=seu_app_id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://portal.manus.im
   ```

4. **Execute as migrações do banco de dados**
   ```bash
   pnpm db:push
   ```

5. **Inicie o servidor de desenvolvimento**
   ```bash
   pnpm dev
   ```

   A aplicação estará disponível em `http://localhost:5173`

## Estrutura do Projeto

```
networking_platform/
├── client/                      # Frontend (React + Next.js)
│   ├── src/
│   │   ├── pages/              # Páginas da aplicação
│   │   │   ├── Home.tsx        # Página inicial
│   │   │   ├── Intencao.tsx    # Formulário de intenção
│   │   │   ├── Admin.tsx       # Área do administrador
│   │   │   ├── Cadastro.tsx    # Cadastro completo
│   │   │   └── Indicacoes.tsx  # Sistema de indicações
│   │   ├── components/         # Componentes reutilizáveis
│   │   ├── lib/trpc.ts         # Cliente tRPC
│   │   └── App.tsx             # Componente raiz
│   └── index.html
├── server/                      # Backend (Node.js + Express)
│   ├── routers.ts              # Procedures tRPC
│   ├── db.ts                   # Query helpers
│   └── _core/                  # Núcleo da aplicação
├── drizzle/                    # Schema e migrações do banco
│   └── schema.ts               # Definição das tabelas
├── ARQUITETURA.md              # Documentação de arquitetura
└── README.md                   # Este arquivo
```

## API Endpoints (tRPC)

### Admissão de Membros

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `admissao.submitIntencao` | POST | Submeter intenção de adesão |
| `admissao.listIntencoes` | GET | Listar intenções (admin) |
| `admissao.aprovarIntencao` | POST | Aprovar intenção (admin) |
| `admissao.rejeitarIntencao` | POST | Rejeitar intenção (admin) |
| `admissao.completarCadastro` | POST | Completar cadastro com token |
| `admissao.validarToken` | GET | Validar token de convite |

### Indicações

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `indicacoes.criar` | POST | Criar nova indicação |
| `indicacoes.minhas` | GET | Listar minhas indicações |
| `indicacoes.atualizarStatus` | PATCH | Atualizar status de indicação |

### Dashboard

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `dashboard.metricas` | GET | Obter métricas do dashboard (admin) |

## Fluxo de Uso

### Para Novos Membros

1. Acesse `/intencao`
2. Preencha o formulário com suas informações
3. Aguarde a análise do administrador
4. Receba um e-mail com um link de cadastro
5. Clique no link e complete seu cadastro
6. Acesse a plataforma e comece a fazer networking

### Para Membros Existentes

1. Faça login na plataforma
2. Acesse `/indicacoes`
3. Crie uma nova indicação preenchendo os dados
4. Acompanhe o status das suas indicações
5. Atualize o status conforme o progresso

### Para Administradores

1. Faça login como administrador
2. Acesse `/admin`
3. Visualize todas as intenções de adesão pendentes
4. Aprove ou rejeite cada intenção
5. Acompanhe as métricas do grupo

## Testes

Para executar os testes:

```bash
pnpm test
```

Os testes cobrem:
- Validação de formulários
- Fluxo de autenticação
- Operações CRUD de indicações
- Validação de tokens

## Boas Práticas Implementadas

1. **Componentização:** Componentes React reutilizáveis e bem definidos
2. **Type Safety:** TypeScript em todo o projeto com tRPC para type-safe APIs
3. **Validação:** Validação de dados com Zod em todas as procedures
4. **Segurança:** Autenticação OAuth, proteção de rotas admin, validação de tokens
5. **Performance:** Queries otimizadas, lazy loading de componentes
6. **Escalabilidade:** Arquitetura modular e fácil de estender

## Variáveis de Ambiente

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | String de conexão do banco de dados |
| `JWT_SECRET` | Chave secreta para assinatura de tokens |
| `VITE_APP_ID` | ID da aplicação no OAuth |
| `OAUTH_SERVER_URL` | URL do servidor OAuth |
| `VITE_OAUTH_PORTAL_URL` | URL do portal OAuth |
| `VITE_FRONTEND_URL` | URL do frontend (para links de e-mail) |

## Troubleshooting

### Erro: "Database not available"
- Verifique se a variável `DATABASE_URL` está corretamente configurada
- Certifique-se de que o banco de dados está rodando
- Execute `pnpm db:push` para criar as tabelas

### Erro: "Token inválido ou expirado"
- Verifique se o token não expirou (válido por 7 dias)
- Solicite um novo convite ao administrador

### E-mails não estão sendo enviados
- Atualmente, os e-mails são simulados no console
- Para integração real, configure um serviço de e-mail (SendGrid, AWS SES, etc.)

## Próximos Passos

Melhorias futuras podem incluir:

1. Integração real de envio de e-mails
2. Dashboard de performance com gráficos
3. Relatórios por período (semanal, mensal, acumulado)
4. Sistema de mensagens entre membros
5. Controle de mensalidades
6. Exportação de dados em PDF/Excel
7. Notificações em tempo real
8. Mobile app

## Contribuindo

Para contribuir com o projeto:

1. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
2. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
3. Push para a branch (`git push origin feature/AmazingFeature`)
4. Abra um Pull Request

## Licença

Este projeto está sob a licença MIT.

## Contato

Para dúvidas ou sugestões, entre em contato através do repositório.

---

**Desenvolvido como teste técnico para desenvolvedor full-stack**
