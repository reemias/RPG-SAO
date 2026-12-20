# RPG-SAO

Projeto de um RPG online com interface web feita em React e TypeScript. O app usa Vite para desenvolvimento e build, React Router para navegação e `vite-plugin-pwa` para gerar os recursos de Progressive Web App (PWA).

## Funcionalidades atuais

- Tela de login com validação visual dos campos e opção de mostrar/ocultar senha. A autenticação ainda é simulada; não há conexão com um backend.
- Rotas para login (`/`), cadastro (`/cadastro`) e início (`/inicio`). As telas de cadastro e início ainda são estruturas iniciais.
- Player global com trilha própria por tela: `src/musicas/17406877-battle-of-the-dragons-8037.mp3` no login e `src/musicas/kaazoom-the-happy-whistler-30-sec-edit-532434.mp3` no cadastro. As faixas ficam em loop e são controladas pelo botão de música no topo. O player fica acima das rotas, então continua montado ao navegar entre páginas.
- Controles de áudio no cabeçalho das telas de login e cadastro para ativar/silenciar o som e ajustar o volume.
- A música começa quando o usuário toca no botão de reprodução, conforme as regras de autoplay dos navegadores. Os efeitos sonoros dos botões ainda não foram implementados.
- Manifesto PWA configurado para preferir orientação horizontal (`landscape`).
- Aviso em celulares em modo retrato pedindo para girar o aparelho. O aviso desaparece quando a tela fica horizontal.

## Tecnologias

- React 19 e TypeScript
- Vite
- React Router
- Lucide React
- vite-plugin-pwa e Workbox

## Requisitos

- Node.js e npm

## Instalação e execução

Na raiz do projeto, instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

## Comandos

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite. |
| `npm run build` | Executa a verificação TypeScript e gera a versão de produção em `dist/`, incluindo os recursos do PWA. |
| `npm run preview` | Serve localmente a versão de produção gerada. |
| `npm run lint` | Executa o ESLint. |

## Testar o PWA

Gere a versão de produção com `npm run build` e abra-a com `npm run preview`. O manifesto e o service worker são gerados no build. Em geral, a orientação horizontal funciona melhor quando o PWA está instalado em navegadores compatíveis; alguns sistemas, como iOS, podem ignorar o bloqueio de orientação. Nesses casos, o aviso de rotação continua orientando o jogador.

## Estrutura principal

```text
src/
  components/       Componentes compartilhados, como áudio e aviso de orientação
  musicas/          Trilha de fundo do jogo
  pages/
    cadastro/       Tela inicial de cadastro
    inicio/         Tela inicial do jogo
    login/          Tela de login
  App.tsx           Aplicação e componentes globais
  Router.tsx        Rotas
vite.config.ts      Configuração Vite e PWA
```
