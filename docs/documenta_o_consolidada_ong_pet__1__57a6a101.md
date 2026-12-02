# ONG PET (Sistema de Gestão para ONGs de Proteção Animal)

**Versão do documento:** 1.1 (Consolidado) | **Data:** 25/11/2026  
**Documento:** Especificação Consolidada (Requisitos, Estórias, Infra, Dados, API e UX)  
*Documento mestre que unifica Análise de Requisitos (03), Estórias e Backlog (04), Planejamento de Infraestrutura (05), Modelagem de Dados (06), Design de API (07) e Especificação de UX (08_1).*

---

## Equipe de desenvolvimento
* **Product Owner:** Valdir
* **Desenvolvedora:** Emanuelle
* **Desenvolvedor:** Davi
* **Desenvolvedor:** Alan
* **Desenvolvedor:** José Carlos

---

## Stack utilizada
Fonte única de tecnologias do projeto (aplicação + infraestrutura):

* **Linguagem e framework (back-end):** Java 21 + Spring Boot 3+ (Spring Security, JWT, Bean Validation, MapStruct)
* **Front-end:** React + Next.js (SSR / saída `standalone`, Mobile-First)
* **Banco de dados e migrações:** PostgreSQL 16 (Amazon RDS) + Flyway
* **Documentação interativa:** Swagger / OpenAPI 3 (`springdoc-openapi` em `/swagger-ui/index.html`)
* **Provedor de nuvem e hospedagem:** AWS (região `us-east-1`), Docker + Amazon ECS Fargate (`api` e `web` atrás do mesmo ALB)
* **IaC, CI/CD e qualidade:** Terraform, Git + GitHub Actions, SonarCloud, JaCoCo, Trivy, Gitleaks, Dependabot

> **Nota de consolidação:** Este documento reúne todas as decisões técnicas, funcionais e de interface dos documentos `03` a `08_1`, eliminando redundâncias e mantendo a rastreabilidade ponta a ponta.

---

## 1. Visão Geral, Público-Alvo e Requisitos

### 1.1 Descrição e objetivo
O **ONG PET** é uma plataforma centralizada (API REST + aplicação web) projetada para substituir controles manuais em planilhas na gestão operacional de ONGs de proteção animal. O sistema padroniza o ciclo de adoção (da ficha médica à avaliação do pedido) e o ciclo de doação de insumos (vitrine de necessidades, registro e rastreamento logístico), reduzindo o tempo de resposta e dando transparência a quem adota e a quem doa (perfil único de Apoiador).

### 1.2 Público-alvo (Personas)
Perfis derivados de `02_personas_jornadas.md`:

* **P-01 — Gestor da ONG:** Administra o abrigo, cadastra necessidades e fichas médicas de animais, avalia solicitações de adoção, avança o status das doações e consulta o histórico operacional.
* **P-02 — Apoiador (Doador e Adotante):** Perfil único, com uma só conta. Consulta os itens necessários na vitrine pública, registra doações e acompanha as etapas de triagem e distribuição; também filtra animais disponíveis (porte, espécie, raça, idade), analisa o histórico médico e submete solicitações de adoção.

### 1.3 Requisitos Funcionais (RF)

