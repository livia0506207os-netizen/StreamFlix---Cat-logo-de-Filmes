/* =============================================================
   STREAMFLIX — script.js
   Consome a API do TMDb para montar banner de destaque, fileiras
   por categoria/gênero, busca, favoritos e modal de detalhes.
   ============================================================= */

/* ---------------------------------------------------------
   1. CONFIGURAÇÃO
   --------------------------------------------------------- */
const CONFIG = {
  API_KEY: "a957e27152efae9dcece1112e5fce0ba", // 👈 cole sua chave do TMDb aqui
  BASE_URL: "https://api.themoviedb.org/3",
  IMG_POSTER: "https://image.tmdb.org/t/p/w500",
  IMG_BACKDROP: "https://image.tmdb.org/t/p/w1280",
  LANGUAGE: "pt-BR",
};

const FALLBACK_POSTER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='500' height='750'>
       <rect width='100%' height='100%' fill='#181818'/>
       <text x='50%' y='50%' fill='#737373' font-size='24' font-family='sans-serif' text-anchor='middle'>Sem pôster</text>
     </svg>`
  );

// Gêneros usados para montar fileiras dedicadas na home
const FEATURED_GENRES = [
  { id: 28, name: "Ação" },
  { id: 35, name: "Comédia" },
  { id: 27, name: "Terror" },
  { id: 878, name: "Ficção Científica" },
];

/* ---------------------------------------------------------
   2. ESTADO
   --------------------------------------------------------- */
const state = {
  genres: [],
  genresMap: new Map(),
  favorites: loadFavorites(),
  currentView: "home", // home | search | favorites
  search: { query: "", page: 1, totalPages: 1 },
};

/* ---------------------------------------------------------
   3. DOM
   --------------------------------------------------------- */
const el = {
  topbar: document.getElementById("topbar"),
  navLinks: document.querySelectorAll(".nav-link"),
  searchForm: document.getElementById("search-form"),
  searchInput: document.getElementById("search-input"),

  hero: document.getElementById("hero"),
  heroTitle: document.getElementById("hero-title"),
  heroMeta: document.getElementById("hero-meta"),
  heroOverview: document.getElementById("hero-overview"),
  heroWatchBtn: document.getElementById("hero-watch"),
  heroFavBtn: document.getElementById("hero-fav"),
  heroFavIcon: document.getElementById("hero-fav-icon"),

  rowsView: document.getElementById("rows-view"),
  rowsContainer: document.getElementById("rows-container"),
  genrePills: document.getElementById("genre-pills"),

  searchView: document.getElementById("search-view"),
  searchViewTitle: document.getElementById("search-view-title"),
  searchStatus: document.getElementById("search-status"),
  searchGrid: document.getElementById("search-grid"),
  clearSearchBtn: document.getElementById("clear-search"),
  loadMoreBtn: document.getElementById("load-more"),

  favoritesView: document.getElementById("favorites-view"),
  favoritesGrid: document.getElementById("favorites-grid"),

  modalOverlay: document.getElementById("modal-overlay"),
  modalBody: document.getElementById("modal-body"),
  modalClose: document.getElementById("modal-close"),

  cardTemplate: document.getElementById("movie-card-template"),
  rowTemplate: document.getElementById("row-template"),
};

let heroMovie = null; // filme atualmente exibido no banner

/* ---------------------------------------------------------
   4. API (fetch)
   --------------------------------------------------------- */
function buildUrl(path, params = {}) {
  const url = new URL(CONFIG.BASE_URL + path);
  url.searchParams.set("api_key", CONFIG.API_KEY);
  url.searchParams.set("language", CONFIG.LANGUAGE);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  });
  return url.toString();
}

async function apiGet(path, params) {
  const res = await fetch(buildUrl(path, params));
  if (!res.ok) throw new Error(`Falha na requisição: ${path}`);
  return res.json();
}

const fetchGenres = () => apiGet("/genre/movie/list").then((d) => d.genres);
const fetchPopular = (page = 1) => apiGet("/movie/popular", { page });
const fetchNowPlaying = (page = 1) => apiGet("/movie/now_playing", { page });
const fetchTopRated = (page = 1) => apiGet("/movie/top_rated", { page });
const fetchByGenre = (genreId, page = 1) =>
  apiGet("/discover/movie", { with_genres: genreId, sort_by: "popularity.desc", page });
const fetchSearch = (query, page = 1) => apiGet("/search/movie", { query, page });
const fetchMovieDetails = (id) =>
  apiGet(`/movie/${id}`, { append_to_response: "credits" });

/* ---------------------------------------------------------
   5. FAVORITOS (localStorage)
   --------------------------------------------------------- */
const FAVORITES_KEY = "streamflix:favorites";

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Map(arr.map((m) => [m.id, m]));
  } catch {
    return new Map();
  }
}
function persistFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(state.favorites.values())));
}
function isFavorite(id) {
  return state.favorites.has(id);
}
function toggleFavorite(movieResumo) {
  if (isFavorite(movieResumo.id)) state.favorites.delete(movieResumo.id);
  else state.favorites.set(movieResumo.id, movieResumo);
  persistFavorites();
}
function movieToResumo(movie) {
  return {
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
    genre_ids: movie.genre_ids || (movie.genres || []).map((g) => g.id),
  };
}

/* ---------------------------------------------------------
   6. NAVEGAÇÃO ENTRE VIEWS
   --------------------------------------------------------- */
function setView(view) {
  state.currentView = view;

  el.navLinks.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.view === view));

  el.hero.hidden = view !== "home";
  el.rowsView.hidden = view !== "home";
  el.searchView.hidden = view !== "search";
  el.favoritesView.hidden = view !== "favorites";

  if (view === "favorites") renderFavoritesView();
}

/* ---------------------------------------------------------
   7. CARDS DE FILME (reutilizados em fileiras e grids)
   --------------------------------------------------------- */
function genreNamesFor(movie) {
  const ids = movie.genre_ids || (movie.genres || []).map((g) => g.id);
  return ids
    .map((id) => state.genresMap.get(id))
    .filter(Boolean)
    .slice(0, 2)
    .join(" • ");
}

function createMovieCard(movie) {
  const node = el.cardTemplate.content.cloneNode(true);
  const card = node.querySelector(".card");
  const poster = node.querySelector(".card__poster");
  const title = node.querySelector(".card__title");
  const year = node.querySelector(".card__year");
  const rating = node.querySelector(".card__rating span");
  const genresEl = node.querySelector(".card__genres");
  const favBtn = node.querySelector(".card__fav");
  const detailsBtn = node.querySelector(".card__details-btn");

  poster.src = movie.poster_path ? CONFIG.IMG_POSTER + movie.poster_path : FALLBACK_POSTER;
  poster.alt = `Pôster de ${movie.title}`;
  title.textContent = movie.title;
  year.textContent = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  rating.textContent = movie.vote_average ? movie.vote_average.toFixed(1) : "—";
  genresEl.textContent = genreNamesFor(movie) || "—";

  if (isFavorite(movie.id)) favBtn.classList.add("is-fav");
  favBtn.textContent = isFavorite(movie.id) ? "♥" : "♡";

  favBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFavorite(movieToResumo(movie));
    favBtn.classList.toggle("is-fav", isFavorite(movie.id));
    favBtn.textContent = isFavorite(movie.id) ? "♥" : "♡";
    if (state.currentView === "favorites") renderFavoritesView();
    if (heroMovie && heroMovie.id === movie.id) syncHeroFavButton();
  });

  card.addEventListener("click", () => openMovieDetails(movie.id));
  detailsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openMovieDetails(movie.id);
  });

  return node;
}

/* ---------------------------------------------------------
   8. FILEIRAS HORIZONTAIS (home)
   --------------------------------------------------------- */
function createRow(title, movies) {
  const node = el.rowTemplate.content.cloneNode(true);
  const section = node.querySelector(".row");
  const titleEl = node.querySelector(".row__title");
  const track = node.querySelector(".row__track");
  const arrowLeft = node.querySelector(".row__arrow--left");
  const arrowRight = node.querySelector(".row__arrow--right");

  titleEl.textContent = title;
  movies.forEach((movie) => track.appendChild(createMovieCard(movie)));

  arrowLeft.addEventListener("click", () => track.scrollBy({ left: -600, behavior: "smooth" }));
  arrowRight.addEventListener("click", () => track.scrollBy({ left: 600, behavior: "smooth" }));

  return section;
}

async function buildHomeRows() {
  el.rowsContainer.innerHTML = `<p class="section-status">Carregando fileiras…</p>`;

  const jobs = [
    fetchPopular().then((d) => ({ title: "Populares", movies: d.results })),
    fetchNowPlaying().then((d) => ({ title: "Novos lançamentos", movies: d.results })),
    fetchTopRated().then((d) => ({ title: "Mais bem avaliados", movies: d.results })),
    ...FEATURED_GENRES.map((g) =>
      fetchByGenre(g.id).then((d) => ({ title: `Gênero: ${g.name}`, movies: d.results }))
    ),
  ];

  const rows = await Promise.allSettled(jobs);
  el.rowsContainer.innerHTML = "";

  rows.forEach((result) => {
    if (result.status === "fulfilled" && result.value.movies?.length) {
      el.rowsContainer.appendChild(createRow(result.value.title, result.value.movies));
    }
  });

  // Usa o primeiro filme popular como banner de destaque
  const popularRow = rows[0];
  if (popularRow.status === "fulfilled" && popularRow.value.movies?.length) {
    setHeroMovie(popularRow.value.movies[0]);
  }
}

/* ---------------------------------------------------------
   9. BANNER DE DESTAQUE (hero)
   --------------------------------------------------------- */
function setHeroMovie(movie) {
  heroMovie = movie;

  const backdrop = movie.backdrop_path
    ? CONFIG.IMG_BACKDROP + movie.backdrop_path
    : movie.poster_path
    ? CONFIG.IMG_BACKDROP + movie.poster_path
    : "";
  el.hero.style.backgroundImage = backdrop ? `url('${backdrop}')` : "none";

  el.heroTitle.textContent = movie.title;
  el.heroOverview.textContent = movie.overview || "Sinopse não disponível.";

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "—";
  const genres = genreNamesFor(movie) || "";
  el.heroMeta.innerHTML = `
    <span class="rating">★ ${rating}</span>
    <span>${year}</span>
    ${genres ? `<span>${genres}</span>` : ""}
  `;

  syncHeroFavButton();
}

function syncHeroFavButton() {
  if (!heroMovie) return;
  const fav = isFavorite(heroMovie.id);
  el.heroFavIcon.textContent = fav ? "♥" : "♡";
  el.heroFavBtn.classList.toggle("is-favorited", fav);
}

el.heroWatchBtn.addEventListener("click", () => {
  if (heroMovie) openMovieDetails(heroMovie.id);
});
el.heroFavBtn.addEventListener("click", () => {
  if (!heroMovie) return;
  toggleFavorite(movieToResumo(heroMovie));
  syncHeroFavButton();
});

/* ---------------------------------------------------------
   10. BUSCA
   --------------------------------------------------------- */
async function runSearch(query, { append = false } = {}) {
  if (!append) {
    state.search.query = query;
    state.search.page = 1;
  }

  el.searchViewTitle.textContent = `Resultados para "${state.search.query}"`;
  el.searchStatus.textContent = "Carregando…";
  el.loadMoreBtn.hidden = true;

  try {
    const data = await fetchSearch(state.search.query, state.search.page);
    state.search.totalPages = data.total_pages;

    if (!append) el.searchGrid.innerHTML = "";

    if (data.results.length === 0 && !append) {
      el.searchGrid.innerHTML = `<p class="empty-state">Nenhum filme encontrado para essa busca.</p>`;
    } else {
      const fragment = document.createDocumentFragment();
      data.results.forEach((m) => fragment.appendChild(createMovieCard(m)));
      el.searchGrid.appendChild(fragment);
    }

    el.searchStatus.textContent = data.total_results
      ? `${data.total_results.toLocaleString("pt-BR")} resultado(s)`
      : "";
    el.loadMoreBtn.hidden = state.search.page >= state.search.totalPages;
  } catch (err) {
    console.error(err);
    el.searchStatus.textContent = "";
    el.searchGrid.innerHTML = `<p class="empty-state">Erro ao buscar filmes. Verifique sua API Key.</p>`;
  }
}

function handleSearchSubmit(e) {
  e.preventDefault();
  const query = el.searchInput.value.trim();
  if (!query) return;
  setView("search");
  runSearch(query);
}

el.clearSearchBtn.addEventListener("click", () => {
  el.searchInput.value = "";
  setView("home");
});

el.loadMoreBtn.addEventListener("click", () => {
  state.search.page += 1;
  runSearch(state.search.query, { append: true });
});

/* ---------------------------------------------------------
   11. FAVORITOS (view dedicada)
   --------------------------------------------------------- */
function renderFavoritesView() {
  const favMovies = Array.from(state.favorites.values());
  el.favoritesGrid.innerHTML = "";

  if (favMovies.length === 0) {
    el.favoritesGrid.innerHTML = `<p class="empty-state">Você ainda não favoritou nenhum filme. Clique no coração ♡ em qualquer filme para salvá-lo aqui.</p>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  favMovies.forEach((m) => fragment.appendChild(createMovieCard(m)));
  el.favoritesGrid.appendChild(fragment);
}

