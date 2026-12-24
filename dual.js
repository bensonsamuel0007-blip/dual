function searchMovies(){
  let input = document.getElementById('searchInput').value.toLowerCase();
  let cards = document.querySelectorAll('.movie-item');
  cards.forEach(card => {
    let title = card.querySelector('h3').innerText.toLowerCase();
    if(title.includes(input)){ card.style.display='block'; } else { card.style.display='none'; }
  });
}

const currentPage = window.location.pathname.split("/").pop()
|| "index.html";

document.querySelectorAll("nav a").forEach(link => {
  if (link.getAttribute("href") === currentPage){
    link.classList.add("active");
  } else {
    link.classList.remove("active");
  }
});

const harmburger = document.getElementById("hamburger");
const nav = document.getElementById("nav");

if (harmburger && nav) {
  harmburger.addEventListener("click", () => {
  nav.classList.toggle("active");
  harmburger.textContent = nav.classList.contains("active") ? "x" : "=";
});
}

const searchInput = document.getElementById("searchInput");
if(searchInput){
  searchInput.addEventListener("input", () => {
    const text = searchInput.value.toLowerCase().trim();
    const cards = document.querySelectorAll(".movie-item, .trend-card");
    cards.forEach(card => {
      const title = card.textContent.toLowerCase();
      card.style.display = title.includes(text) ? "" : "none";
    });
  });
}


// My Api key ===  763c6c62a60db9bd313a8fd179b2e658  ===


const TMDB_KEY = "763c6c62a60db9bd313a8fd179b2e658";

const myPicks = ["John Wick 4",
   "Naruto",
    "Breaking Bad",
   "Dune: Part Two",
    "Attack on Titan",
    "Hunter Hunter",
    "The witcher",
    "The Great Wall"];

  function createCard(item){
    const title = item.title || item.name;
    return ` <div class="card movie-item" data-id="${item.id}" data-type="${item.media_type}">
    <img src="https://image.tmdb.org/t/p/w342${item.poster_path}" alt="${title}"
    loading="lazy">
    <div class="card-info">
    <h3>${title}</h3>
    <p> ${item.vote_average?.toFixed(1) || "N/A"}</p>
    </div>
    </div> `;

  }

  async function searchTMDB(title) {
    const res = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${TMDB_KEY}&query=
      ${encodeURIComponent(title)}`);
      const data = await res.json();
      return data.results.find(i => i.poster_path);
  }

  async function loadTrending() {
    const grid = document.querySelector("#trendingGrid");
    if (!grid) return;
    const res = await fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${TMDB_KEY}`);
    const data = await res.json();
    grid.innerHTML = data.results.filter(i => i.poster_path).map(createCard).join("");
  }

  async function loadMyPicks() {
    const grid = document.querySelector("#picksGrid");
    if (!grid) return;
    for (const title of myPicks){
      const item = await searchTMDB(title);
      if (item) grid.innerHTML += createCard(item);
    }
  }

// Fill poster

async function loadExistingPosters() {
  const oldCards = document.querySelectorAll(".movie-item:not([data-id])");
  for (const card of oldCards){
    const title = card.querySelector("h3")?.textContent.trim();
    const img = card.querySelector("img");
    if (!title || !img) continue;
     const item = await searchTMDB(title);
    if (!item) continue;
    img.src = `https://image.tmdb.org/t/p/w342${item.poster_path}`;
    img.alt = title;
    card.dataset.id = item.id;
    card.dataset.type = item.media_type;
  }
}

async function loadHeroBackdrop() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const title= "Avatar: the last airbender";
  const item = await searchTMDB(title);
  if (!item?.backdrop_path) return;
  hero.style.backgroundImage = `linear-gradient(rgba(0,0,0, .55), rgba(0,0,0, .85)),
   url(https://image.tmdb.org/t/p/w1280${item.backdrop_path})`;
}

const trailerModal = document.querySelector("#trailerModal");
const trailerFrame = document.querySelector("#trailerFrame");
document.addEventListener("click", async e => {
  const card = e.target.closest(".movie-item[data-id]");
  if (!card || !trailerModal) return;
  const { id, type } = card.dataset;
  const res = await fetch(`https://api.themoviedb.org/3/${type}/${id}/videos?api_key=${TMDB_KEY}`);
  const data = await res.json();
  const trailer = data.results.find(v => v.site === "YouTube" && v.type === "Trailer") 
  || 
  data.results.find(v => v.site === "YouTube");
  if (!trailer) return alert ("No trailer for this one");
  trailerFrame.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
  trailerModal.classList.add("open");
});

if (trailerModal){
  const closeModal = () => {
    trailerModal.classList.remove("open");
    trailerFrame.src ="";
  };

  document.querySelector("#closeTrailer").onclick = closeModal;
  trailerModal.onclick = e => {
    if(e.target === trailerModal)
      closeModal(); 
  };
}

loadTrending();
loadMyPicks();
loadExistingPosters();
loadHeroBackdrop();



async function loadFixedHero() {
  const hero = document.querySelector("#hero[data-title]");
  if (!hero) return;
  const {title, type} = hero.dataset;

  const res = await fetch(`https://api.themoviedb.org/3/search/${type}?api_key=$
    {TMDB_KEY}&query=${encodeURIComponent(title)}`);
    const data = await res.json();
    const item = data.results?.[0];
    if (!item) return;

    hero.style.backgroundImage = `linear-gradient(to top, rgba(0,0,0, .95), rgba(0,0,0, .25)),
    url(https://image.tmdb.org/t/p/w1280${item.backdrop_path})`;
    hero.querySelector(".hero-title").textContent = item.title || item.name;
    hero.querySelector(".hero-overview").textContent = item.overview;
    hero.querySelector(".hero-meta").textContent = `${item.vote_average.toFixed(1)} | $
    {(item.release_date || item.first_air_date || "").slice(0,4)}`;

    const btn = hero.querySelector(".hero-watch");
    btn.classList.add("movie-item");
    btn.dataset.id = item.id;
    btn.dataset.type = type;
}

loadFixedHero();