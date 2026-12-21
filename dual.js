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

document.querySelector("nav a").forEach(link => {
  if (link.getAttribute("href") === currentPage){
    link.classList.add("active");
  } else {
    link.classList.remove("active");
  }
});