/* ---------------------------------------------------------
   12. GÊNEROS (pílulas de navegação rápida na home)
   --------------------------------------------------------- */
function renderGenrePills(genres) {
  el.genrePills.innerHTML = "";
  genres.forEach((genre) => {
    const btn = document.createElement("button");
    btn.className = "genre-pill";
    btn.textContent = genre.name;
    btn.addEventListener("click", () => {
      setView("search");
      el.searchInput.value = "";
      el.searchViewTitle.textContent = `Gênero: ${genre.name}`;
      state.search.query = "";
      state.search.page = 1;
      loadGenreAsSearch(genre.id, genre.name);
    });
    el.genrePills.appendChild(btn);
  });
}

async function loadGenreAsSearch(genreId, genreName) {
  el.searchStatus.textContent = "Carregando…";
  el.searchGrid.innerHTML = "";
  el.loadMoreBtn.hidden = true;
  try {
    const data = await fetchByGenre(genreId, 1);
    el.searchStatus.textContent = `${data.total_results.toLocaleString("pt-BR")} resultado(s) em ${genreName}`;
    const fragment = document.createDocumentFragment();
    data.results.forEach((m) => fragment.appendChild(createMovieCard(m)));
    el.searchGrid.appendChild(fragment);
  } catch (err) {
    console.error(err);
    el.searchGrid.innerHTML = `<p class="empty-state">Erro ao carregar este gênero.</p>`;
  }
}