| ID | Nome | Descrição | Entradas / Pré-condições | Saídas / Pós-condições | Prioridade |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RF-001** | Autenticação e Controle de Acesso | Registro e login via JWT (*Access Token*: 30 min; *Refresh Token*: 7 dias) com controle por roles (`GESTOR_ONG`, `APOIADOR`). | E-mail e senha válidos. | Tokens JWT e dados básicos (`200`), ou `401` / `403`. | Obrigatório |
| **RF-002** | Cadastro de ONGs e Usuários | Criação de contas para Gestores (com código de convite) e Apoiadores. | Nome, e-mail único, senha (mín. 8 caracteres) e perfil. | Usuário persistido (`201 Created`) ou `409 Conflict` se e-mail duplicado. | Obrigatório |
| **RF-003** | Gestão de Itens Necessários | CRUD e inativação lógica (`ativo = false`) do catálogo de insumos da ONG. | Autenticação `GESTOR_ONG`, nome, categoria, quantidade e unidade (`KG`, `L`, `UN`). | Item exibido na vitrine pública de necessidades. | Obrigatório |
| **RF-004** | Registro e Rastreamento de Doações | Apoiadores registram doações; Gestores atualizam status (`RECEBIDA` → `EM_TRIAGEM` → `DISTRIBUIDA`). | Apoiador envia itens/quantidades; Gestor envia transição sequencial. | Doação salva como `RECEBIDA` e histórico de status auditado. | Obrigatório |
| **RF-005** | Ficha Médica e Vitrine de Animais | Cadastro de pets com até 5 URLs de fotos e endpoint público paginado/filtrável. | `GESTOR_ONG` para criar/editar; parâmetros de query para busca pública. | Animal salvo como `DISPONIVEL`; vitrine retorna lista paginada. | Obrigatório |
| **RF-006** | Fluxo de Solicitação de Adoção | Apoiador solicita pet `DISPONIVEL` (`EM_PROCESSO`); Gestor aprova (`ADOTADO`) ou reprova (`DISPONIVEL`). | Apoiador envia `animalId`; Gestor envia decisão. | Solicitação criada e status do animal atualizado transacionalmente. | Obrigatório |
| **RF-007** | Histórico de Doações e Adoções | Consulta paginada e filtrável por período e status para controle do Gestor. | Autenticação `GESTOR_ONG` e filtros (`dataInicio`, `dataFim`, `status`). | Listagem paginada dos registros históricos. | Necessário |

### 1.4 Requisitos Não Funcionais (RNF) e Impacto Técnico

| ID | Requisito | Meta Mensurável | Impacto na Arquitetura e Infraestrutura |
| :--- | :--- | :--- | :--- |
| **RNF-001** | Arquitetura de software | Monolito modular em camadas (Controller, Service, Repository, DTOs) | Separação clara de responsabilidades; infraestrutura declarada em módulos Terraform reutilizáveis. |
| **RNF-002** | Tecnologia utilizada | Java 21, Spring Boot 3+, PostgreSQL 16, React + Next.js | Execução em containers ECS Fargate conectados ao Amazon RDS PostgreSQL 16 com Flyway. |
| **RNF-003** | Documentação | 100% das rotas ativas mapeadas no Swagger/OpenAPI | `springdoc-openapi` exposto em `/swagger-ui/index.html` e `/v3/api-docs`. |
| **RNF-004** | Segurança e controle de acesso | Senhas com BCrypt; `@PreAuthorize` em 100% das rotas sensíveis | HTTPS obrigatório (ACM TLS 1.2+), Secrets Manager, Security Groups encadeados, UUIDs (mitigação de IDOR). |
| **RNF-005** | Desempenho | Tempo de resposta `p95 < 300 ms` nas listagens públicas | API com 0,5 vCPU / 1 GB (prod), pool HikariCP (10 conexões/task), compressão gzip, índices em FKs e alarme no ALB. |
| **RNF-006** | Disponibilidade | 99,0% de uptime mensal em produção | Mínimo 2 tasks por serviço em 2 AZs, health checks (`/health` e `/healthz`), deploy *rolling* com *circuit breaker*, RDS PITR (`RPO ≤ 5 min`, `RTO ≤ 60 min`). |
| **RNF-007** | Escalabilidade | Suportar pelo menos 200 requisições simultâneas | API *stateless*, Auto Scaling por CPU (alvo 60%: API 2–4 tasks, Web 2–3 tasks), 200 threads por task e storage RDS expansível. |
| **RNF-008** | Orçamento | Teto revisado de **R$ 1.000/mês** (US$ 180) para nuvem | Dispensa de NAT Gateway (tasks em sub-rede pública restrita ao ALB), Fargate Spot em `staging` e alertas no AWS Budgets. |
| **RNF-009** | Privacidade e LGPD | Dados pessoais fora de endpoints públicos | DTOs anonimizados; e-mail mascarado em logs; ambiente `staging` populado com dados anonimizados. |
| **RNF-010** | Usabilidade e acessibilidade | Mobile-first e nível AA do WCAG 2.1 nas telas principais | Layout responsivo sem rolagem horizontal; contraste mínimo 4,5:1; foco visível, navegação por teclado e textos alternativos. |
| **RNF-011** | Qualidade e testabilidade | Cobertura mínima de **80%** na camada Service | Verificação automatizada via JaCoCo e quality gate no SonarCloud. |
| **RNF-012** | Observabilidade | 100% das exceções e regras violadas em logs estruturados | Logs JSON no CloudWatch Logs (30d prod / 14d staging) e CloudWatch Alarms notificando via SNS. |

