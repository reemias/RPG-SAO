# RPG-SAO

Frontend do RPG online, construído com React, TypeScript e Vite. O projeto usa
React Router para navegação e `vite-plugin-pwa`/Workbox para os recursos de PWA.

## Funcionalidades

- Cadastro conectado ao backend, com confirmação de e-mail antes de criar a
  conta.
- Login conectado ao backend com sessão `HttpOnly` e opção de lembrar sessão.
- Fluxo pós-login com sorteio de raça e classe, persistido no perfil do usuário.
- Tela de bênção e vila renderizadas em 3D procedural com Three.js.
- Prévia do personagem mostra o retrato local correspondente à raça/classe e
  um modelo 3D com silhueta, vestimentas e equipamento baseados nessa escolha.
- Sala online com WebSocket autenticado, liberada somente após raça e classe
  estarem salvas.
- Botão para sair da sala, revogar a sessão e voltar ao login.
- Contexto React para compartilhar os dados durante o fluxo de cadastro.
- Cliente HTTP centralizado em `src/services/api.ts`.
- Player global, controles de áudio e aviso de orientação para celulares.
- Rotas para login (`/` e `/login`), cadastro (`/cadastro`), personagem
  (`/personagem`), vila (`/vila`) e sala social (`/inicio`).

O acesso à sala exige um cookie de sessão `HttpOnly` válido e perfil com raça e
classe persistidas. Sem uma escolha completa, o fluxo retorna à tela de bênção.

## Tecnologias

- React 19 e TypeScript
- Vite
- React Router
- Three.js para as cenas 3D iniciais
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

O frontend usa `http://localhost:3000` por padrão. Para apontar para o backend
publicado, defina `VITE_API_URL` antes de iniciar o Vite ou gerar o build. O
mesmo endereço é usado para HTTP e WebSocket. Exemplo local em PowerShell:

```powershell
$env:VITE_API_URL = "http://localhost:3000"
npm run dev
```

## Integração com a API

O cliente HTTP centralizado em `src/services/api.ts` usa `fetch`, inclui o
cookie da sessão e trata erros retornados pelo backend.

| Endpoint | Uso |
| --- | --- |
| `POST /api/cadastro` | Envia os dados do usuário e inicia o envio do código de verificação. |
| `POST /api/verificar-codigo` | Confirma o e-mail; em caso de sucesso, a conta é criada e o app navega para o login. |
| `POST /api/login` | Valida nick ou e-mail e senha; define o cookie de sessão e navega para `/personagem`. |
| `POST /api/logout` | Revoga a sessão do cookie e desconecta da sala. |
| `GET /api/character` | Recupera raça e classe já salvas no perfil autenticado. |
| `POST /api/character/race` | Sorteia uma raça uma vez e grava no perfil. |
| `POST /api/character/class` | Sorteia e grava uma classe depois da raça. |

O prefixo `/api` é incluído pelo frontend. Após o login, o usuário encontra o
gato divino em `/personagem`. O frontend apresenta os catálogos, mas não envia
uma escolha: o backend sorteia primeiro a raça e depois a classe, gravando cada
resultado no perfil. As chamadas são idempotentes, então uma falha de rede não
permite rerrolar uma escolha já salva. O catálogo inicial de raças é slime,
goblin, duende, humano, anão, demônio, anjo, orc, homem lagarto e espantalho;
as classes são mago, ferreiro, guerreiro, arqueiro e curandeiro.

Após ver a raça e a classe num personagem 3D centralizado, o botão **RENASCER**
abre `/vila`, um primeiro cenário de exploração feito com geometrias
procedurais Three.js. Esses modelos low-poly são provisórios e podem ser
substituídos por modelos de arte. `/inicio` continua sendo a sala social
WebSocket, acessível a partir da vila, e não o cenário do jogo. O frontend
confere o perfil antes de conectar à sala; sem raça ou classe, retorna ao fluxo
de bênção para completar a atribuição.

Os retratos em `src/img/` são associados pelo nome da raça e da classe do
arquivo. Quando existe uma combinação exata, ela aparece ao lado do modelo 3D;
quando há somente arte daquela raça, essa imagem é usada como referência da
raça. Combinações sem retrato usam o modelo procedural sem imagem de referência.

A sala usa `ws://.../ws` em desenvolvimento e `wss://.../ws` em HTTPS. Consulte
o README do backend para os detalhes do protocolo e configuração de origens. O
cookie é `HttpOnly`, e o frontend não lê nem armazena a chave da sessão em Web
Storage. Em produção, use HTTPS e prefira manter frontend e backend no mesmo
domínio-base para compatibilidade com cookies.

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
  components/       Componentes compartilhados, incluindo áudio,
                    CharacterShowcase e ThreeScene
  img/              Retratos e imagens de referência locais
  contexts/         Estado compartilhado do cadastro
  pages/
    cadastro/       Cadastro com confirmação de e-mail
    inicio/         Sala social WebSocket
    login/          Login
    personagem/     Bênção aleatória de raça e classe
    vila/           Primeiro cenário 3D do jogo
  services/         Cliente HTTP da API
  App.tsx           Aplicação e componentes globais
  Router.tsx        Rotas
vite.config.ts      Configuração Vite e PWA
```
