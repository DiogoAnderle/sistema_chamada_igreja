  # Documentacao do Projeto - Sistema de Chamada Igreja

  ## Visao geral

  Este projeto e um sistema de chamada para ministerio infantil de igreja. Ele permite que professores facam login, cadastrem criancas, cadastrem outros professores e acionem uma chamada para avisar os responsaveis no painel de exibicao.

  O sistema e dividido em quatro partes:

  - `server`: API backend em Express, com banco SQLite via Prisma, autenticacao JWT e Socket.IO.
  - `web`: aplicacao web administrativa em React/Vite, usada pelos professores.
  - `panel`: painel de exibicao em React/Vite, que escuta chamadas em tempo real por Socket.IO.
  - `electron`: aplicativo Electron que abre o painel em janela dedicada/tela cheia quando uma chamada chega.

  ## Fluxo principal

  1. O professor acessa a tela de login no `web`.
  2. O `web` envia email e senha para `POST /auth/login`.
  3. O `server` valida o professor, gera um token JWT e retorna o nome do usuario.
  4. O token fica salvo no `localStorage` e passa a ser enviado no header `Authorization`.
  5. O professor cadastra/lista/remove criancas no home.
  6. Ao clicar em `Chamar`, o `web` envia `POST /chamada` com o `criancaId`.
  7. O `server` registra a chamada no banco e emite o evento `nova_chamada` via Socket.IO.
  8. O `panel` recebe `nova_chamada`, mostra a tela de alerta, toca audio e, se estiver dentro do Electron, pede para a janela abrir em tela cheia.
  9. Depois de alguns segundos, o painel volta ao estado de espera e o Electron esconde a janela.

  ## Estrutura de pastas

  ```text
  sistema_chamada_igreja/
    electron/
    panel/
    server/
    web/
  ```

  ## Backend: `server`

  O backend e uma API Node.js usando Express. Ele tambem sobe um servidor HTTP com Socket.IO para comunicacao em tempo real com o painel.

  ### `server/package.json`

  Define o pacote do backend e suas dependencias:

  - `express`: cria as rotas HTTP.
  - `cors`: libera acesso da API por outros hosts/origens.
  - `socket.io`: envia chamadas em tempo real para o painel.
  - `@prisma/client` e `prisma`: ORM e ferramentas de banco.
  - `sqlite3`: suporte ao banco SQLite.
  - `bcrypt`: gera e compara hashes de senha.
  - `jsonwebtoken`: cria e valida tokens JWT.

  O script `test` ainda e o padrao gerado pelo npm e nao executa testes reais.

  ### `server/package-lock.json`

  Arquivo gerado automaticamente pelo npm. Trava as versoes exatas das dependencias instaladas no backend.

  ### `server/seed.js`

  Script para criar um professor inicial no banco:

  - Nome: `Admin`
  - Email: `admin@igreja.com`
  - Senha original: `123456`

  A senha e salva com hash usando `bcrypt`.

  ### `server/src/index.js`

  Arquivo principal do backend.

  Responsabilidades:

  - Cria a aplicacao Express.
  - Habilita CORS.
  - Habilita leitura de JSON no corpo das requisicoes.
  - Cria um servidor HTTP.
  - Inicializa o Socket.IO.
  - Salva a instancia do Socket.IO em `app.set("io", io)` para as rotas poderem emitir eventos.
  - Registra as rotas:
    - `/auth`
    - `/criancas`
    - `/chamada`
    - `/professores`
  - Registra log quando um cliente Socket.IO conecta.
  - Inicia o servidor na porta `3000`, escutando em `0.0.0.0`.

  ### `server/src/prisma.js`

  Centraliza a criacao do `PrismaClient`.

  As rotas importam esse arquivo para acessar o banco sem criar varios clientes Prisma espalhados pelo sistema.

  ### `server/src/middleware/auth.js`

  Middleware de autenticacao.

  Responsabilidades:

  - Le o token JWT do header `Authorization`.
  - Se nao houver token, retorna HTTP `401`.
  - Valida o token usando o segredo `segredo`.
  - Se valido, coloca o id do professor em `req.userId`.
  - Se invalido, retorna HTTP `401`.

  Esse middleware protege rotas que exigem usuario logado.

  ### `server/src/routes/auth.js`

  Rotas de autenticacao.

  #### `POST /auth/login`

  Recebe:

  ```json
  {
    "email": "admin@igreja.com",
    "senha": "123456"
  }
  ```

  Fluxo:

  - Busca o professor pelo email.
  - Se nao encontrar, retorna `401`.
  - Compara a senha enviada com o hash salvo no banco.
  - Se a senha estiver incorreta, retorna `401`.
  - Gera um JWT com `{ id: user.id }`.
  - Retorna:

  ```json
  {
    "token": "jwt",
    "nome": "Admin"
  }
  ```

  ### `server/src/routes/crianca.js`

  Rotas protegidas por autenticacao para gerenciar criancas.

  O arquivo aplica `router.use(auth)`, entao todas as rotas exigem token.

  #### `GET /criancas`

  Lista todas as criancas cadastradas.

  #### `POST /criancas`

  Cria uma crianca.

  Recebe:

  ```json
  {
    "nome": "Nome da crianca"
  }
  ```

  #### `PUT /criancas/:id`

  Atualiza o nome de uma crianca.

  Recebe:

  ```json
  {
    "nome": "Novo nome"
  }
  ```

  #### `DELETE /criancas/:id`

  Remove uma crianca pelo id.

  Como o relacionamento com chamadas usa `onDelete: Cascade`, as chamadas relacionadas tambem sao removidas.

  ### `server/src/routes/chamada.js`

  Rota protegida por autenticacao para registrar uma chamada.

  #### `POST /chamada`

  Recebe:

  ```json
  {
    "criancaId": 1
  }
  ```

  Fluxo:

  - Cria uma chamada no banco.
  - Usa `req.userId` como `professorId`.
  - Inclui os dados da crianca na resposta.
  - Recupera o Socket.IO com `req.app.get("io")`.
  - Emite o evento `nova_chamada` com:

  ```json
  {
    "nome": "Nome da crianca"
  }
  ```

  - Retorna a chamada criada.

  ### `server/src/routes/professores.js`

  Rotas protegidas por autenticacao para gerenciar professores.

  O arquivo aplica `router.use(auth)`, entao todas as rotas exigem token.

  #### `GET /professores`

  Lista professores.

  Retorna somente:

  - `id`
  - `nome`
  - `email`

  A senha nao e retornada.

  #### `POST /professores`

  Cria um professor.

  Recebe:

  ```json
  {
    "nome": "Professor",
    "email": "professor@igreja.com",
    "senha": "123456"
  }
  ```

  Valida se todos os campos foram preenchidos, gera hash da senha e salva o usuario.

  #### `PUT /professores/:id`

  Atualiza um professor.

  Recebe:

  ```json
  {
    "nome": "Novo nome",
    "email": "novo@email.com",
    "senha": "nova senha opcional"
  }
  ```

  Se `senha` for enviada, gera um novo hash. Se nao for enviada, mantem a senha anterior.

  #### `DELETE /professores/:id`

  Remove um professor.

  Existe uma protecao para impedir que o professor logado exclua o proprio usuario.

  ## Banco de dados: Prisma e SQLite

  ### `server/prisma/schema.prisma`

  Define o banco SQLite e os modelos do sistema.

  #### `Professor`

  Representa um usuario professor.

  Campos:

  - `id`: identificador numerico automatico.
  - `nome`: nome do professor.
  - `email`: email unico.
  - `senha`: senha com hash.
  - `createdAt`: data de criacao.
  - `chamadas`: relacao com chamadas feitas por esse professor.

  #### `Crianca`

  Representa uma crianca cadastrada.

  Campos:

  - `id`: identificador numerico automatico.
  - `nome`: nome da crianca.
  - `createdAt`: data de criacao.
  - `chamadas`: relacao com chamadas dessa crianca.

  #### `Chamada`

  Representa uma chamada feita por um professor para uma crianca.

  Campos:

  - `id`: identificador numerico automatico.
  - `createdAt`: data da chamada.
  - `criancaId`: id da crianca chamada.
  - `professorId`: id do professor que fez a chamada.
  - `crianca`: relacao com `Crianca`.
  - `professor`: relacao com `Professor`.

  As relacoes usam `onDelete: Cascade`, entao remover uma crianca ou professor remove as chamadas relacionadas.

  ### `server/prisma/migrations/migration_lock.toml`

  Arquivo de controle do Prisma indicando que o provedor de banco usado nas migrations e `sqlite`.

  ### `server/prisma/migrations/20260404234729_init/migration.sql`

  Migration inicial.

  Criava as tabelas:

  - `Professor`
  - `Crianca`
  - `Chamada`

  Essa primeira versao ainda tinha uma estrutura diferente, com `Crianca.sala` e `Chamada.nome`.

  ### `server/prisma/migrations/20260407003723_relacoes/migration.sql`

  Migration que ajustou o banco para trabalhar com relacoes.

  Mudancas principais:

  - Removeu `Chamada.nome`.
  - Adicionou `Chamada.criancaId`.
  - Adicionou `Chamada.professorId`.
  - Adicionou `Professor.email`.
  - Adicionou `createdAt` em `Professor` e `Crianca`.
  - Criou indice unico para `Professor.email`.
  - Criou chaves estrangeiras entre chamadas, criancas e professores.

  ### `server/prisma/migrations/20260408100847_cascade_chamada/migration.sql`

  Migration que ajustou as relacoes para exclusao em cascata.

  Mudancas principais:

  - Removeu `Crianca.sala`.
  - Alterou as foreign keys de `Chamada` para `ON DELETE CASCADE`.

  ## Frontend administrativo: `web`

  O `web` e a aplicacao usada pelos professores. Foi criada com React, Vite, React Router, Axios, Tailwind CSS e suporte PWA.

  ### `web/package.json`

  Define dependencias e scripts do frontend administrativo.

  Scripts:

  - `npm run dev`: inicia o Vite em desenvolvimento.
  - `npm run build`: gera build de producao.
  - `npm run lint`: executa ESLint.
  - `npm run preview`: serve o build localmente.

  Dependencias principais:

  - `react` e `react-dom`: interface.
  - `react-router-dom`: rotas da aplicacao.
  - `axios`: chamadas HTTP para a API.
  - `vite-plugin-pwa`: configuracao de PWA.
  - `tailwindcss`, `postcss`, `autoprefixer`: estilos.

  ### `web/package-lock.json`

  Arquivo gerado automaticamente pelo npm. Trava as versoes exatas das dependencias instaladas no frontend `web`.

  ### `web/index.html`

  HTML base carregado pelo Vite.

  Contem:

  - `div#root`, onde o React monta a aplicacao.
  - Script `/src/main.jsx`.
  - Favicon `/favicon.svg`.

  ### `web/vite.config.js`

  Configuracao do Vite para o `web`.

  Responsabilidades:

  - Ativa o plugin React.
  - Configura o PWA com:
    - nome do app;
    - descricao;
    - cores;
    - modo `standalone`;
    - orientacao `portrait`;
    - `start_url` em `/home`;
    - icones de 192px e 512px.
  - Configura o servidor de desenvolvimento:
    - `host: true`
    - porta `5173`

  ### `web/tailwind.config.js`

  Configura o Tailwind CSS para procurar classes em:

  - `web/index.html`
  - arquivos `.js` e `.jsx` dentro de `web/src`

  ### `web/postcss.config.cjs`

  Configura PostCSS com:

  - `tailwindcss`
  - `autoprefixer`

  ### `web/eslint.config.js`

  Configura o ESLint do frontend.

  Inclui:

  - regras recomendadas de JavaScript;
  - regras de React Hooks;
  - regras de React Refresh para Vite;
  - globais de browser;
  - regra `no-unused-vars`.

  ### `web/README.md`

  README original do template React + Vite.

  Explica o template base, HMR, plugins oficiais e sugestoes para expandir a configuracao do ESLint.

  ### `web/src/main.jsx`

  Ponto de entrada do React no `web`.

  Responsabilidades:

  - Importa React e ReactDOM.
  - Importa o `RouterProvider`.
  - Importa o roteador definido em `router.jsx`.
  - Importa os estilos globais `index.css`.
  - Registra o Service Worker do PWA com `registerSW({ immediate: true })`.
  - Monta a aplicacao em `#root`.

  ### `web/src/router.jsx`

  Define as rotas da aplicacao administrativa.

  Rotas:

  - `/`: redireciona para `/home`.
  - `/login`: tela de login.
  - `/home`: pagina protegida pelo `PrivateRoute`.
  - `/professores`: pagina protegida pelo `PrivateRoute`.

  As rotas protegidas ficam dentro de `App`, que renderiza o layout principal e o `Outlet`.

  ### `web/src/App.jsx`

  Componente principal das paginas autenticadas.

  Responsabilidades:

  - Mostra barra superior com o nome do sistema.
  - Mostra saudacao com o nome salvo no `localStorage`.
  - Exibe botoes de navegacao para:
    - Home
    - Professores
    - Sair
  - Implementa logout limpando o `localStorage` e navegando para `/login`.
  - Renderiza a pagina filha por meio do `Outlet`.

  ### `web/src/App.css`

  Arquivo de CSS herdado do template Vite.

  No estado atual, ele contem estilos de exemplo para elementos como:

  - `.counter`
  - `.hero`
  - `#center`
  - `#next-steps`
  - `#spacer`
  - `.ticks`

  O arquivo nao esta importado em `main.jsx` e nao parece participar da interface atual do sistema administrativo.

  ### `web/src/index.css`

  Estilos globais do `web`.

  Responsabilidades:

  - Importa as camadas do Tailwind:
    - `@tailwind base`
    - `@tailwind components`
    - `@tailwind utilities`
  - Define estilo base do `body`.
  - Cria classes utilitarias usando `@apply`:
    - `.card`
    - `.btn`
    - `.btn-primary`
    - `.btn-success`
    - `.btn-danger`
    - `.btn-secondary`
    - `.input`

  ### `web/src/services/api.js`

  Centraliza a comunicacao HTTP com o backend.

  Responsabilidades:

  - Cria uma instancia Axios com `baseURL: "http://192.168.0.124:3000"`.
  - Adiciona interceptor de request.
  - Busca o token no `localStorage`.
  - Se houver token, envia no header `Authorization`.

  Esse arquivo e usado pelas paginas autenticadas para acessar a API.

  ### `web/src/pages/Login.jsx`

  Tela de login do professor.

  Responsabilidades:

  - Controla campos `email` e `senha`.
  - Se ja existir token no `localStorage`, redireciona para `/home`.
  - Envia login para `POST /auth/login`.
  - Salva `token` e `nome` no `localStorage`.
  - Redireciona para `/home` apos login.
  - Mostra mensagem de erro se email ou senha forem invalidos.

  ### `web/src/pages/Home.jsx`

  Tela principal para gerenciar criancas e acionar chamadas.

  Responsabilidades:

  - Lista criancas vindas de `GET /criancas`.
  - Permite cadastrar crianca com `POST /criancas`.
  - Permite excluir crianca com `DELETE /criancas/:id`.
  - Abre modal de confirmacao antes da exclusao.
  - Mostra toast de sucesso ou erro.
  - Aciona uma chamada com `POST /chamada`, enviando `criancaId`.

  Observacao: existe o estado `sala`, mas o modelo atual `Crianca` nao possui mais campo `sala`. Por isso, essa informacao aparece como vazia/indefinida na interface atual.

  ### `web/src/pages/Professores.jsx`

  Tela de gerenciamento de professores.

  Responsabilidades:

  - Lista professores vindos de `GET /professores`.
  - Abre modal para criar professor.
  - Abre modal para editar professor.
  - Cria professor com `POST /professores`.
  - Atualiza professor com `PUT /professores/:id`.
  - Exclui professor com `DELETE /professores/:id`.
  - Mostra toast de sucesso ou erro.
  - Usa layout responsivo:
    - cards no mobile;
    - tabela no desktop.

  Observacao: no botao `Excluir` da tabela desktop, o codigo chama `deletar(p.id)`, mas nao existe funcao `deletar` definida nesse arquivo. No mobile, a exclusao usa corretamente `abrirConfirmacao(p.id)`.

  ### `web/src/pages/Crianças.jsx`

  Pagina de painel de chamadas dentro do `web`.

  Responsabilidades:

  - Lista criancas.
  - Permite chamar uma crianca.

  No roteador atual, essa pagina nao esta registrada em `web/src/router.jsx`. O painel principal em uso parece ser o projeto separado `panel`.

  ### `web/src/components/PrivateRoute.jsx`

  Componente de protecao de rotas.

  Responsabilidades:

  - Verifica se existe `token` no `localStorage`.
  - Se nao existir, redireciona para `/login`.
  - Se existir, renderiza os filhos.

  ### `web/src/components/ConfirmModal.jsx`

  Modal reutilizavel de confirmacao.

  Props:

  - `open`: controla se o modal aparece.
  - `onClose`: funcao chamada ao cancelar.
  - `onConfirm`: funcao chamada ao confirmar.
  - `text`: texto exibido no corpo do modal.

  Quando `open` e falso, retorna `null`.

  ### `web/src/components/Toast.jsx`

  Componente de notificacao temporaria.

  Responsabilidades:

  - Exibe uma mensagem na tela.
  - Usa cor conforme o tipo:
    - `success`: verde.
    - `error`: vermelho.
  - Fecha automaticamente depois de 3 segundos chamando `onClose`.

  ### `web/src/components/Layout.jsx`

  Layout alternativo com sidebar responsiva.

  Responsabilidades:

  - Cria uma estrutura com menu lateral.
  - Permite abrir/fechar sidebar no mobile.
  - Renderiza links para Home e Professores.
  - Renderiza conteudo via `Outlet`.

  No roteador atual, esse componente nao esta sendo usado. O layout ativo esta em `App.jsx`.

  ### `web/src/components/Header.jsx`

  Header alternativo.

  Responsabilidades:

  - Mostra titulo `Crianças`.
  - Mostra saudacao com nome do usuario.
  - Implementa botao `Sair`, limpando `localStorage` e redirecionando para `/login`.

  No layout atual, essa funcao ja esta dentro de `App.jsx`, entao este componente nao parece estar em uso.

  ### `web/src/components/Sidebar.jsx`

  Sidebar alternativa.

  Responsabilidades:

  - Mostra titulo `Igreja SaaS`.
  - Renderiza links para Home e Professores.
  - Destaca o item ativo usando `useLocation`.

  No layout atual, essa sidebar nao parece estar em uso.

  ### `web/src/assets/react.svg`

  Logo SVG do React herdado do template Vite.

  Nao parece estar em uso na interface atual.

  ### `web/src/assets/vite.svg`

  Logo SVG do Vite herdado do template.

  Nao parece estar em uso na interface atual.

  ### `web/src/assets/hero.png`

  Imagem dentro dos assets do `web`.

  Nao foi encontrada importacao dessa imagem nos arquivos lidos, entao ela parece estar sem uso no estado atual.

  ### `web/public/favicon.svg`

  Icone SVG publico usado como favicon no `index.html`.

  ### `web/public/icons.svg`

  Arquivo SVG publico de icones.

  Pode ser acessado diretamente pelo navegador, mas nao foi encontrada referencia direta nos componentes lidos.

  ### `web/public/icon-192.png`

  Icone de 192x192 usado no manifesto PWA.

  ### `web/public/icon-512.png`

  Icone de 512x512 usado no manifesto PWA.

  ## Crianças de chamadas: `panel`

  O `panel` e uma aplicacao React separada, criada para ficar aguardando eventos de chamada em tempo real.

  ### `panel/package.json`

  Define dependencias e scripts do painel.

  Scripts:

  - `npm run dev`: inicia o Vite do painel.
  - `npm run build`: gera build de producao.
  - `npm run lint`: executa ESLint.
  - `npm run preview`: serve o build localmente.

  Dependencias principais:

  - `react` e `react-dom`: interface.
  - `socket.io-client`: conexao em tempo real com o backend.

  ### `panel/package-lock.json`

  Arquivo gerado automaticamente pelo npm. Trava as versoes exatas das dependencias instaladas no painel.

  ### `panel/index.html`

  HTML base do painel.

  Contem:

  - `div#root`, onde o React monta a aplicacao.
  - Script `/src/main.jsx`.
  - Favicon `/favicon.svg`.

  ### `panel/vite.config.js`

  Configuracao do Vite para o painel.

  Responsabilidades:

  - Ativa plugin React.
  - Configura servidor de desenvolvimento:
    - `host: true`
    - porta `5174`
    - `strictPort: true`

  ### `panel/eslint.config.js`

  Configura o ESLint do painel com regras semelhantes ao `web`:

  - JavaScript recomendado.
  - React Hooks.
  - React Refresh.
  - Globais de browser.
  - `no-unused-vars`.

  ### `panel/README.md`

  README original do template React + Vite.

  ### `panel/src/main.jsx`

  Ponto de entrada do painel.

  Responsabilidades:

  - Importa React StrictMode.
  - Monta `App` em `#root`.
  - Importa `index.css`.

  ### `panel/src/App.jsx`

  Componente principal do painel de chamadas.

  Responsabilidades:

  - Conecta ao backend Socket.IO em `http://192.168.0.124:3000`.
  - Escuta o evento `nova_chamada`.
  - Quando recebe uma chamada:
    - salva os dados no estado `chamada`;
    - chama `window.electronAPI.abrirTela()` se estiver rodando no Electron;
    - toca `/alert.mp3`;
    - mostra a tela de alerta por 10 segundos;
    - limpa a chamada;
    - chama `window.electronAPI.fecharTela()` se disponivel.
  - Quando nao ha chamada, mostra a tela preta `Aguardando chamadas...`.
  - Quando ha chamada, mostra tela vermelha com:
    - `ATENCAO`;
    - nome da crianca;
    - mensagem para comparecer ao ministerio.

  Observacao: o componente exibe `chamada.sala`, mas o backend atualmente emite apenas `{ nome }` e o modelo `Crianca` nao possui mais `sala`.

  ### `panel/src/index.css`

  Estilos globais herdados do template.

  Define variaveis CSS, tipografia, cores, estilos de raiz e estilos para modo claro/escuro.

  Como `App.jsx` usa bastante estilo inline, parte desse CSS nao influencia a tela principal atual.

  ### `panel/src/App.css`

  Arquivo de CSS herdado do template Vite.

  Contem estilos de exemplo como `.counter`, `.hero`, `#center`, `#next-steps`, `#spacer` e `.ticks`.

  No estado atual, nao foi encontrada importacao desse arquivo em `panel/src/main.jsx` ou `panel/src/App.jsx`.

  ### `panel/src/assets/react.svg`

  Logo SVG do React herdado do template.

  Nao parece estar em uso na interface atual.

  ### `panel/src/assets/vite.svg`

  Logo SVG do Vite herdado do template.

  Nao parece estar em uso na interface atual.

  ### `panel/src/assets/hero.png`

  Imagem dentro dos assets do painel.

  Nao foi encontrada importacao dessa imagem nos arquivos lidos.

  ### `panel/public/favicon.svg`

  Icone SVG publico usado como favicon no `index.html`.

  ### `panel/public/icons.svg`

  Arquivo SVG publico de icones.

  Nao foi encontrada referencia direta nos componentes lidos.

  ## Aplicativo desktop: `electron`

  O Electron envolve o painel em uma janela desktop. Ele permite que o painel abra em primeiro plano/tela cheia quando uma chamada chega.

  ### `electron/package.json`

  Define o aplicativo Electron.

  Campos principais:

  - `name`: `painel-igreja`
  - `main`: `main.js`
  - script `start`: executa `electron .`

  ### `electron/package-lock.json`

  Arquivo gerado automaticamente pelo npm. Trava as versoes exatas das dependencias instaladas no Electron.

  ### `electron/main.js`

  Processo principal do Electron.

  Responsabilidades:

  - Cria uma `BrowserWindow`.
  - Usa `preload.js` como preload seguro.
  - Carrega o painel em `http://192.168.0.124:5174`.
  - Registra handler IPC `abrir-tela`.
  - Registra handler IPC `fechar-tela`.

  #### Handler `abrir-tela`

  Quando chamado pelo painel:

  - Restaura a janela se estiver minimizada.
  - Mostra a janela.
  - Coloca a janela visivel em todos os workspaces.
  - Ativa `alwaysOnTop`.
  - Coloca em tela cheia.
  - Forca foco na janela.
  - Reaplica `alwaysOnTop` apos 200ms.

  #### Handler `fechar-tela`

  Quando chamado pelo painel:

  - Sai da tela cheia.
  - Esconde a janela.

  ### `electron/preload.js`

  Script de preload do Electron.

  Responsabilidades:

  - Usa `contextBridge` para expor uma API segura no `window`.
  - Expoe:
    - `window.electronAPI.abrirTela()`
    - `window.electronAPI.fecharTela()`
  - Essas funcoes chamam IPC para o processo principal.

  ## Arquivos publicos e assets

  ### Favicons

  - `web/public/favicon.svg`
  - `panel/public/favicon.svg`

  Usados pelos respectivos `index.html`.

  ### Icones PWA

  - `web/public/icon-192.png`
  - `web/public/icon-512.png`

  Usados no manifesto PWA configurado em `web/vite.config.js`.

  ### Arquivos SVG de icones

  - `web/public/icons.svg`
  - `panel/public/icons.svg`

  Arquivos publicos que podem conter colecoes de icones, embora nao haja referencia direta nos componentes lidos.

  ### Assets do template

  - `web/src/assets/react.svg`
  - `web/src/assets/vite.svg`
  - `web/src/assets/hero.png`
  - `panel/src/assets/react.svg`
  - `panel/src/assets/vite.svg`
  - `panel/src/assets/hero.png`

  Parecem ser arquivos herdados do template inicial ou assets ainda nao conectados a interface atual.

  ## Rotas da API

  | Metodo | Rota | Protegida | Descricao |
  | --- | --- | --- | --- |
  | `POST` | `/auth/login` | Nao | Autentica professor e retorna token |
  | `GET` | `/criancas` | Sim | Lista criancas |
  | `POST` | `/criancas` | Sim | Cria crianca |
  | `PUT` | `/criancas/:id` | Sim | Atualiza crianca |
  | `DELETE` | `/criancas/:id` | Sim | Remove crianca |
  | `POST` | `/chamada` | Sim | Registra chamada e emite evento Socket.IO |
  | `GET` | `/professores` | Sim | Lista professores |
  | `POST` | `/professores` | Sim | Cria professor |
  | `PUT` | `/professores/:id` | Sim | Atualiza professor |
  | `DELETE` | `/professores/:id` | Sim | Remove professor |

  ## Evento Socket.IO

  ### `nova_chamada`

  Emitido pelo backend quando uma chamada e criada.

  Payload atual:

  ```json
  {
    "nome": "Nome da crianca"
  }
  ```

  Consumido por:

  - `panel/src/App.jsx`

  ## Configuracoes de rede atuais

  O projeto usa IP fixo local em alguns pontos:

  - API no `web`: `http://192.168.0.124:3000`
  - API no `Login.jsx`: `http://192.168.0.124:3000`
  - Socket.IO no `panel`: `http://192.168.0.124:3000`
  - URL carregada pelo Electron: `http://192.168.0.124:5174`

  Se o computador mudar de IP, esses valores precisam ser atualizados ou substituidos por variaveis de ambiente.

  ## Como executar em desenvolvimento

  ### Backend

  ```bash
  cd server
  npm install
  npx prisma migrate dev
  node seed.js
  node src/index.js
  ```

  O backend roda na porta `3000`.

  ### Web administrativo

  ```bash
  cd web
  npm install
  npm run dev
  ```

  O `web` roda na porta `5173`.

  ### Crianças

  ```bash
  cd panel
  npm install
  npm run dev
  ```

  O `panel` roda na porta `5174`.

  ### Electron

  Com o painel rodando:

  ```bash
  cd electron
  npm install
  npm start
  ```

  O Electron abre a URL configurada em `electron/main.js`.

  ## Pontos de atencao identificados

  - O arquivo `Index.md` nao existia no diretorio raiz antes desta documentacao.
  - O frontend exibe `c.sala` em alguns lugares, mas o modelo atual `Crianca` nao possui mais `sala`.
  - O painel espera `chamada.sala`, mas o backend emite somente `nome`.
  - Em `web/src/pages/Professores.jsx`, o botao de excluir no desktop chama `deletar(p.id)`, mas essa funcao nao existe.
  - Alguns arquivos parecem sobras do template Vite ou componentes alternativos nao conectados ao roteador atual.
  - O segredo JWT esta fixo como `"segredo"` no codigo.
  - O IP do servidor esta fixo no frontend, no painel e no Electron.