---

## 2. Estórias de Usuário e Backlog Priorizado

Critério de priorização **MoSCoW** alinhado aos requisitos: **Must have** (Obrigatório), **Should have** (Necessário), **Could have** (Opcional) e **Won't have** (Fora do escopo do MVP).

| ID | Épico / Estória de Usuário | Persona | Origem | Prioridade | Critérios de Aceite (Resumo Dado / Quando / Então) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **US-001** | Cadastro de contas no sistema | Todos | RF-002 | Must have | Dados válidos e e-mail inédito criam conta com role correta (`201`); e-mail existente retorna `409`. |
| **US-002** | Autenticação com e-mail e senha | Todos | RF-001 | Must have | Credenciais válidas retornam Access Token (30m) e Refresh Token (7d); rota protegida sem token retorna `401`. |
| **US-003** | Cadastro de ficha médica do animal | P-01 | RF-005 | Must have | Salva pet com até 5 URLs de fotos no status `DISPONIVEL`; enviar >5 URLs retorna `400`. |
| **US-004** | Buscar e filtrar animais na vitrine | P-02 | RF-005 | Must have | Filtros retornam apenas animais `DISPONIVEL` compatíveis; busca sem resultados retorna `200` com lista vazia. |
| **US-005** | Solicitar adoção de animal disponível | P-02 | RF-006 | Must have | Cria solicitação `PENDENTE` e muda animal para `EM_PROCESSO`; animal indisponível retorna `409`. |
| **US-006** | Avaliar solicitação de adoção | P-01 | RF-006 | Must have | Aprovar muda animal para `ADOTADO`; reprovar devolve animal para `DISPONIVEL`. |
| **US-007** | Gerenciar catálogo de itens necessários | P-01 | RF-003 | Must have | Cadastra item ativo na vitrine; ausência de unidade ou quantidade retorna `400`. |
| **US-008** | Registrar doação de itens | P-02 | RF-004 | Must have | Salva doação como `RECEBIDA`; quantidade `≤ 0` retorna `400`. |
| **US-009** | Atualizar status de doação recebida | P-01 | RF-004 | Must have | Avança para `EM_TRIAGEM` / `DISTRIBUIDA`; tentativa de regredir status retorna `409`. |
| **US-010** | Consultar histórico filtrável | P-01 | RF-007 | Should have | Filtra doações e adoções por período e status; intervalo sem registros retorna `200` com lista vazia. |
| **US-014** | Usar sistema com responsividade e acessibilidade | Todos | RNF-010 | Should have | Sem rolagem horizontal em telas móveis; zero violações WCAG 2.1 AA em auditoria axe/Lighthouse. |
| **US-011** | Doação financeira via PIX ou Cartão | P-02 | Brief §4 | Won't have | Fora do escopo atual. |
| **US-012** | Chat em tempo real com o Gestor | P-02 | Brief §4 | Won't have | Fora do escopo atual. |
| **US-013** | Mapa de resgates geolocalizados | Todos | Brief §4 | Won't have | Fora do escopo atual. |

---

## 3. Arquitetura de Implantação, Infraestrutura e Custos (AWS)

### 3.1 Diagrama de implantação

```mermaid
flowchart LR
    U([Usuários]) -->|HTTPS| DNS[Route 53]
    DNS --> ALB
    subgraph VPC["VPC (us-east-1 — 2 zonas de disponibilidade)"]
        subgraph PUB["Sub-redes públicas (AZ-a e AZ-b)"]
            ALB["ALB + certificado ACM (TLS 1.2+)"]
            API["ECS Fargate: api (Spring Boot, 2 a 4 tasks)"]
            WEB["ECS Fargate: web (Next.js, 2 a 3 tasks)"]
        end
        subgraph PRV["Sub-redes privadas"]
            RDS[("RDS PostgreSQL 16")]
        end
    end
    ALB -->|"/api/*, /health, /swagger-ui/*, /v3/api-docs*"| API
    ALB -->|"demais rotas"| WEB
    API -->|"TCP 5432 (SSL)"| RDS
    API --> CW["CloudWatch Logs e Alarmes"]
    WEB --> CW
    SM["Secrets Manager"] -.-> API
    ECR["Amazon ECR"] -.-> API
    ECR -.-> WEB
```