/* ---------------------------------------------------------
   13. MODAL DE DETALHES
   --------------------------------------------------------- */
async function openMovieDetails(movieId) {
  el.modalOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  el.modalBody.innerHTML = `<p class="detail__loading">Carregando detalhes…</p>`;

  try {
    const movie = await fetchMovieDetails(movieId);
    el.modalBody.innerHTML = renderMovieDetailsHtml(movie);
    wireModalFavButton(movie);
  } catch (err) {
    console.error(err);
    el.modalBody.innerHTML = `<p class="detail__error">Não foi possível carregar os detalhes deste filme.</p>`;
  }
}

function closeModal() {
  el.modalOverlay.hidden = true;
  document.body.style.overflow = "";
  el.modalBody.innerHTML = "";
}

function renderMovieDetailsHtml(movie) {
  const backdrop = movie.backdrop_path ? CONFIG.IMG_BACKDROP + movie.backdrop_path : "";
  const poster = movie.poster_path ? CONFIG.IMG_POSTER + movie.poster_path : FALLBACK_POSTER;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const runtime = movie.runtime ? `${movie.runtime} min` : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "—";
  const fav = isFavorite(movie.id);

  const genresHtml = (movie.genres || [])
    .map((g) => `<span class="detail__genre-tag">${g.name}</span>`)
    .join("");

  const cast = (movie.credits?.cast || []).slice(0, 10);
  const castHtml = cast
    .map((p) => {
      const photo = p.profile_path ? CONFIG.IMG_POSTER + p.profile_path : FALLBACK_POSTER;
      return `
        <div class="cast-member">
          <img src="${photo}" alt="${p.name}" loading="lazy" />
          <div class="cast-member__name">${p.name}</div>
          <div class="cast-member__role">${p.character || ""}</div>
        </div>`;
    })
    .join("");

  return `
    ${backdrop ? `<div class="detail__backdrop" style="background-image:url('${backdrop}')"></div>` : ""}
    <div class="detail__hero">
      <img class="detail__poster" src="${poster}" alt="Pôster de ${movie.title}" />
      <div>
        <h2 id="modal-title" class="detail__title">${movie.title}</h2>
        ${movie.tagline ? `<p class="detail__tagline">"${movie.tagline}"</p>` : ""}
        <div class="detail__meta-row">
          <span class="rating">★ ${rating} / 10</span>
          <span>${year}</span>
          <span>${runtime}</span>
        </div>
        <div class="detail__actions">
          <button class="btn btn--ghost ${fav ? "is-favorited" : ""}" id="modal-fav-btn">
            <span class="heart">${fav ? "♥" : "♡"}</span> ${fav ? "Favoritado" : "Favoritar"}
          </button>
        </div>
        <div class="detail__genres">${genresHtml}</div>
        <p class="detail__synopsis">${movie.overview || "Sinopse não disponível."}</p>
      </div>
    </div>
    ${
      cast.length
        ? `<div class="detail__section"><h3>Elenco principal</h3><div class="cast-row">${castHtml}</div></div>`
        : ""
    }
  `;
}

