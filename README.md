# 🎬 StreamFlix — Catálogo de Filmes (visual estilo streaming)

Catálogo de filmes construído com **HTML, CSS e JavaScript puro**, consumindo a
API pública do [The Movie Database (TMDb)](https://www.themoviedb.org/).

## Funcionalidades

- 🔎 **Pesquisar filmes** por título
- 🎭 **Filtrar por gênero** (ação, comédia, drama, etc.)
- 📄 **Ver detalhes** em modal: sinopse, elenco, avaliação e pôster
- ⭐ **Favoritar filmes**, salvos no `localStorage` do navegador
- 📱 Interface responsiva, do celular ao desktop

## Estrutura do projeto

```
catalogo-filmes/
├── index.html      # estrutura da página
├── style.css        # estilos (tema "marquise de cinema")
├── script.js         # lógica: fetch, busca, filtros, favoritos, modal
└── README.md
```

---

## 1. Obtenha uma API Key gratuita do TMDb

O site consome a API do TMDb, então você precisa de uma chave gratuita:

1. Crie uma conta em https://www.themoviedb.org/signup
2. Confirme o e-mail e faça login
3. Acesse **Configurações da conta → API** (ou diretamente
   https://www.themoviedb.org/settings/api)
4. Solicite uma **API Key** do tipo "Developer" (uso não comercial) —
   preencha o formulário simples que aparece
5. Copie a **API Key (v3 auth)** gerada

Abra o arquivo `script.js` e cole sua chave na constante no topo do arquivo:

```js
const CONFIG = {
  API_KEY: "SUA_API_KEY_AQUI", // 👈 substitua por sua chave
  ...
};
```

> ⚠️ Isso é aceitável para um projeto de estudo/portfólio rodando localmente.
> Para produção, o ideal é esconder a chave atrás de um backend próprio, já
> que qualquer chave colocada no JavaScript do front-end fica visível a
> quem inspecionar o código do navegador.

---

## 2. Como rodar o projeto localmente

Como o projeto usa `fetch` para chamar uma API externa, alguns navegadores
bloqueiam requisições feitas diretamente do protocolo `file://`. Por isso, o
mais seguro é servir os arquivos por um pequeno servidor local. Escolha uma
das opções abaixo:

### Opção A — VS Code + extensão "Live Server" (mais simples)
1. Abra a pasta `catalogo-filmes` no VS Code
2. Instale a extensão **Live Server**
3. Clique com o botão direito em `index.html` → **Open with Live Server**
4. O navegador abrirá automaticamente em algo como `http://127.0.0.1:5500`

### Opção B — Python (já vem instalado na maioria dos sistemas)
```bash
cd catalogo-filmes
python3 -m http.server 8000
```
Depois acesse **http://localhost:8000** no navegador.

### Opção C — Node.js
```bash
cd catalogo-filmes
npx serve .
```
E acesse o endereço que aparecer no terminal (geralmente `http://localhost:3000`).

---

## 3. Como o código está organizado (script.js)

| Seção                     | Responsabilidade                                              |
|---------------------------|-----------------------------------------------------------------|
| `CONFIG`                  | Chave de API, URLs base e idioma                                |
| `state`                   | Estado atual da aplicação (busca, gênero, página, favoritos)    |
| `fetchGenres()`           | Busca a lista de gêneros na API                                 |
| `fetchMovies()`           | Busca filmes por texto (`/search/movie`) ou descoberta por gênero (`/discover/movie`) |
| `fetchMovieDetails()`     | Busca detalhes + elenco de um filme específico                  |
| `loadFavorites()` / `persistFavorites()` | Leitura e gravação dos favoritos no `localStorage` |
| `toggleFavorite()`        | Adiciona/remove um filme dos favoritos                          |
| `renderGenres()`          | Desenha os botões de filtro de gênero                           |
| `createMovieCard()` / `renderMoviesGrid()` | Monta os cards de filme na grade         |
| `loadMovies()`            | Orquestra busca + filtro + paginação                            |
| `openMovieDetails()` / `renderMovieDetailsHtml()` | Abre e preenche o modal de detalhes |
| `init()`                  | Liga os eventos e inicia a aplicação                            |

---

## 4. Publicando o projeto no GitHub

Siga o passo a passo abaixo no terminal, dentro da pasta `catalogo-filmes`.

### 4.1 Inicializar um repositório Git

```bash
git init
```

Isso cria uma pasta oculta `.git` que passa a rastrear as mudanças do projeto.

### 4.2 Criar um `.gitignore` (opcional, mas recomendado)

```bash
echo "node_modules/
.DS_Store" > .gitignore
```

### 4.3 Adicionar os arquivos e fazer o primeiro commit

```bash
git add .
git commit -m "Primeiro commit: catálogo de filmes com HTML, CSS e JS"
```

### 4.4 Criar o repositório no GitHub

1. Acesse https://github.com e faça login
2. Clique no botão **+** no canto superior direito → **New repository**
3. Dê um nome, por exemplo `catalogo-filmes`
4. Deixe **"Add a README"** desmarcado (já temos um localmente)
5. Clique em **Create repository**
6. O GitHub mostrará a URL do repositório, algo como:
   `https://github.com/SEU_USUARIO/catalogo-filmes.git`

### 4.5 Conectar seu repositório local ao GitHub e enviar o código

```bash
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/catalogo-filmes.git
git push -u origin main
```

Pronto! Atualize a página do repositório no GitHub e seus arquivos estarão lá.

### 4.6 Próximos commits (sempre que alterar o código)

```bash
git add .
git commit -m "Descreva a alteração feita"
git push
```

### 4.7 (Opcional) Publicar com GitHub Pages

Para ver o site funcionando online, sem precisar de servidor próprio:

1. No repositório do GitHub, vá em **Settings → Pages**
2. Em **Source**, selecione a branch `main` e a pasta `/root`
3. Salve — em alguns minutos o site estará disponível em
   `https://SEU_USUARIO.github.io/catalogo-filmes/`

---

## Créditos

Este produto usa a API do TMDb mas não é endossado ou certificado pelo TMDb.

---

## 5. Atualização de visual — versão "streaming" (StreamFlix)

Esta versão substitui o layout anterior por um visual inspirado em serviços
de streaming: banner de destaque, fileiras horizontais por categoria/gênero,
hover effects nos cards e paleta escura com detalhes em vermelho/azul.

### 5.1 Integrar o CSS ao projeto

O `style.css` já está referenciado no `<head>` do `index.html` através da tag:

```html
<link rel="stylesheet" href="style.css" />
```

Não é necessário nenhum passo extra — **os três arquivos (`index.html`,
`style.css`, `script.js`) precisam ficar sempre na mesma pasta**, pois o
caminho usado no `link` e no `script` é relativo (`href="style.css"`,
`src="script.js"`). Se você mover algum arquivo para uma subpasta, ajuste o
caminho correspondente.

Caso queira usar esse `style.css` em outra página, basta repetir a mesma tag
`<link>` no `<head>` dela, apontando para o caminho correto do arquivo.

### 5.2 Testar o novo design localmente

1. Confirme que sua API Key ainda está preenchida em `script.js` (constante `CONFIG.API_KEY`)
2. Sirva o projeto com uma das opções já usadas antes:
   - **Live Server** (VS Code): botão direito em `index.html` → *Open with Live Server*
   - **Python**: `python3 -m http.server 8000` e acesse `http://localhost:8000`
   - **Node**: `npx serve .`
3. Verifique no navegador:
   - O banner de destaque carrega com imagem, título, sinopse e botões
   - As fileiras horizontais ("Populares", "Novos lançamentos", "Por gênero" etc.) rolam ao arrastar ou usando as setas que aparecem ao passar o mouse
   - Passar o mouse sobre um card mostra nota, gênero e botão de favoritar
   - Clicar em um card abre o modal com pôster grande, sinopse, elenco e avaliação
   - O coração ♡ muda para ♥ (vermelho) ao favoritar, tanto no card quanto no banner e no modal
   - A aba **Favoritos** no topo mostra os filmes salvos
   - Redimensione a janela (ou abra o DevTools em modo responsivo) para conferir o comportamento em mobile

### 5.3 Fazer commit das alterações no Git

Dentro da pasta do projeto (onde já existe o repositório Git iniciado
anteriormente com `git init`):

```bash
git add .
git commit -m "Atualiza visual do projeto para tema estilo streaming"
```

Se esta for a primeira vez configurando o Git nesta máquina, defina antes:

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
```

### 5.4 Atualizar o repositório no GitHub

Como o repositório remoto já foi conectado anteriormente (`git remote add origin ...`),
basta enviar as mudanças:

```bash
git push
```

Se for a primeira vez enviando a partir desta cópia local, use:

```bash
git push -u origin main
```

Depois é só atualizar a página do repositório no GitHub (ou a URL do GitHub
Pages, se você o configurou) para ver o novo visual publicado.
