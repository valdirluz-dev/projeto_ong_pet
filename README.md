# 🐾 ONG Pet API

API REST centralizada para gestão de ONGs de proteção animal. O projeto permite cadastrar usuários (gestores de ONG e apoiadores), controlar animais disponíveis para adoção, itens necessários para a ONG, doações e solicitações de adoção.

> ⚠️ **Status:** em desenvolvimento. Atualmente, o módulo de **autenticação e usuários** está implementado. Os módulos de animais, itens, doações e adoções já têm o esquema de banco de dados e a estrutura de pacotes criados, mas ainda aguardam implementação.

## ✨ Funcionalidades

### Implementado

- Cadastro de usuários com dois perfis: `GESTOR_ONG` e `APOIADOR`
- Cadastro de gestor protegido por **código de convite**
- Login com **JWT** (access token + refresh token)
- Renovação do access token via refresh token
- Senhas armazenadas com hash
- Validação dos dados de entrada (Bean Validation)
- Tratamento global de erros com respostas padronizadas
- Migrações de banco versionadas com Flyway

### Em andamento

- [ ] Gestão de animais (`animal`)
- [ ] Gestão de itens necessários (`item`)
- [ ] Registro de doações e seus itens (`doacao`, `item_doacao`)
- [x] Aprovar/reprovar solicitações de adoção (`adocao`) — apenas `GESTOR_ONG`
- [x] Cadastro de ficha médica do animal com até 5 fotos (`fichamedica`) — apenas `GESTOR_ONG`
- [ ] Criar solicitações de adoção (apoiador) e CRUD de animais

## 🛠️ Tecnologias

