# StreamFlix — Catálogo de Filmes

Este é o StreamFlix, um catálogo de filmes que desenvolvi com o visual
inspirado em plataformas de streaming como Netflix e Prime Video.

A ideia surgiu como projeto de estudo em JavaScript, consumo de APIs e
front-end, e acabou virando algo que gosto de mostrar no meu portfólio: além
de buscar e filtrar filmes, o site tem banner de destaque, fileiras
horizontais por categoria e gênero, favoritos salvos localmente e uma tela
de detalhes bem completa — tudo isso sem nenhum framework, apenas HTML, CSS
e JavaScript puro.

## Demonstração

Acesse o site publicado: https://livia0506207os-netizen.github.io/StreamFlix---Cat-logo-de-Filmes/

## Funcionalidades

- Buscar filmes por título, com resultados em tempo real
- Navegar por gênero através de pílulas de filtro rápido
- Banner de destaque na home, com imagem grande, sinopse e botões de ação
- Fileiras horizontais — Populares, Novos lançamentos, Mais bem avaliados e por gênero
- Ao passar o mouse sobre um filme, exibição de nota, gênero e botão de favoritar
- Detalhes completos de qualquer filme em um modal: pôster grande, sinopse, elenco e avaliação
- Favoritar filmes com um clique no coração, salvo no navegador via localStorage
- Aba dedicada de favoritos, reunindo tudo que foi salvo

## Tecnologias utilizadas

- HTML5 semântico
- CSS3 puro — variáveis CSS, grid, flexbox, animações e responsividade, sem frameworks
- JavaScript (ES6+) puro — fetch, manipulação de DOM, localStorage
- The Movie Database (TMDb) API como fonte dos dados de filmes: https://www.themoviedb.org/documentation/api

## Estrutura do projeto

```
StreamFlix---Cat-logo-de-Filmes/
├── index.html      → estrutura da página (banner, fileiras, modal)
├── style.css        → visual: tema escuro, hover effects, responsividade
├── script.js         → lógica: busca, filtros, favoritos, chamadas à API
└── README.md
```

## O que aprendi construindo este projeto

- Consumir uma API REST pública com fetch e organizar as chamadas em funções reutilizáveis
- Persistir dados no navegador com localStorage, sem necessidade de backend
- Criar um layout responsivo com fileiras de scroll horizontal, hover effects e um modal acessível
- Definir tokens de design (cores, tipografia, espaçamento) para manter o CSS organizado e consistente

## Próximos passos

- Paginação infinita nas fileiras horizontais
- Página dedicada de detalhes, com URL própria para cada filme
- Modo "continuar assistindo" simulando progresso salvo localmente
- Deploy com domínio próprio

---

Este produto usa a API do TMDb mas não é endossado ou certificado pelo TMDb.
