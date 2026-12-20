# RPG-SAO

Frontend do RPG online, construído com React, TypeScript e Vite. O projeto usa
React Router para navegação e `vite-plugin-pwa`/Workbox para os recursos de PWA.

## Funcionalidades

- Cadastro conectado ao backend, com confirmação de e-mail antes de criar a
  conta.
- Login conectado ao backend, validando nick ou e-mail e senha.
- Contexto React para compartilhar os dados durante o fluxo de cadastro.
- Cliente HTTP centralizado em `src/services/api.ts`.
- Player global, controles de áudio e aviso de orientação para celulares.
- Rotas para login (`/` e `/login`), cadastro (`/cadastro`) e início (`/inicio`).

O login valida as credenciais e navega para `/inicio`, mas ainda não cria uma
sessão ou token. As rotas do frontend também não são protegidas por autenticação.

## Tecnologias

- React 19 e TypeScript
- Vite
- React Router
- Lucide React
- vite-plugin-pwa e Workbox

## Requisitos

- Node.js e npm
- Backend em execução ou acessível pela URL configurada

## Instalação e execução

Na raiz deste projeto:

```bash
npm install
npm run dev
```

O frontend usa `https://rpgbackend.vercel.app` por padrão. Para usar outra
instância, defina `VITE_API_URL` antes de iniciar o Vite ou gerar o build. Por
exemplo, em PowerShell:

```powershell
$env:VITE_API_URL = "http://localhost:3000"
npm run dev
```

## Integração com a API

O cliente HTTP usa `POST` com JSON e trata erros retornados pelo backend.

| Endpoint | Uso |
| --- | --- |
| `POST /api/cadastro` | Envia os dados do usuário e inicia o envio do código de verificação. |
| `POST /api/verificarCódigo` | Confirma o e-mail; em caso de sucesso, a conta é criada e o app navega para o login. |
| `POST /api/login` | Valida nick ou e-mail e senha; em caso de sucesso, o app navega para `/inicio`. |

O prefixo `/api` é incluído pelo frontend. Consulte o README do backend para
os corpos das requisições e configuração dos serviços.

## Comandos

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite. |
| `npm run build` | Executa a verificação TypeScript e gera a versão de produção em `dist/`, incluindo os recursos do PWA. |
| `npm run preview` | Serve localmente a versão de produção gerada. |
| `npm run lint` | Executa o ESLint. |

## Testar o PWA

Gere a versão de produção com `npm run build` e abra-a com `npm run preview`.
O manifesto e o service worker são gerados no build. Alguns sistemas, como iOS,
podem ignorar o bloqueio de orientação; nesses casos, o aviso de rotação continua
orientando o jogador.

## Estrutura principal

```text
src/
  components/       Componentes compartilhados, como áudio e verificação
  contexts/         Estado compartilhado do cadastro
  pages/
    cadastro/       Cadastro com confirmação de e-mail
    inicio/         Tela inicial do jogo
    login/          Login
  services/         Cliente HTTP da API
  App.tsx           Aplicação e componentes globais
  Router.tsx        Rotas
vite.config.ts      Configuração Vite e PWA
```
