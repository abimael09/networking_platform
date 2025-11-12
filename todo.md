# Plataforma de Gestão para Grupos de Networking - TODO

## Tarefa 1: Documento de Arquitetura (40%)
- [x] Diagrama da Arquitetura (Mermaid)
- [x] Modelo de Dados (PostgreSQL/SQLite)
- [x] Estrutura de Componentes (React/Next.js)
- [x] Definição da API (REST)

## Tarefa 2: Implementação Prática (60%)

### Fluxo Obrigatório: Admissão de Membros
- [x] Configurar schema do banco de dados (intencoes_adesao, convites_cadastro, usuarios)
- [x] API: POST /api/intencoes (Submeter intenção)
- [x] API: GET /api/admin/intencoes (Listar intenções - Admin)
- [x] API: POST /api/admin/intencoes/:id/aprovar (Aprovar intenção)
- [x] API: POST /api/admin/intencoes/:id/rejeitar (Rejeitar intenção)
- [x] API: POST /api/cadastro/:token (Cadastro completo)
- [x] Frontend: Página pública de Intenção (formulário)
- [x] Frontend: Área do Admin (lista de intenções, aprovar/rejeitar)
- [x] Frontend: Página de Cadastro Completo (com token)
- [x] Simulação de envio de e-mail (console.log)

### Módulo Opcional: Sistema de Indicações
- [x] Schema: Tabela indicacoes_negocio
- [x] API: POST /api/indicacoes (Registrar indicação)
- [x] API: GET /api/indicacoes (Listar minhas indicações)
- [x] API: PATCH /api/indicacoes/:id/status (Atualizar status)
- [x] Frontend: Página de Indicações (criar, listar, atualizar)
- [x] Frontend: Página de Minhas Indicações (membro logado)

### Testes
- [ ] Testes unitários para API (Jest)
- [ ] Testes de integração para fluxo de admissão
- [ ] Testes de componentes React (React Testing Library)

### Documentação
- [x] README.md com instruções de instalação e execução
- [ ] Comentários no código explicando lógica complexa
- [ ] Histórico de commits limpo e descritivo

## Critérios de Avaliação
- [x] Componentização e Qualidade de Código (30%)
- [ ] Testes (30%)
- [ ] Integração Fullstack (25%)
- [ ] Boas Práticas Gerais (15%)


## Bugs Reportados pelo Usuário
- [ ] Página de login não está acessível
- [ ] Página de indicações não está acessível
- [ ] Verificar erros no console do navegador
- [ ] Validar procedures tRPC do backend