| Categoria | Tecnologia |
| --- | --- |
| Linguagem | Java 21 |
| Framework | Spring Boot 4.2.0 (Web MVC, Data JPA, Security, Validation, Actuator) |
| Banco de dados | PostgreSQL 16 |
| Migrações | Flyway |
| Autenticação | JWT ([jjwt](https://github.com/jwtk/jjwt) 0.12.6) |
| Documentação | springdoc-openapi (Swagger UI) 3.2.1 |
| Build | Maven (Maven Wrapper incluso) |
| Infraestrutura local | Docker Compose |
| Testes | Spring Boot Test, Spring Security Test |

## 📋 Pré-requisitos

- [JDK 21](https://adoptium.net/)
- [Docker](https://www.docker.com/) e Docker Compose
- Maven (opcional, pois o projeto inclui `mvnw`)

## 🚀 Como executar

### 1. Clonar o repositório

```bash
git clone https://github.com/valdirluz-dev/projeto_ong_pet.git
cd projeto_ong_pet
```

### 2. Subir o banco de dados

```bash
docker compose up -d
```

Isso cria um PostgreSQL 16 com:

| Parâmetro | Valor |
| --- | --- |
| Banco | `ong_pet` |
| Usuário | `postgres` |
| Senha | `postgres` |
| Porta no host | `5434` |

### 3. Configurar variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | ✅ Sim | Chave secreta usada para assinar os tokens JWT |
| `GESTOR_INVITE_CODE` | Não | Código de convite exigido para cadastrar usuários com perfil `GESTOR_ONG` |

Exemplo (Linux/macOS):

```bash
export JWT_SECRET="troque-por-uma-chave-longa-e-aleatoria"
export GESTOR_INVITE_CODE="meu-codigo-de-convite"
```

Exemplo (Windows PowerShell):

```powershell
$env:JWT_SECRET="troque-por-uma-chave-longa-e-aleatoria"
$env:GESTOR_INVITE_CODE="meu-codigo-de-convite"
```

### 4. Iniciar a aplicação

```bash
./mvnw spring-boot:run
```

No Windows: `mvnw.cmd spring-boot:run`

As migrações do Flyway são executadas automaticamente na inicialização. A API ficará disponível em `http://localhost:8080/api`.

## 🔐 Endpoints de autenticação

Base: `http://localhost:8080/api/v1/auth`

| Método | Rota | Descrição | Autenticação |
| --- | --- | --- | --- |
| `POST` | `/cadastro` | Cadastra um novo usuário | Pública |
| `POST` | `/login` | Autentica e retorna os tokens | Pública |
| `POST` | `/refresh` | Gera um novo access token | Pública |

Todas as demais rotas exigem o header `Authorization: Bearer <accessToken>`.

### Exemplo: cadastro

```bash
curl -X POST http://localhost:8080/api/v1/auth/cadastro \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Maria Silva",
    "email": "maria@email.com",
    "senha": "senha12345",
    "perfil": "APOIADOR"
  }'
```

Para o perfil `GESTOR_ONG`, inclua também o campo `"codigoConvite"` com o valor configurado em `GESTOR_INVITE_CODE`.

**Regras de validação:** nome entre 2 e 150 caracteres, e-mail válido (até 150), senha entre 8 e 100 caracteres e perfil obrigatório.

### Exemplo: login

```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "maria@email.com", "senha": "senha12345"}'
```

A resposta contém `accessToken`, `refreshToken`, `tokenType`, `expiresIn` e os dados do `usuario`.

| Token | Validade |
| --- | --- |
| Access token | 30 minutos |
| Refresh token | 7 dias |

## 🐶 Endpoints do gestor (perfil `GESTOR_ONG`)

| Método | Rota | Descrição |
| --- | --- | --- |
| `PATCH` | `/v1/adocoes/{id}/aprovar` | Aprova a solicitação pendente; o animal passa a `ADOTADO` |
| `PATCH` | `/v1/adocoes/{id}/reprovar` | Reprova a solicitação pendente. Corpo opcional: `{"motivo": "..."}` |
| `POST` | `/v1/animais/{animalId}/fichas-medicas` | Cadastra ficha médica (`multipart/form-data`) |
| `GET` | `/v1/animais/{animalId}/fichas-medicas/{fichaId}/fotos/{fotoId}` | Baixa uma foto da ficha |

Regras da adoção: só solicitações `PENDENTE` podem ser decididas (senão `409`); aprovar falha com `409` se o animal já foi adotado; ao reprovar, um animal `EM_PROCESSO` sem outras pendências volta a `DISPONIVEL`.

Ficha médica: partes `dados` (JSON, `application/json`) e `fotos` (0 a 5 arquivos JPEG/PNG/WEBP, até 5 MB cada; o formato é validado pelo conteúdo do arquivo).

```bash
curl -X POST http://localhost:8080/api/v1/animais/$ANIMAL_ID/fichas-medicas \
  -H "Authorization: Bearer $TOKEN" \
  -F 'dados={"dataAtendimento":"2026-11-30","veterinario":"Dra. Ana","castrado":true,"vermifugado":true,"vacinas":"V10","diagnostico":"Saudável"};type=application/json' \
  -F 'fotos=@foto1.jpg' -F 'fotos=@foto2.png'
```

As fotos ficam em disco, no diretório definido por `FOTOS_DIR` (padrão `./uploads/fichas-medicas`).

## 🗄️ Modelo de dados

As tabelas são criadas pelas migrações em `src/main/resources/db/migration`:

| Tabela | Descrição |
| --- | --- |
| `usuario` | Usuários do sistema (perfis `GESTOR_ONG` e `APOIADOR`) |
| `animal` | Animais da ONG: espécie, raça, idade, porte, condição de saúde, fotos e status (`DISPONIVEL`, `EM_PROCESSO`, `ADOTADO`) |
| `item` | Itens necessários para a ONG, com quantidade necessária e unidade de medida |
| `doacao` | Doações feitas por um usuário (`RECEBIDA`, `EM_TRIAGEM`, `DISTRIBUIDA`) |
| `item_doacao` | Itens e quantidades de cada doação |
| `ficha_medica` / `ficha_medica_foto` | Fichas médicas do animal e suas fotos (máx. 5 por ficha, garantido por constraint) |
| `adocao` | Solicitações de adoção de um animal por um usuário (`PENDENTE`, `APROVADA`, `REPROVADA`) |

## 🧪 Testes

Os testes de integração usam o banco `ong_pet_test`, na mesma instância PostgreSQL (porta `5434`). Crie-o antes de rodar:

```bash
docker exec -it ong-pet-postgres psql -U postgres -c "CREATE DATABASE ong_pet_test;"
```

Depois execute:

```bash
./mvnw test
```

## 📁 Estrutura do projeto

```
projeto_ong_pet/
├── docker-compose.yml
├── pom.xml
└── src/
    ├── main/
    │   ├── java/com/pet/ong/
    │   │   ├── OngApplication.java
    │   │   ├── config/          # Segurança, JWT, Jackson, PasswordEncoder
    │   │   ├── shared/          # DTOs de erro, exceções globais, filtros de segurança
    │   │   ├── usuario/         # Autenticação e cadastro de usuários
    │   │   ├── animal/          # (em desenvolvimento)
    │   │   ├── item/            # (em desenvolvimento)
    │   │   ├── doacao/          # (em desenvolvimento)
    │   │   └── adocao/          # (em desenvolvimento)
    │   └── resources/
    │       ├── application.properties
    │       └── db/migration/    # Migrações Flyway (V1 a V7)
    └── test/                    # Testes unitários e de integração
```

## 🤝 Como contribuir

1. Faça um fork do projeto
2. Crie uma branch: `git checkout -b feature/minha-feature`
3. Faça o commit: `git commit -m "feat: adiciona minha feature"`
4. Envie para o repositório: `git push origin feature/minha-feature`
5. Abra um Pull Request

## 📄 Licença

Distribuído sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para mais informações.

## 👤 Autor

**Valdir Luz**, [@valdirluz-dev](https://github.com/valdirluz-dev)
