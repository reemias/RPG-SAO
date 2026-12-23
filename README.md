# RPG-SAO

Frontend do RPG, construído com React, TypeScript e Vite. O fluxo atual mantém
as telas de login, cadastro e confirmação de e-mail; após credenciais válidas,
o usuário segue para `/inicio`.

## Tecnologias

- React 19 e TypeScript
- Vite e React Router
- Lucide React
- vite-plugin-pwa e Workbox

## Requisitos

- Node.js e npm
- Backend acessível pela URL configurada

## Instalação e execução

Na raiz deste projeto:

```bash
npm install
npm run dev
```

O frontend usa `https://rpg-backend-five.vercel.app` por padrão. Para apontar
para um backend local, defina `VITE_API_URL` antes de iniciar o Vite ou gerar o
build:

```powershell
$env:VITE_API_URL = "http://localhost:3000"
npm run dev
```

## Integração com a API

O cliente HTTP em `src/services/api.ts` envia as requisições sem cookies ou
credenciais persistentes.

| Endpoint | Uso |
| --- | --- |
| `POST /api/cadastro` | Envia os dados e inicia a verificação do e-mail. |
| `POST /api/verificar-codigo` | Confirma o e-mail e cria a conta. |
| `POST /api/login` | Valida nick ou e-mail e senha; em sucesso, navega para `/inicio`. |

O login não cria uma sessão no backend. `/inicio` é uma tela inicial, não exige
autenticação e oferece retorno ao login.

## Comandos

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite. |
| `npm run build` | Executa a verificação TypeScript e gera a versão de produção em `dist/`. |
| `npm run preview` | Serve localmente a versão de produção gerada. |
| `npm run lint` | Executa o ESLint. |

## Testar o PWA

Gere a versão de produção com `npm run build` e abra-a com `npm run preview`.
O manifesto e o service worker são gerados no build.
