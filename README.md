# Ong Pet — Plataforma de gestão para ONGs

Monorepo para gestão de ONGs de proteção animal, com API REST em Spring Boot e aplicação web em Next.js.

## Estrutura

- `backend/` — API Spring Boot, migrations Flyway e testes.
- `frontend/` — aplicação web Next.js.
- `docs/` — documentação consolidada e materiais de apresentação.
- `infra/` — recursos de infraestrutura.
- `.github/workflows/` — automações do GitHub Actions.

## Tecnologias

- Java 21
- Spring Boot
- Maven
- Spring Data JPA
- Spring Security
- Flyway
- Microsoft SQL Server
- Swagger / OpenAPI

## Funcionalidades implementadas

### Autenticação e usuários
- Cadastro de usuários.
- Login.
- Renovação de token.
- Controle de acesso por perfil.

### Animais
- Cadastro de animais.
- Consulta de animais.
- Atualização dos dados.
- Atualização do status.

### Itens de doação
- Cadastro de itens.
- Consulta de itens.
- Atualização de itens.
- Exclusão de itens.

### Doações
- Registro de doações vinculadas a um apoiador.
- Inclusão de um ou mais itens e suas respectivas quantidades.
- Acompanhamento do status da doação.
- Registro do histórico de alterações de status.

Os status implementados são:
- `RECEBIDA`
- `EM_TRIAGEM`
- `DISTRIBUIDA`

O fluxo permite avançar de `RECEBIDA` para `EM_TRIAGEM` e, em seguida, para `DISTRIBUIDA`.

### Adoções
- Registro de solicitações de adoção.
- Aprovação de solicitações por gestor.
- Reprovação de solicitações com justificativa.
- Atualização do status do animal conforme o andamento da adoção.
- Registro de informações sobre a decisão da adoção.

### Fichas médicas
- Cadastro de fichas médicas vinculadas aos animais.
- Envio de fotografias em JPEG, PNG ou WEBP.
- Limite de até 5 imagens por envio, com até 5 MB por arquivo.
- Consulta das fotografias cadastradas.

## Endpoints

A API utiliza o prefixo `/api`.

### Autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/v1/auth/cadastro` | Cadastro de usuário |
| POST | `/v1/auth/login` | Autenticação |
| POST | `/v1/auth/refresh` | Renovação do token |

### Animais

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/v1/animais` | Cadastrar animal |
| GET | `/v1/animais` | Listar animais |
| GET | `/v1/animais/{id}` | Consultar animal |
| PUT | `/v1/animais/{id}` | Atualizar animal |
| PATCH | `/v1/animais/{id}/status` | Atualizar status |

### Itens

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/v1/itens` | Cadastrar item |
| GET | `/v1/itens` | Listar itens |
| GET | `/v1/itens/{id}` | Consultar item |
| PUT | `/v1/itens/{id}` | Atualizar item |
| DELETE | `/v1/itens/{id}` | Excluir item |

### Doações

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/v1/doacoes` | Registrar doação |
| PATCH | `/v1/doacoes/{id}/status` | Atualizar status |
| GET | `/v1/doacoes/{id}/historico` | Consultar histórico da doação |

### Adoções

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/v1/adocoes` | Solicitar adoção |
| PATCH | `/v1/adocoes/{id}/aprovar` | Aprovar solicitação |
| PATCH | `/v1/adocoes/{id}/reprovar` | Reprovar solicitação |

### Fichas médicas

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/v1/animais/{animalId}/fichas-medicas` | Cadastrar ficha médica e enviar fotos |
| GET | `/v1/animais/{animalId}/fichas-medicas/{fichaId}/fotos/{fotoId}` | Consultar fotografia |

## Perfis de acesso

O controle de acesso é realizado por perfil de usuário. Entre os perfis utilizados nos fluxos implementados estão:

- `APOIADOR`: pode registrar doações e solicitar adoções.
- `GESTOR_ONG`: pode atualizar o status das doações e decidir solicitações de adoção.

As permissões específicas de cada endpoint são aplicadas pela camada de segurança da aplicação.

## Configuração do ambiente

Copie `.env.example` para `.env` na raiz e ajuste os valores locais. Para configurar o frontend separadamente, copie `frontend/.env.example` para `frontend/.env.local`.

### Pré-requisitos

- Java 21
- Node.js e npm (para o frontend)
- SQL Server
- Maven (ou utilização do Maven Wrapper incluído no projeto)

### Banco de dados

A configuração padrão utiliza SQL Server local:

- Host: `localhost`
- Porta: `1434`
- Banco: `ongpet`

A conexão pode ser configurada pela variável `DB_URL`. As credenciais devem ser fornecidas por variáveis de ambiente, sem armazená-las no repositório.

O `docker-compose.yml` inicia o SQL Server, cria o banco `ongpet` e constrói/inicia a API com `backend/` como contexto:

```bash
docker compose up --build
```

Para iniciar somente o banco:

```bash
docker compose up -d sqlserver
```

Exemplo de configuração:

```properties
spring.datasource.url=${DB_URL:jdbc:sqlserver://localhost:1434;databaseName=ongpet;encrypt=true;trustServerCertificate=true}
spring.datasource.driver-class-name=com.microsoft.sqlserver.jdbc.SQLServerDriver
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration
```

Configure também a variável `DB_PASSWORD` com a senha do banco, conforme a configuração utilizada no ambiente local.

### Executar o backend localmente

Com o banco disponível, execute:

```bash
cd backend
./mvnw spring-boot:run
```

Ao executar fora do Docker, configure as variáveis de ambiente listadas em `.env.example`.

### Executar o frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:3000`. O frontend usa `NEXT_PUBLIC_API_URL` para localizar a API.

## Migrações do banco de dados

O projeto utiliza Flyway para controlar a evolução do esquema do banco de dados.

As migrações existentes incluem a criação das tabelas de:

- Usuários
- Animais
- Itens
- Doações
- Itens das doações
- Adoções
- Fichas médicas
- Histórico de status das doações

As migrações são executadas automaticamente na inicialização, conforme a configuração do Flyway.

## Documentação da API

Com a aplicação em execução, a documentação Swagger pode ser acessada em:

[http://localhost:8080/api/swagger-ui/index.html](http://localhost:8080/api/swagger-ui/index.html)

## Estrutura geral

O projeto está organizado em camadas, separando responsabilidades:

- **Controllers:** recebem as requisições HTTP e retornam as respostas.
- **Services:** concentram as regras de negócio.
- **Repositories:** realizam o acesso aos dados.
- **Entities:** representam as entidades persistidas no banco.
- **DTOs:** definem os dados recebidos e enviados pela API.
- **Migrations:** versionam as alterações do banco de dados.

## Observações

Este README descreve os recursos identificados na implementação atual da API. Funcionalidades previstas nos documentos de planejamento, mas ainda não implementadas, não são apresentadas como concluídas.

Entre os recursos que podem ser evoluídos estão consultas paginadas, filtros, listagens específicas para apoiadores e ampliação dos fluxos de gestão das instituições.

## Objetivo do projeto

Facilitar a administração de ONGs de proteção animal por meio de uma API padronizada, organizada e extensível, contribuindo para o controle de doações, o acompanhamento dos animais resgatados e a gestão dos processos de adoção.