### 3.2 Architecture Decision Records (ADRs)

* **ADR-001 — Nuvem e Hospedagem (AWS + ECS Fargate):** Região `us-east-1` em conta única. Um cluster ECS Fargate por ambiente com dois *services* (`api` e `web`) atrás de um único ALB com roteamento por caminho (eliminando CORS). Tasks ficam em sub-redes públicas com Security Group restrito exclusivamente ao ALB, economizando ~US$ 33/mês/ambiente ao evitar NAT Gateway. `staging` utiliza Fargate Spot; `production` utiliza Fargate On-Demand.
* **ADR-002 — Banco de Dados Gerenciado (Amazon RDS):** PostgreSQL 16 em instância `db.t4g.micro` **Single-AZ**, storage gp3 de 20 GB (expansível até 50 GB), criptografado, em sub-rede privada e com SSL obrigatório. Backups automáticos de 7 dias (`production`) e 1 dia (`staging`) com restauração por ponto no tempo (`RTO ≤ 60 min`, `RPO ≤ 5 min`). Multi-AZ parametrizado via variável Terraform.
* **ADR-003 — Autenticação (JWT via Spring Security):** Tokens autogerenciados (*Access Token* de 30 min e *Refresh Token* de 7 dias), senhas com BCrypt e chaves (`JWT_SECRET`, `GESTOR_INVITE_CODE`) armazenadas no AWS Secrets Manager.
* **ADR-004 — Infraestrutura como Código (Terraform):** Módulos reutilizáveis (`network`, `database`, `alb`, `compute`, `registry`, `secrets`, `iam`, `monitoring`) com estado remoto em bucket S3 versionado, criptografado e com bloqueio nativo (`use_lockfile`).

### 3.3 Ambientes, Deploy e Rollback

| Ambiente | Domínio / Acesso | Estratégia de Deploy | Dados |
| :--- | :--- | :--- | :--- |
| **local** | `http://localhost:8080` e `:3000` | `docker-compose up` (API, Front-end e PostgreSQL 16) | Fictícios (seeder) |
| **staging** | `https://staging.ongpet.com.br` | Automático após merge na `main` com CI verde | Anonimizados |
| **production** | `https://ongpet.com.br` | Promoção da mesma imagem ECR após smoke/E2E e **aprovação manual** | Reais |

* **Rollback de aplicação:** Redeploy da tag `sha` anterior no ECS (tempo máximo de 10 minutos) ou reversão automática via *circuit breaker* (100% mínimo saudável / 200% máximo).
* **Compatibilidade de banco:** Migrações Flyway seguem o padrão *expand/contract* para não quebrar versões anteriores durante rollbacks.

### 3.4 Estimativa de Custos Mensais (Prod + Staging)
Valores de referência para `us-east-1` ao câmbio de R$ 5,50 por dólar:

| Recurso | Configuração | Custo Mensal Estimado |
| :--- | :--- | :--- |
| **Compute: API** | Prod: 2 tasks (0,5 vCPU / 1 GB); Staging: 1 task (0,25 vCPU / 1 GB) Spot | R$ 229 |
| **Compute: Front-end** | Prod: 2 tasks (0,25 vCPU / 0,5 GB); Staging: 1 task Spot | R$ 114 |
| **Application Load Balancer** | 2 ALBs (staging e produção) + LCUs | R$ 283 |
| **Endereços IPv4 Públicos** | 6 tasks com IP público (substituindo NAT Gateway) | R$ 120 |
| **Banco de Dados (RDS)** | 2 instâncias `db.t4g.micro` Single-AZ (20 GB gp3) | R$ 154 |
| **Observabilidade e Outros** | CloudWatch Logs/Alarmes (R$ 33), ECR/Route 53/S3 (R$ 11), Secrets Manager (R$ 9), Domínio (R$ 3) | R$ 56 |
| **Total Consolidado** | **Dentro do teto de R$ 1.000/mês (alertas AWS Budgets em 80% e 100%)** | **~ R$ 956** |

---

## 4. Modelagem de Dados (PostgreSQL 16)

