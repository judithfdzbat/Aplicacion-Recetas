const API = {
  byName: (q) => `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`,
  byIngredient: (q) => `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(q)}`,
  byId: (id) => `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`,
  random: () => `https://www.themealdb.com/api/json/v1/1/random.php`
};

const els = {
  form: document.getElementById('searchForm'),
  q: document.getElementById('q'),
  results: document.getElementById('results'),
  cardTpl: document.getElementById('cardTpl'),
  modal: document.getElementById('modal'),
  closeModal: document.getElementById('closeModal'),
  modalContent: document.getElementById('modalContent'),
  themeBtn: document.getElementById('themeBtn'),
  randomBtn: document.getElementById('randomBtn'),
  favoritesBtn: document.getElementById('favoritesBtn'),
  repoLink: document.getElementById('repoLink'),
};

els.repoLink.href = "https://github.com/judithfdzbat";

const state = {
  mode: 'name',
  favorites: new Set(JSON.parse(localStorage.getItem('favorites') || '[]'))
};

els.themeBtn?.addEventListener('click', () => {
  const dark = document.body.classList.toggle('theme-dark');
  document.body.classList.toggle('theme-light', !dark);
  els.themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
});

document.querySelectorAll('input[name="mode"]').forEach(r => {
  r.addEventListener('change', (e)=> state.mode = e.target.value);
});

els.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = els.q.value.trim();
  if(!q) return renderMessage("Escribe algo para buscar.");
  await search(q);
});

els.randomBtn.addEventListener('click', async ()=>{
  renderSkeletons(1);
  try {
    const res = await fetch(API.random());
    const data = await res.json();
    const meal = data.meals?.[0];
    if (!meal) throw 0;
    renderCards([meal]);
  } catch {
    const loc = await fetch('data/fallback.json').then(r=>r.json());
    renderCards([loc.meals[0]]);
  }
});

els.favoritesBtn.addEventListener('click', async ()=>{
  if(!state.favorites.size) return renderMessage("Aún no tienes favoritos. ⭐");
  renderSkeletons(state.favorites.size);
  const list = [];
  for (const id of state.favorites) {
    try {
      const res = await fetch(API.byId(id));
      const data = await res.json();
      if (data.meals && data.meals[0]) list.push(data.meals[0]);
    } catch {}
  }
  if (!list.length) return renderMessage("No se pudieron cargar los favoritos.");
  renderCards(list);
});

els.closeModal.addEventListener('click', ()=> els.modal.close());
els.modal.addEventListener('click', (e)=>{ if (e.target === els.modal) els.modal.close(); });

async function search(q){
  renderSkeletons(6);
  try{
    let data;
    if (state.mode === 'name'){
      const res = await fetch(API.byName(q));
      data = await res.json();
      if(!data.meals) throw 0;
      renderCards(data.meals);
    } else {
      const res = await fetch(API.byIngredient(q));
      const subset = await res.json();
      if(!subset.meals) throw 0;
      const top = subset.meals.slice(0, 12);
      const detailPromises = top.map(m => fetch(API.byId(m.idMeal)).then(r=>r.json()));
      const details = await Promise.allSettled(detailPromises);
      const meals = details.map(d => d.status==='fulfilled' ? d.value?.meals?.[0] : null).filter(Boolean);
      if(!meals.length) throw 0;
      renderCards(meals);
    }
  }catch{
    const loc = await fetch('data/fallback.json').then(r=>r.json());
    const meals = loc.meals;
    const qlow = q.toLowerCase();
    const filtered = meals.filter(m => 
      m.strMeal.toLowerCase().includes(qlow) || 
      (m.strCategory||'').toLowerCase().includes(qlow)
    );
    renderCards(filtered.length ? filtered : meals);
  }
}

function renderSkeletons(n=6){
  els.results.innerHTML = '';
  for(let i=0;i<n;i++){
    const node = els.cardTpl.content.firstElementChild.cloneNode(true);
    els.results.appendChild(node);
  }
}

function renderMessage(msg){
  els.results.innerHTML = `<div class="empty">${msg}</div>`;
}

function renderCards(meals){
  els.results.innerHTML = '';
  if(!meals?.length){ return renderMessage("Sin resultados."); }
  for (const m of meals){
    const card = document.createElement('article');
    card.className = 'card';
    const img = m.strMealThumb || 'assets/placeholder.jpg';
    card.innerHTML = `
      <div class="thumb" style="background-image:url('${img}')"></div>
      <div class="card-body">
        <h3 class="title">${m.strMeal}</h3>
        <p class="muted">${m.strArea || ''} ${m.strCategory ? '• '+m.strCategory : ''}</p>
        <div class="card-actions">
          <button class="btn small outline" data-id="${m.idMeal}">Ver</button>
          <button class="btn small fav" data-id="${m.idMeal}">${state.favorites.has(m.idMeal) ? '⭐' : '☆'}</button>
        </div>
      </div>`;
    card.querySelector('.outline').addEventListener('click', ()=> openRecipe(m.idMeal));
    card.querySelector('.fav').addEventListener('click', (e)=> toggleFav(m.idMeal, e.currentTarget));
    els.results.appendChild(card);
  }
}

function toggleFav(id, btn){
  if(state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  localStorage.setItem('favorites', JSON.stringify([...state.favorites]));
  btn.textContent = state.favorites.has(id) ? '⭐' : '☆';
}

async function openRecipe(id){
  try{
    const res = await fetch(API.byId(id));
    const data = await res.json();
    const meal = data.meals?.[0];
    if(!meal) throw 0;
    renderRecipe(meal);
  }catch{
    const loc = await fetch('data/fallback.json').then(r=>r.json());
    const meal = loc.meals.find(m => m.idMeal === id) || loc.meals[0];
    renderRecipe(meal);
  }
}

function renderRecipe(m){
  const ingredients = [];
  for(let i=1;i<=20;i++){
    const ing = m[`strIngredient${i}`];
    const me = m[`strMeasure${i}`];
    if(ing && ing.trim()) ingredients.push(`${me||''} ${ing}`.trim());
  }
  const tags = (m.strTags||'').split(',').filter(Boolean);
  els.modalContent.innerHTML = `
    <div class="recipe-hero">
      <img class="hero-img" src="${m.strMealThumb}" alt="${m.strMeal}" />
      <div>
        <h2 style="margin:0 0 6px">${m.strMeal}</h2>
        <p class="muted">${m.strArea || ''} ${m.strCategory ? '• '+m.strCategory : ''}</p>
        <div class="tags">${tags.map(t=>`<span>${t}</span>`).join('')}</div>
      </div>
    </div>
    <div class="columns">
      <div>
        <h4>Ingredientes</h4>
        <ul>${ingredients.map(i=>`<li>${i}</li>`).join('')}</ul>
      </div>
      <div>
        <h4>Instrucciones</h4>
        <ol>${(m.strInstructions||'').split('\n').filter(Boolean).map(s=>`<li>${s}</li>`).join('')}</ol>
      </div>
    </div>
    ${m.strYoutube ? `<p style="margin-top:12px"><a class="btn" target="_blank" rel="noopener" href="${m.strYoutube}">Ver en YouTube</a></p>`:''}
  `;
  els.modal.showModal();
}

(function init(){
  renderSkeletons(6);
  search("chicken");
})();