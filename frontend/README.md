# ONG PET — Front-end (Next.js App Router)

Aplicação web migrada de Vite + React para **Next.js (App Router)** com TypeScript, Tailwind CSS v4 e saída `standalone` (compatível com Docker / AWS ECS Fargate).

## Estrutura Principal

- `src/app/` — Rotas públicas (`/`, `/animais`, `/necessidades`, `/login`, `/cadastro`), rotas do Apoiador (`/doar`, `/minhas-adocoes`, `/minhas-doacoes`) e painel administrativo (`/painel/*`).
- `src/views/` — Telas da aplicação desacopladas do roteamento.
- `src/components/` — Componentes de layout (`AppShell`, `Header`, `Footer`, `PainelLayout`) e UI (`ResilientImage`, `StatusIndicator`, `FeedbackOverlays`).
- `src/context/` — Estado da aplicação (`OngPetContext.tsx`) e adaptador de navegação (`RouterContext.tsx`) integrado a `next/link` e `next/navigation`.
- `public/assets/images/` — Imagens estáticas servidas diretamente pela pasta `public/`.

## Como executar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.