function wireModalFavButton(movie) {
  const btn = document.getElementById("modal-fav-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    toggleFavorite(movieToResumo(movie));
    const fav = isFavorite(movie.id);
    btn.classList.toggle("is-favorited", fav);
    btn.innerHTML = `<span class="heart">${fav ? "♥" : "♡"}</span> ${fav ? "Favoritado" : "Favoritar"}`;
    if (heroMovie && heroMovie.id === movie.id) syncHeroFavButton();
    if (state.currentView === "favorites") renderFavoritesView();
  });
}

/* ---------------------------------------------------------
   14. INICIALIZAÇÃO
   --------------------------------------------------------- */
function wireGlobalEvents() {
  window.addEventListener("scroll", () => {
    el.topbar.classList.toggle("is-scrolled", window.scrollY > 10);
  });

  el.navLinks.forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  el.searchForm.addEventListener("submit", handleSearchSubmit);
  el.modalClose.addEventListener("click", closeModal);
  el.modalOverlay.addEventListener("click", (e) => {
    if (e.target === el.modalOverlay) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

async function init() {
  wireGlobalEvents();

  try {
    state.genres = await fetchGenres();
    state.genresMap = new Map(state.genres.map((g) => [g.id, g.name]));
    renderGenrePills(state.genres);
  } catch (err) {
    console.error("Não foi possível carregar os gêneros:", err);
  }

  await buildHomeRows();
  setView("home");
}

init();