### 4.1 Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    USUARIO ||--o{ DOACAO : "realiza (doador_id)"
    USUARIO ||--o{ ADOCAO : "solicita (adotante_id)"
    ANIMAL ||--o{ ADOCAO : "recebe solicitação (animal_id)"
    DOACAO ||--o{ ITEM_DOACAO : "contém (doacao_id)"
    ITEM ||--o{ ITEM_DOACAO : "é composto por (item_id)"
    DOACAO ||--o{ DOACAO_HISTORICO : "audita status (doacao_id)"
```

### 4.2 Decisões Físicas e Dicionário de Dados

* **Chaves primárias:** `UUID` gerado por `gen_random_uuid()` (proteção contra enumeração/IDOR).
* **Datas:** `TIMESTAMPTZ` em todas as colunas temporais (`created_at`, `updated_at`, `data_doacao`, `data_solicitacao`).
* **Enumerados:** Armazenados como `VARCHAR(30)` com `CHECK` constraints para evitar *table locks* de `ALTER TYPE`.

| Tabela | Colunas Principais e Tipos | Restrições e Índices |
| :--- | :--- | :--- |
| **`usuario`** | `id` (UUID PK), `nome` (VARCHAR 150), `email` (VARCHAR 150), `senha_hash` (VARCHAR 255), `perfil` (VARCHAR 30) | `UNIQUE (email)`, `CHECK (perfil IN ('GESTOR_ONG', 'APOIADOR'))` |
| **`animal`** | `id` (UUID PK), `nome` (VARCHAR 100), `especie` (VARCHAR 50), `raca` (VARCHAR 100, null), `idade_meses` (INT, null), `porte` (VARCHAR 30), `condicao_saude` (TEXT, null), `status` (VARCHAR 30), `fotos` (JSONB, null) | `CHECK (porte IN ('PEQUENO', 'MEDIO', 'GRANDE'))`, `CHECK (status IN ('DISPONIVEL', 'EM_PROCESSO', 'ADOTADO'))` |
| **`item`** | `id` (UUID PK), `nome` (VARCHAR 150), `categoria` (VARCHAR 100, null), `quantidade_necessaria` (NUMERIC 10,2), `unidade_medida` (VARCHAR 20), `ativo` (BOOLEAN DEFAULT TRUE) | `CHECK (quantidade_necessaria > 0)` |
| **`doacao`** | `id` (UUID PK), `doador_id` (UUID FK), `status` (VARCHAR 30), `data_doacao` (TIMESTAMPTZ) | `FK usuario(id) ON DELETE RESTRICT`, `CHECK (status IN ('RECEBIDA', 'EM_TRIAGEM', 'DISTRIBUIDA'))`, `INDEX (doador_id)` |
| **`item_doacao`** | `id` (UUID PK), `doacao_id` (UUID FK), `item_id` (UUID FK), `quantidade_doada` (NUMERIC 10,2) | `FK doacao(id) ON DELETE CASCADE`, `FK item(id) ON DELETE RESTRICT`, `UNIQUE (doacao_id, item_id)`, `CHECK (quantidade_doada > 0)` |
| **`adocao`** | `id` (UUID PK), `adotante_id` (UUID FK), `animal_id` (UUID FK), `status` (VARCHAR 30), `data_solicitacao` (TIMESTAMPTZ) | `FK usuario(id) ON DELETE RESTRICT`, `FK animal(id) ON DELETE RESTRICT`, `CHECK (status IN ('PENDENTE', 'APROVADA', 'REPROVADA'))` |
| **`doacao_historico`** | `id` (UUID PK), `doacao_id` (UUID FK), `status_anterior` (VARCHAR 30, null), `status_novo` (VARCHAR 30), `alterado_por_id` (UUID FK), `data_alteracao` (TIMESTAMPTZ) | Registra toda criação (`RECEBIDA`) e transição de status da doação (RF-004). |

---

## 5. Design da API REST (`/api/v1`)

### 5.1 Convenções e Regras Transversais
* **URL Base:** `https://ongpet.com.br/api/v1` (produção) e `https://staging.ongpet.com.br/api/v1` (staging).
* **Paginação:** Parâmetros `page` (0-based, padrão `0`) e `size` (padrão `20`, máximo `50`), ordenação fixa pelos registros mais recentes primeiro.
* **Concorrência:** Criação de adoção (`POST /adocoes`) e transições de status (`PATCH`) executam em transação com bloqueio pessimista (`SELECT ... FOR UPDATE`) para evitar condições de corrida.
* **Segurança e Privacidade:** Consultas por ID de recursos pertencentes a outros usuários retornam `404 Not Found` (e não `403`) para não vazar a existência do registro. Campos `doador` e `adotante` são retornados apenas para `GESTOR_ONG`.

### 5.2 Catálogo Completo de Endpoints

| Recurso | Método | Rota | Autenticação / Perfil | Descrição e Regras de Negócio |
| :--- | :--- | :--- | :--- | :--- |
| **Operação** | `GET` | `/health` | Público (fora de `/api/v1`) | Retorna `200` (`{"status":"UP"}`) se API e PostgreSQL estiverem saudáveis, ou `503`. |
| **Operação** | `GET` | `/actuator/metrics` | Interno VPC | Métricas JVM/HikariCP (não roteado pelo ALB). |
| **Auth** | `POST` | `/auth/cadastro` | Público | Cria usuário (`201`). Perfil `GESTOR_ONG` exige `codigoConvite` (`400` ausente, `403` inválido). |
| **Auth** | `POST` | `/auth/login` | Público | Valida credenciais e retorna `accessToken` (30m) e `refreshToken` (7d). |
| **Auth** | `POST` | `/auth/refresh` | Público (Refresh Token) | Valida JWT com claim `tipo=refresh` e emite novo `accessToken`. |
| **Animais** | `POST` | `/animais` | `GESTOR_ONG` | Cadastra animal (`DISPONIVEL`) com até 5 URLs de fotos (`400` se >5). |
| **Animais** | `PUT` | `/animais/{id}` | `GESTOR_ONG` | Atualiza ficha médica e fotos (não altera `status`). |
| **Animais** | `GET` | `/animais` | Público | Vitrine paginada (`DISPONIVEL`). Filtros: `porte`, `especie`, `raca`, `idadeMinMeses`, `idadeMaxMeses`. |
| **Animais** | `GET` | `/animais/{id}` | Público | Retorna ficha completa do animal em qualquer status. |
| **Adoções** | `POST` | `/adocoes` | `APOIADOR` | Cria solicitação `PENDENTE` e muda animal para `EM_PROCESSO` (`409` se indisponível). |
| **Adoções** | `PATCH` | `/adocoes/{id}/status` | `GESTOR_ONG` | Aprova (`APROVADA` → animal `ADOTADO`) ou reprova (`REPROVADA` → animal `DISPONIVEL`). |
| **Adoções** | `GET` | `/adocoes` | `APOIADOR` / `GESTOR_ONG` | Lista paginada (`dataInicio`, `dataFim`, `status`). Apoiador vê só as suas; Gestor vê todas. |
| **Itens** | `POST` | `/itens` | `GESTOR_ONG` | Cadastra necessidade (`nome`, `categoria`, `quantidadeNecessaria > 0`, `unidadeMedida`). |
| **Itens** | `GET` | `/itens` | Público | Lista itens ativos (`incluirInativos=true` considerado apenas para `GESTOR_ONG`). |
| **Itens** | `PUT` | `/itens/{id}` | `GESTOR_ONG` | Atualiza dados do item do catálogo. |
| **Itens** | `DELETE` | `/itens/{id}` | `GESTOR_ONG` | Inativação lógica (`ativo = false`), retornando `204 No Content`. |
| **Doações** | `POST` | `/doacoes` | `APOIADOR` | Registra doação (`RECEBIDA`) com lista de itens ativos (`409` se item inativo, `400` se repetido). |
| **Doações** | `PATCH` | `/doacoes/{id}/status` | `GESTOR_ONG` | Avança sequencialmente `RECEBIDA` → `EM_TRIAGEM` → `DISTRIBUIDA` (`409` se regressão/salto). |
| **Doações** | `GET` | `/doacoes/{id}` | `APOIADOR` (dono) / `GESTOR_ONG` | Detalha itens e linha do tempo de histórico (`doador` visível apenas ao Gestor). |
| **Doações** | `GET` | `/doacoes` | `APOIADOR` / `GESTOR_ONG` | Lista paginada (`dataInicio`, `dataFim`, `status`). Apoiador vê só as suas; Gestor vê todas. |

### 5.3 Formato Padrão de Erro (`ApiErrorResponse`)
Produzido centralmente pelo `@RestControllerAdvice` (`GlobalExceptionHandler`) e pelos handlers do Spring Security (`401` e `403`):

```json
{
  "timestamp": "2026-11-18T10:20:00Z",
  "status": 400,
  "error": "BAD_REQUEST",
  "message": "Um ou mais campos são inválidos",
  "path": "/api/v1/doacoes",
  "erros": [
    { "campo": "itens[0].quantidade", "mensagem": "A quantidade deve ser positiva e maior que zero." }
  ]
}
```

---

## 6. Experiência do Usuário (UX) e Inventário de Telas

### 6.1 Princípios de Design e Acessibilidade (RNF-010)
* **Vitrines públicas, login sob demanda:** Vitrine de animais, ficha médica e necessidades da ONG são públicas; a autenticação é solicitada apenas ao clicar em "Quero adotar" ou "Doar", com retorno automático à tela de origem.
* **Clareza de status e confirmação explícita:** Solicitações e doações exibem linha do tempo e data da última alteração; ações críticas exigem diálogo de confirmação e feedback via toast.
* **Conformidade WCAG 2.1 AA:** Mobile-first sem rolagem horizontal, contraste mínimo `4,5:1`, labels associados a todos os inputs, navegação completa por teclado, textos alternativos descritivos nas fotos e indicadores de status combinando texto e ícone.

### 6.2 Mapa do Site e Inventário de Telas (`UI-01` a `UI-17`)

| Área / Acesso | ID | Tela | Rota Sugerida | Endpoints Consumidos |
| :--- | :--- | :--- | :--- | :--- |
| **Público** | **UI-01** | Vitrine de animais | `/animais` | `GET /animais` (filtros e paginação) |
| **Público** | **UI-02** | Ficha do animal | `/animais/{id}` | `GET /animais/{id}` |
| **Público** | **UI-03** | Cadastro | `/cadastro` | `POST /auth/cadastro` |
| **Público** | **UI-04** | Login | `/login` | `POST /auth/login`, `POST /auth/refresh` |
| **Público** | **UI-07** | Necessidades da ONG | `/necessidades` | `GET /itens` |
| **Apoiador** | **UI-05** | Solicitar adoção | `/animais/{id}/adotar` | `GET /animais/{id}`, `POST /adocoes` |
| **Apoiador** | **UI-06** | Minhas solicitações | `/minhas-adocoes` | `GET /adocoes` |
| **Apoiador** | **UI-08** | Registrar doação | `/doar` | `GET /itens`, `POST /doacoes` |
| **Apoiador** | **UI-09** | Minhas doações | `/minhas-doacoes` | `GET /doacoes` |
| **Apoiador / Gestor** | **UI-10** | Detalhe da doação | `/minhas-doacoes/{id}` ou `/painel/doacoes/{id}` | `GET /doacoes/{id}` |
| **Gestor** | **UI-11** | Painel: animais | `/painel/animais` | `GET /animais` *(ver lacuna L-01)* |
| **Gestor** | **UI-12** | Formulário de animal | `/painel/animais/novo`, `/{id}/editar` | `POST /animais`, `PUT /animais/{id}`, `GET /animais/{id}` |
| **Gestor** | **UI-13** | Painel: solicitações de adoção | `/painel/adocoes` | `GET /adocoes`, `PATCH /adocoes/{id}/status` |
| **Gestor** | **UI-14** | Painel: itens necessários | `/painel/itens` | `GET /itens?incluirInativos=true`, `DELETE /itens/{id}` |
| **Gestor** | **UI-15** | Formulário de item | `/painel/itens/novo`, `/{id}/editar` | `POST /itens`, `PUT /itens/{id}` |
| **Gestor** | **UI-16** | Painel: doações | `/painel/doacoes` | `GET /doacoes`, `PATCH /doacoes/{id}/status` |
| **Gestor** | **UI-17** | Painel: histórico | `/painel/historico` | `GET /doacoes`, `GET /adocoes` |

---

## 7. Matriz de Rastreabilidade Mestre

Consolidação única ligando requisitos, estórias, telas de UX, endpoints da API e casos de teste:

| Estória | Requisito | Tela (UX) | Endpoint (API) | Testes (Unitário / Integração / E2E) |
| :--- | :--- | :--- | :--- | :--- |
| **US-001** | RF-002 | UI-03 | `POST /api/v1/auth/cadastro` | CT-001, CT-002 |
| **US-002** | RF-001 | UI-04 | `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh` | CT-003, CT-004 |
| **US-003** | RF-005 | UI-11, UI-12 | `POST /api/v1/animais`, `PUT /api/v1/animais/{id}` | CT-005, CT-006 |
| **US-004** | RF-005 | UI-01, UI-02 | `GET /api/v1/animais`, `GET /api/v1/animais/{id}` | CT-007 *(+ caso lista vazia)* |
| **US-005** | RF-006 | UI-02, UI-05, UI-06 | `POST /api/v1/adocoes`, `GET /api/v1/adocoes` | CT-008, CT-009 |
| **US-006** | RF-006 | UI-13 | `PATCH /api/v1/adocoes/{id}/status` | CT-010, CT-011 |
| **US-007** | RF-003 | UI-07, UI-14, UI-15 | `POST /api/v1/itens`, `GET /api/v1/itens`, `PUT /api/v1/itens/{id}`, `DELETE /api/v1/itens/{id}` | CT-012, CT-013 |
| **US-008** | RF-004 | UI-08 | `POST /api/v1/doacoes` | CT-014, CT-015 |
| **US-009** | RF-004 | UI-09, UI-10, UI-16 | `PATCH /api/v1/doacoes/{id}/status`, `GET /api/v1/doacoes/{id}`, `GET /api/v1/doacoes` | CT-016 *(+ caso regressão 409)* |
| **US-010** | RF-007 | UI-17 | `GET /api/v1/doacoes`, `GET /api/v1/adocoes` | *A definir na Estratégia de Testes (09)* |
| **US-014** | RNF-010 | Todas (foco em UI-01, 03, 04, 05, 08) | N/A (front-end) | *Auditoria automatizada axe / Lighthouse* |

---

## Pendências
* **Lacunas de contrato entre UX (08_1) e API (07) a resolver antes da codificação:**
  * **L-01 (`UI-11`):** Permitir que `GESTOR_ONG` autenticado liste animais de qualquer status (`DISPONIVEL`, `EM_PROCESSO`, `ADOTADO`) em `GET /api/v1/animais` (mantendo apenas `DISPONIVEL` para o público).
  * **L-02 e L-03 (`UI-05`, `UI-06`, `UI-09`, `UI-13`, `UI-16`, `UI-17`):** Formalizar no `07` e no OpenAPI os DTOs resumidos retornados nas listagens `GET /adocoes` (incluindo resumo do animal e `adotante` apenas para Gestor) e `GET /doacoes` (incluindo quantidade de itens e `doador` apenas para Gestor).
  * **L-04 (`UI-15`):** Definir se `PUT /api/v1/itens/{id}` aceita `ativo = true` para reativação de itens inativados ou se a reativação fica fora do MVP.
* **Migração Flyway da tabela `doacao_historico`:** Incluir o script SQL DDL de `doacao_historico` na seção 7 do documento `06` (já referenciada no `07` para persistir a auditoria de status das doações).
* **Planejamento de testes e usabilidade:** Registrar os casos de teste de `US-010` e `US-014` no documento `09` e executar a rodada de teste de usabilidade com 5 participantes (4 Apoiadores, sendo 2 em tarefas de adoção e 2 em tarefas de doação, e 1 Gestor) planejada no `08_1`.

## Premissas assumidas
* O MVP opera para uma única ONG por implantação: o cadastro institucional (`RF-002`) é atendido pelo perfil `GESTOR_ONG` (criado via `GESTOR_INVITE_CODE`) e não há filtro multi-tenant por ONG na vitrine.
* As fotos dos animais são URLs externas informadas pelo Gestor (`RF-005`), sem upload de arquivos binários nem custos de armazenamento em Amazon S3 pela aplicação.
* O orçamento de infraestrutura foi revisado de R$ 0,00 para um teto de **R$ 1.000/mês** (`RNF-008`) para comportar ALB, ECS Fargate e IPs públicos na AWS (`us-east-1`), mitigado pela eliminação de NAT Gateways e uso de Fargate Spot em `staging`.
* O front-end (React + Next.js) replica validações básicas apenas para feedback imediato ao usuário, mas todas as regras de negócio (limite de 5 fotos, unicidade de e-mail, transições de status e bloqueios de concorrência) são garantidas autoritativamente pelo back-end.
* No MVP não há rotação ou revogação de `refreshToken` no servidor; o logout descarta os tokens armazenados no cliente.