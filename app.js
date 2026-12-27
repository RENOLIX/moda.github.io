let deliveryRates = [
  [
    "Adrar",
    1650,
    850
  ],
  [
    "Chlef",
    700,
    450
  ],
  [
    "Laghouat",
    850,
    450
  ],
  [
    "Oum El Bouaghi",
    850,
    450
  ],
  [
    "Batna",
    850,
    450
  ],
  [
    "Bejaia",
    850,
    450
  ],
  [
    "Biskra",
    850,
    450
  ],
  [
    "Bechar",
    1200,
    650
  ],
  [
    "Blida",
    650,
    400
  ],
  [
    "Bouira",
    650,
    450
  ],
  [
    "Tamanrasset",
    1800,
    1000
  ],
  [
    "Tebessa",
    850,
    450
  ],
  [
    "Tlemcen",
    850,
    450
  ],
  [
    "Tiaret",
    850,
    450
  ],
  [
    "Tizi Ouzou",
    650,
    450
  ],
  [
    "Alger",
    450,
    300
  ],
  [
    "Djelfa",
    850,
    450
  ],
  [
    "Jijel",
    850,
    450
  ],
  [
    "Setif",
    850,
    450
  ],
  [
    "Saida",
    850,
    450
  ],
  [
    "Skikda",
    850,
    450
  ],
  [
    "Sidi Bel Abbes",
    850,
    450
  ],
  [
    "Annaba",
    850,
    450
  ],
  [
    "Guelma",
    850,
    450
  ],
  [
    "Constantine",
    850,
    450
  ],
  [
    "Medea",
    850,
    450
  ],
  [
    "Mostaganem",
    850,
    450
  ],
  [
    "MSila",
    850,
    450
  ],
  [
    "Mascara",
    850,
    450
  ],
  [
    "Ouargla",
    1000,
    500
  ],
  [
    "Oran",
    850,
    450
  ],
  [
    "El Bayadh",
    850,
    450
  ],
  [
    "Illizi",
    1700,
    850
  ],
  [
    "Bordj Bou Arreridj",
    650,
    450
  ],
  [
    "Boumerdes",
    650,
    400
  ],
  [
    "El Tarf",
    850,
    550
  ],
  [
    "Tindouf",
    1650,
    0
  ],
  [
    "Tissemsilt",
    850,
    450
  ],
  [
    "El Oued",
    950,
    600
  ],
  [
    "Khenchela",
    850,
    450
  ],
  [
    "Souk Ahras",
    850,
    450
  ],
  [
    "Tipaza",
    650,
    450
  ],
  [
    "Mila",
    850,
    450
  ],
  [
    "Ain Defla",
    650,
    450
  ],
  [
    "Naama",
    950,
    500
  ],
  [
    "Ain Temouchent",
    850,
    450
  ],
  [
    "Ghardaia",
    950,
    650
  ],
  [
    "Relizane",
    850,
    450
  ],
  [
    "Timimoun",
    1650,
    850
  ],
  [
    "Bordj Badji Mokhtar",
    1600,
    0
  ],
  [
    "Ouled Djellal",
    950,
    450
  ],
  [
    "Beni Abbes",
    1300,
    0
  ],
  [
    "In Salah",
    1650,
    850
  ],
  [
    "In Guezzam",
    1500,
    0
  ],
  [
    "Touggourt",
    950,
    500
  ],
  [
    "Djanet",
    2000,
    1000
  ],
  [
    "El Mghair",
    950,
    500
  ],
  [
    "El Meniaa",
    950,
    500
  ]
].map(([name, domicile, bureau], index) => ({code:String(index+1).padStart(2,"0"), name, domicile, bureau}));

const page = document.body.dataset.page;
const app = document.querySelector('#app');
const store = () => window.ModaStore;

const money = value => `${new Intl.NumberFormat('fr-DZ').format(value)} DA`;
const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[char]));
const plain = (value = '') => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const productUrl = product => `produit.html?id=${encodeURIComponent(product.id)}`;
const categoryUrl = category => category === 'Vêtements' ? 'vetements.html' : 'baskets.html';

const icons = {
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 11 8-7 8 7v9h-5v-6H9v6H4z"></path></svg>',
  desk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16v11H4zM3 9l2-5h14l2 5M10 20v-6h4v6"></path></svg>',
  cash: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"></rect><circle cx="12" cy="12" r="2.6"></circle></svg>',
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v11H3zM14 10h4l3 3.5V17h-7z"></path><circle cx="7.5" cy="17.5" r="1.8"></circle><circle cx="17" cy="17.5" r="1.8"></circle></svg>',
  swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5"></path></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg>'
};

/* ---------- Couleurs du catalogue ---------- */

const colorHex = { noir:'#171717', blanc:'#f6f4ef', gris:'#8b9097', argent:'#c3c8ce', graphite:'#50545b', beige:'#d8c6a5', creme:'#efe6d2', marron:'#6b4a33', bleu:'#2f5f9e', marine:'#16294b', vert:'#4c6444', kaki:'#6f7053', rouge:'#b3262b', bordeaux:'#6a1f2e', orange:'#e0762f', jaune:'#e6c04a', rose:'#dc9fb0', violet:'#6d4f8f', ciel:'#8fbcdc' };
const colorSpelling = { baige:'beige', baije:'beige', beije:'beige', rouje:'rouge', blanche:'blanc', noire:'noir', grise:'gris', verte:'vert', bleue:'bleu', maron:'marron' };
const colorShade = new Set(['marine', 'ciel']);
const colorWord = word => { const key = plain(word); return colorSpelling[key] || key; };

// « Noir gris vert baige » saisi sans virgule désigne quatre couleurs au choix ;
// « Noir / Gris » et « Bleu marine » restent une seule couleur.
function splitColors(values) {
  const colors = (Array.isArray(values) ? values : []).flatMap(value => {
    const words = String(value).split(/[\s,،;.’'+&-]+/).filter(word => word && plain(word) !== 'et').map(colorWord);
    const isList = !String(value).includes('/') && words.length > 1 && words.every(word => colorHex[word] && !colorShade.has(word));
    return isList ? words.map(word => word[0].toUpperCase() + word.slice(1)) : [String(value).trim()];
  });
  return [...new Set(colors.filter(Boolean))];
}
function swatch(name) {
  const found = String(name).split(/[\s/]+/).map(colorWord).filter(word => colorHex[word]);
  const tones = (/marine|ciel/.test(plain(name)) && !name.includes('/') ? found.filter(word => colorShade.has(word)) : found).map(word => colorHex[word]);
  if (!tones.length) return '';
  return tones.length === 1 ? tones[0] : `linear-gradient(135deg, ${tones[0]} 50%, ${tones[1]} 50%)`;
}

const normalizeProduct = product => ({
  ...product,
  name: product.name || 'Produit',
  price: Number(product.price) || 0,
  colors: splitColors(product.colors),
  sizes: Array.isArray(product.sizes) ? product.sizes.map(String) : [],
  photoIds: Array.isArray(product.photoIds) ? product.photoIds : []
});

/* ---------- Catalogue ---------- */

let catalogue = null;
function loadCatalogue() {
  catalogue ??= store().listProducts().then(products => products.map(normalizeProduct)).catch(error => { catalogue = null; throw error; });
  return catalogue;
}

/* ---------- En-tête, recherche, pied de page ---------- */

function header(){
  const category = document.body.dataset.category;
  return `<header class="header"><div class="container nav">
    <a class="brand" href="/" aria-label="Moda Afair — Accueil"><img src="public/logo-moda-afair.png" alt="Moda Afair" width="46" height="46"></a>
    <nav class="nav-links" id="nav-links" aria-label="Navigation principale">
      <a class="${page==='home'?'active':''}" href="/">Accueil</a><a href="/#collection">Collection</a><a href="/#nouveautes">Nouveautés</a><a class="${category==='Vêtements'?'active':''}" href="vetements.html">Vêtements</a><a class="${category==='Baskets'?'active':''}" href="baskets.html">Baskets</a>
    </nav>
    <div class="nav-actions"><button class="nav-icon" type="button" id="search-toggle" aria-label="Rechercher un produit" aria-expanded="false" aria-controls="search-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path></svg></button><button class="menu-btn" type="button" id="menu-toggle" aria-label="Menu" aria-expanded="false" aria-controls="nav-links"><span></span><span></span><span></span></button></div>
  </div>
  <div class="search-panel" id="search-panel" hidden><div class="container"><form role="search"><label class="sr-only" for="search-input">Rechercher un produit</label><input id="search-input" type="search" placeholder="Rechercher un produit" autocomplete="off" enterkeyhint="search"></form><div class="search-results" id="search-results" aria-live="polite"></div></div></div></header>`;
}

function footer(){
  return `<footer class="footer"><div class="container">
    <div class="footer-grid"><div><img class="footer-logo" src="public/logo-moda-afair.png" alt="Moda Afair"><p>Baskets et vêtements homme sélectionnés pour un style urbain, net et actuel.</p></div>
    <div><h3>Navigation</h3><div class="footer-links"><a href="/">Accueil</a><a href="baskets.html">Baskets</a><a href="vetements.html">Vêtements</a></div></div>
    <div><h3>Informations</h3><p>Livraison dans les 58 wilayas<br>Paiement à la livraison<br>Échange de taille sous 7 jours</p></div>
    <div><h3>Nous contacter</h3><p>Afair, Algérie<br>Dim–Jeu · 09h–18h</p><div class="footer-links"><a href="https://www.instagram.com/modaaffaire_dz" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.tiktok.com/@modaaffaire" target="_blank" rel="noopener noreferrer">TikTok</a></div></div></div>
    <div class="copyright"><span>© ${new Date().getFullYear()} MODA AFAIR — Tous droits réservés.</span><a href="https://sitemagique.com">Développé par SITEMAGIQUE</a></div>
  </div></footer>`;
}

function mount(main){
  app.innerHTML = `${header()}${main}${footer()}`;
  const menuToggle = document.querySelector('#menu-toggle'), searchToggle = document.querySelector('#search-toggle');
  const panel = document.querySelector('#search-panel'), input = document.querySelector('#search-input');
  const setMenu = open => { document.body.classList.toggle('menu-open', open); menuToggle.setAttribute('aria-expanded', String(open)); };
  const setSearch = open => { panel.hidden = !open; searchToggle.setAttribute('aria-expanded', String(open)); if(open){ setMenu(false); input.focus(); showSearchResults(input.value); } };
  menuToggle.onclick = () => { setSearch(false); setMenu(!document.body.classList.contains('menu-open')); };
  document.querySelector('#nav-links').onclick = event => { if(event.target.closest('a')) setMenu(false); };
  searchToggle.onclick = () => setSearch(panel.hidden);
  input.oninput = () => showSearchResults(input.value);
  panel.querySelector('form').onsubmit = event => { event.preventDefault(); panel.querySelector('.search-results a')?.click(); };
  document.querySelector('.header').onkeydown = event => {
    if(event.key !== 'Escape') return;
    if(!panel.hidden){ setSearch(false); searchToggle.focus(); }
    if(document.body.classList.contains('menu-open')){ setMenu(false); menuToggle.focus(); }
  };
  matchMedia('(min-width: 901px)').onchange = () => setMenu(false);
}

async function showSearchResults(query){
  const results = document.querySelector('#search-results');
  const words = plain(query).split(/\s+/).filter(Boolean);
  if(!words.length){ results.innerHTML = ''; return; }
  let products;
  try { products = await loadCatalogue(); }
  catch { results.innerHTML = '<p>Recherche indisponible. Vérifiez votre connexion puis réessayez.</p>'; return; }
  if(document.querySelector('#search-input').value !== query) return;
  const found = products.filter(product => { const text = plain([product.name, product.category, ...product.colors].join(' ')); return words.every(word => text.includes(word)); }).slice(0, 8);
  results.innerHTML = found.length
    ? found.map(product => `<a href="${productUrl(product)}"><span dir="auto">${escapeHtml(product.name)}</span><small>${escapeHtml(product.category)}</small><strong>${money(product.price)}</strong></a>`).join('')
    : '<p>Aucun produit ne correspond à cette recherche.</p>';
}

/* ---------- Grilles de produits ---------- */

function productCard(p){
  return `<article class="product-card"><a href="${productUrl(p)}"><div class="product-media is-loading"><img data-product="${escapeHtml(p.id)}" alt="${escapeHtml(p.name)}" decoding="async">${p.badge?`<span class="badge">${escapeHtml(p.badge)}</span>`:''}</div><div class="product-info"><h3 dir="auto">${escapeHtml(p.name)}</h3><div class="colors">${escapeHtml(p.colors.join(', '))}</div><div class="price">${money(p.price)}</div></div></a></article>`;
}
const skeletonCards = count => Array.from({ length: count }, () => '<div class="product-card is-skeleton" aria-hidden="true"><div class="product-media is-loading"></div><div class="product-info"><span></span><span></span></div></div>').join('');

async function fillGrid(selector, select, emptyMessage){
  const grid = document.querySelector(selector);
  grid.setAttribute('aria-busy', 'true');
  try {
    const products = select(await loadCatalogue());
    grid.innerHTML = products.length ? products.map(productCard).join('') : `<p class="grid-message">${emptyMessage}</p>`;
    loadCardImages(grid, products);
  } catch(error) {
    console.warn('Catalogue Moda :', error.message);
    grid.innerHTML = '<div class="grid-message"><p>Le catalogue ne s’affiche pas. Vérifiez votre connexion.</p><button class="btn" type="button">Réessayer</button></div>';
    grid.querySelector('button').onclick = () => { grid.innerHTML = skeletonCards(4); fillGrid(selector, select, emptyMessage); };
  } finally { grid.removeAttribute('aria-busy'); }
}

function loadCardImages(grid, products){
  const byId = new Map(products.map(product => [product.id, product]));
  whenVisible(grid.querySelectorAll('img[data-product]'), image => {
    store().getProductImage(byId.get(image.dataset.product))
      .then(source => showImage(image, source))
      .catch(() => image.parentElement.classList.remove('is-loading'));
  });
}
function showImage(image, source){
  image.onload = image.onerror = () => image.closest('.is-loading')?.classList.remove('is-loading');
  if(source) image.src = source; else image.onerror();
}
function whenVisible(elements, callback, options = { rootMargin:'500px 0px' }){
  if(!('IntersectionObserver' in window)){ elements.forEach(callback); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting){ observer.unobserve(entry.target); callback(entry.target); } }), options);
  elements.forEach(element => observer.observe(element));
}

/* ---------- Pages ---------- */

function renderHome(){
  mount(`<main><section class="hero hero--split">
      <div class="hero__text">
        <h1 class="hero__brand hero__brand--thin" aria-label="Moda Afair"><span>M</span><span>O</span><span>D</span><span>A</span><span>&nbsp;</span><span>A</span><span>F</span><span>A</span><span>I</span><span>R</span></h1>
        <a class="btn btn--hero-dark" href="#collection">DÉCOUVRIR</a>
      </div>
      <div class="hero__frame">
        <img class="hero__frame-video" src="public/hero-moda.png" alt="Collection homme Moda Afair">
        <div class="hero__frame-border"></div>
      </div>
    </section>
    <section class="section reveal" id="collection"><div class="container"><div class="section-head"><div><span class="eyebrow">La Maison Moda</span><h2>Notre Collection</h2></div><p>Des pièces pensées pour révéler votre style.</p></div><div class="category-grid"><a class="category sneakers reveal reveal-delay-1" href="baskets.html"><div class="category-copy"><h3>BASKETS</h3><p>Baskets urbaines pour toutes les occasions</p></div></a><a class="category clothes reveal reveal-delay-2" href="vetements.html"><div class="category-copy"><h3>VÊTEMENTS</h3><p>Des essentiels modernes et raffinés</p></div></a></div></div></section>
    <section class="section section-soft reveal" id="nouveautes"><div class="container"><div class="section-head"><div><span class="eyebrow">Dernières arrivées</span><h2>Les nouveautés</h2></div><p>Découvrez les dernières pièces de notre collection.</p></div><div class="product-grid" id="home-grid">${skeletonCards(8)}</div></div></section>
    <section class="editorial-promo reveal"><div class="editorial-promo__media"><img src="public/basket-01.jpeg" alt="Basket Moda Afair"></div><div class="editorial-promo__copy"><span class="eyebrow">Sélection Moda</span><h2>Le look de la semaine</h2><p>Une silhouette urbaine complète, construite autour de pièces sobres, fortes et faciles à porter.</p><a class="editorial-promo__link" href="produit.html?id=urban-shadow">Découvrir la sélection <span>↗</span></a></div></section>
    <section class="service-strip reveal"><div class="service-line"><svg viewBox="0 0 48 48"><path d="M5 14h27v20H5zM32 23h7l5 6v5H32zM12 38a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm25 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"></path></svg><h3>Livraison à domicile</h3><p>Recevez vos commandes directement chez vous.</p></div><div class="service-line"><svg viewBox="0 0 48 48"><path d="m7 19 17-10 17 10v22H7zM18 41V29h12v12"></path></svg><h3>Livraison au bureau</h3><p>Retirez votre commande au bureau de livraison de votre wilaya.</p></div><div class="service-line"><svg viewBox="0 0 48 48"><rect x="6" y="14" width="36" height="23" rx="4"></rect><circle cx="24" cy="25.5" r="4"></circle></svg><h3>Paiement à la livraison</h3><p>Paiement en espèces à la réception de votre commande.</p></div><div class="service-line"><svg viewBox="0 0 48 48"><path d="M7 10h34v23H19L9 41v-8H7z"></path></svg><h3>Service client</h3><p>Une équipe disponible pour vous accompagner.</p></div></section>
    <section class="social-section reveal" aria-labelledby="social-title"><div class="container"><div class="social-heading"><span class="eyebrow">Rejoignez-nous</span><h2 id="social-title">Suivez l’univers Moda</h2><p>Nos nouveautés, nos tenues et les coulisses de Moda Afair.</p></div><div class="social-grid"><article class="social-card social-card--instagram"><div class="social-card__profile"><span class="social-icon social-icon--instagram" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.4" cy="6.7" r="1"></circle></svg></span><div><strong>@modaaffaire_dz</strong><span>INSTAGRAM</span></div></div><div class="social-card__images"><img src="public/basket-02.jpeg" alt=""><img src="public/basket-09.jpeg" alt=""><img src="public/basket-10.jpeg" alt=""></div><p>Découvrez les nouveautés, nos looks et l’univers Moda au quotidien.</p><a class="social-card__link" href="https://www.instagram.com/modaaffaire_dz?stkn=cTR6MGptMHhteGx3" target="_blank" rel="noopener noreferrer">Ouvrir Instagram <span>↗</span></a></article><article class="social-card social-card--tiktok"><div class="social-card__profile"><span class="social-icon social-icon--tiktok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 4v10.1a4.1 4.1 0 1 1-3.3-4V7.6A7.2 7.2 0 0 0 7 8.7v1.8A6 6 0 1 0 16 16V9.7c1.1.8 2.5 1.3 4 1.3V7.6c-2.1 0-4-1.5-4.5-3.6H14Z"></path></svg></span><div><strong>@modaaffaire</strong><span>TIKTOK</span></div></div><div class="social-card__images"><img src="public/basket-07.jpeg" alt=""><img src="public/basket-15.jpeg" alt=""><img src="public/basket-19.jpeg" alt=""></div><p>Suivez les nouveaux arrivages et nos inspirations de style en vidéo.</p><a class="social-card__link" href="https://www.tiktok.com/@modaaffaire" target="_blank" rel="noopener noreferrer">Ouvrir TikTok <span>↗</span></a></article></div></div></section>
    </main>`);
  fillGrid('#home-grid', products => products, 'Les premiers articles arrivent bientôt.');
}

function renderCategory(){
  const category = document.body.dataset.category === 'Baskets' ? 'Baskets' : 'Vêtements';
  const intro = category === 'Baskets' ? 'Découvrez toutes nos baskets urbaines.' : 'Découvrez tous nos vêtements homme.';
  mount(`<main><div class="page-title"><div class="container"><div class="breadcrumbs"><a href="/">Accueil</a> / ${category}</div><h1>${category}</h1></div></div><section class="section section-soft"><div class="container"><div class="section-head"><div><span class="eyebrow">Collection Moda</span><h2>${category}</h2></div><p>${intro}</p></div><div class="product-grid" id="category-grid">${skeletonCards(8)}</div></div></section></main>`);
  fillGrid('#category-grid', products => products.filter(product => product.category === category), 'De nouveaux articles arrivent bientôt dans cette catégorie.');
}

/* ---------- Page produit ---------- */

async function renderProduct(){
  const id = new URLSearchParams(location.search).get('id');
  mount('<main class="product-main"><div class="container product-page" aria-busy="true"><div class="product-gallery"><div class="product-gallery-stage is-loading"></div></div><section class="product-detail is-skeleton"><p class="sr-only" role="status">Chargement du produit…</p><span></span><span></span><span></span></section></div></main>');
  let product;
  try { product = id ? await store().getProduct(id) : null; }
  catch(error) {
    console.warn('Produit Moda :', error.message);
    showProductMessage('Le produit ne s’affiche pas', 'Vérifiez votre connexion internet puis réessayez.', '<button class="btn" type="button" id="retry-product">Réessayer</button>');
    document.querySelector('#retry-product').onclick = renderProduct;
    return;
  }
  if(!product){
    document.title = 'Produit indisponible — Moda Afair';
    document.head.insertAdjacentHTML('beforeend', '<meta name="robots" content="noindex">');
    showProductMessage('Ce produit n’est plus disponible', 'Il a peut-être été retiré du catalogue. Voici où trouver les autres modèles.', '<a class="btn" href="baskets.html">Voir les baskets</a><a class="btn" href="vetements.html">Voir les vêtements</a>');
    return;
  }
  showProduct(normalizeProduct(product));
}

function showProductMessage(title, text, actions){
  document.querySelector('.product-main').innerHTML = `<div class="container"><div class="empty"><h1>${title}</h1><p>${text}</p><div class="empty-actions">${actions}</div></div></div>`;
}

function showProduct(product){
  document.title = `${product.name} — Moda Afair`;
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://moda-afair.store/${productUrl(product)}`);
  document.querySelector('meta[name="description"]')?.setAttribute('content', `${product.name} à ${money(product.price)}. Livraison dans les 58 wilayas et paiement à la livraison.`);
  const category = escapeHtml(product.category);
  document.querySelector('.product-main').innerHTML = `<div class="container"><nav class="product-breadcrumbs" aria-label="Fil d’Ariane"><a href="/">Accueil</a> / <a href="${categoryUrl(product.category)}">${category}</a> / <span dir="auto">${escapeHtml(product.name)}</span></nav></div>
    <div class="container product-page"><div class="product-gallery"></div>
      <section class="product-detail">${product.badge?`<span class="detail-badge">${escapeHtml(product.badge)}</span>`:''}<h1 dir="auto">${escapeHtml(product.name)}</h1><div class="detail-price">${money(product.price)}</div>${product.description?`<p class="description" dir="auto">${escapeHtml(product.description.trim())}</p>`:''}
        ${orderFormMarkup(product)}
      </section>
    </div>
    <section class="section section-soft" id="related" hidden><div class="container"><div class="section-head"><h2>Vous aimerez aussi</h2></div><div class="product-grid" id="related-grid">${skeletonCards(4)}</div></div></section>
    <div class="order-bar"><strong>${money(product.price)}</strong><a class="order-submit" href="#order-form">Commander</a></div>`;
  loadProductGallery(product);
  setupOrderForm(product);
  const related = document.querySelector('#related');
  related.hidden = false;
  whenVisible([related], () => fillGrid('#related-grid', products => {
    const others = products.filter(item => item.id !== product.id);
    return [...others.filter(item => item.category === product.category), ...others.filter(item => item.category !== product.category)].slice(0, 4);
  }, 'Aucun autre produit pour le moment.'));
}

function loadProductGallery(product){
  const gallery = document.querySelector('.product-gallery');
  // La première photo est enregistrée avec le produit, les suivantes à part.
  const loaders = [() => store().getProductImage(product), ...product.photoIds.slice(1).map(photoId => () => store().getProductPhoto(product.id, photoId))];
  const name = product.name;
  gallery.replaceChildren();
  gallery.setAttribute('role', 'group');
  gallery.setAttribute('aria-label', `Photos de ${name}`);
  const stage = document.createElement('div'); stage.className = 'product-gallery-stage is-loading';
  const image = document.createElement('img'); image.className = 'product-main-image'; image.decoding = 'async'; image.alt = `${name} — photo 1`;
  const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'gallery-retry'; retry.textContent = 'Réessayer d’afficher la photo'; retry.hidden = true;
  stage.append(image, retry); gallery.append(stage);
  let selected = 0;
  const thumbs = [];
  const choose = async index => {
    const current = selected = (index + loaders.length) % loaders.length;
    thumbs.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    if(loaders.length > 1) counter.textContent = `${current + 1} / ${loaders.length}`;
    image.alt = `${name} — photo ${current + 1}`;
    stage.classList.add('is-loading'); retry.hidden = true;
    try {
      const source = await loaders[current]();
      if(current === selected) showImage(image, source);
    } catch {
      if(current !== selected) return;
      stage.classList.remove('is-loading'); image.removeAttribute('src'); retry.hidden = false;
    }
  };
  retry.onclick = () => choose(selected);
  const counter = document.createElement('span'); counter.className = 'gallery-counter'; counter.setAttribute('aria-live', 'polite');
  if(loaders.length > 1){
    const thumbnails = document.createElement('div'); thumbnails.className = 'product-thumbnails';
    loaders.forEach((load, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'is-loading'; button.setAttribute('aria-label', `Voir la photo ${index + 1}`);
      const thumb = document.createElement('img'); thumb.alt = ''; thumb.decoding = 'async'; button.append(thumb);
      button.onclick = () => choose(index); thumbs.push(button); thumbnails.append(button);
    });
    for(const [direction, label, path] of [[-1, 'Photo précédente', 'm14.5 6-6 6 6 6'], [1, 'Photo suivante', 'm9.5 6 6 6-6 6']]){
      const button = document.createElement('button'); button.type = 'button'; button.className = `gallery-arrow ${direction < 0 ? 'previous' : 'next'}`; button.setAttribute('aria-label', label);
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"></path></svg>`; button.onclick = () => choose(selected + direction); stage.append(button);
    }
    stage.tabIndex = 0;
    stage.addEventListener('keydown', event => { if(['ArrowLeft', 'ArrowRight'].includes(event.key)){ event.preventDefault(); choose(selected + (event.key === 'ArrowRight' ? 1 : -1)); } });
    let touch = null;
    stage.addEventListener('touchstart', event => { touch = event.touches.length === 1 ? { x:event.touches[0].clientX, y:event.touches[0].clientY } : null; }, { passive:true });
    stage.addEventListener('touchend', event => { if(!touch) return; const dx = event.changedTouches[0].clientX - touch.x, dy = event.changedTouches[0].clientY - touch.y; if(Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(selected + (dx < 0 ? 1 : -1)); touch = null; }, { passive:true });
    stage.append(counter); gallery.append(thumbnails);
    // Seules les miniatures visibles sont téléchargées.
    whenVisible(thumbs, button => { const index = thumbs.indexOf(button); loaders[index]().then(source => showImage(button.firstChild, source)).catch(() => button.classList.remove('is-loading')); }, { root:thumbnails, rootMargin:'0px 60px' });
  }
  choose(0);
}

/* ---------- Formulaire de commande ---------- */

const maxQuantity = 10;

function choiceGroup(name, legend, values, { dots = false } = {}){
  if(!values.length) return '';
  const only = values.length === 1;
  return `<fieldset class="option" id="field-${name}"><legend class="option-label">${legend}</legend><div class="choices">${values.map(value => { const tone = dots ? swatch(value) : ''; return `<label class="choice"><input type="radio" name="${name}" value="${escapeHtml(value)}" aria-describedby="error-${name}" ${only?'checked':''}><span dir="auto">${tone?`<i style="background:${tone}"></i>`:''}${escapeHtml(value)}</span></label>`; }).join('')}</div><p class="field-error" id="error-${name}" hidden></p></fieldset>`;
}
function textField(name, label, attributes, { optional = false, wide = false, tag = 'input' } = {}){
  const common = `id="order-${name}" name="${name}" ${attributes} aria-describedby="error-${name}" ${optional?'':'required'}`;
  return `<div class="order-field${wide?' wide':''}" id="field-${name}"><label for="order-${name}">${label}${optional?' <small>(facultatif)</small>':''}</label>${tag === 'textarea' ? `<textarea ${common}></textarea>` : `<input ${common}>`}<p class="field-error" id="error-${name}" hidden></p></div>`;
}

function orderFormMarkup(product){
  const deliveryCard = (mode, icon, title, checked) => `<label class="delivery-card"><input type="radio" name="deliveryMode" value="${mode}" ${checked?'checked':''}><span>${icon}<b>${title}</b><em data-fee="${mode}">Selon la wilaya</em></span></label>`;
  return `<form class="order-form" id="order-form" novalidate>
    ${choiceGroup('color', 'Couleur', product.colors, { dots:true })}
    ${choiceGroup('size', product.category === 'Baskets' ? 'Pointure' : 'Taille', product.sizes)}
    <div class="option"><span class="option-label" id="quantity-label">Quantité</span><div class="stepper" role="group" aria-labelledby="quantity-label"><button type="button" data-step="-1" aria-label="Diminuer la quantité" disabled>−</button><output id="order-quantity" aria-live="polite">1</output><button type="button" data-step="1" aria-label="Augmenter la quantité">+</button></div></div>
    <div class="order-panel">
      <h2>Commander cet article</h2>
      <p class="order-intro">Remplissez vos coordonnées, nous vous contacterons pour confirmer. Vous payez à la livraison.</p>
      <div class="order-fields">
        ${textField('name', 'Nom et prénom', 'type="text" autocomplete="name" autocapitalize="words" maxlength="80"')}
        ${textField('phone', 'Téléphone', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="05 55 12 34 56" maxlength="24"')}
        <div class="order-field" id="field-wilaya"><label for="order-wilaya">Wilaya</label><select id="order-wilaya" name="wilaya" aria-describedby="error-wilaya" required><option value="">Choisissez votre wilaya</option>${deliveryRates.map(rate => `<option value="${rate.code}">${rate.code} — ${escapeHtml(rate.name)}</option>`).join('')}</select><p class="field-error" id="error-wilaya" hidden></p></div>
        ${textField('commune', 'Commune', 'type="text" autocomplete="address-level2" maxlength="80"')}
        <fieldset class="order-field wide" id="field-delivery"><legend>Mode de livraison</legend><div class="delivery-cards">${deliveryCard('domicile', icons.home, 'À domicile', true)}${deliveryCard('bureau', icons.desk, 'Retrait au bureau', false)}</div><p class="field-note" id="delivery-note" role="status" hidden></p></fieldset>
        ${textField('address', 'Adresse de livraison', 'type="text" autocomplete="street-address" placeholder="Rue, cité, bâtiment, repère" maxlength="200"', { wide:true })}
        ${textField('note', 'Remarque', `rows="2" maxlength="300" placeholder="${product.photoIds.length > 1 ? 'Modèle vu sur une photo, horaire d’appel…' : 'Horaire d’appel, repère…'}"`, { optional:true, wide:true, tag:'textarea' })}
      </div>
      <dl class="order-summary"><div><dt id="summary-item"></dt><dd id="summary-subtotal"></dd></div><div><dt>Livraison</dt><dd id="summary-fee"></dd></div><div class="order-total"><dt>Total à payer</dt><dd id="summary-total" aria-live="polite"></dd></div></dl>
      <p class="order-alert" id="order-alert" role="alert" hidden></p>
      <button class="order-submit" type="submit"><span>Confirmer la commande</span></button>
    </div>
    <ul class="detail-notes"><li>${icons.cash}Paiement à la livraison</li><li>${icons.truck}Livraison dans les 58 wilayas</li><li>${icons.swap}Échange de taille sous 7 jours</li></ul>
  </form>`;
}

// Accepte 0555 12 34 56, +213 555 12 34 56, 00213… et les chiffres arabes.
function normalizePhone(value){
  let digits = String(value).replace(/[٠-٩]/g, digit => digit.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, digit => digit.charCodeAt(0) - 0x6f0).replace(/\D/g, '');
  digits = digits.replace(/^(?:00)?213(?=0?[567]\d{8}$)/, '');
  if(/^[567]\d{8}$/.test(digits)) digits = `0${digits}`;
  return /^0[567]\d{8}$/.test(digits) ? digits : null;
}
const displayPhone = phone => phone.replace(/(\d{2})(?=\d)/g, '$1 ');

function getDeliveryQuote(rate, mode, subtotal){
  if(!rate || !['domicile', 'bureau'].includes(mode) || (mode === 'bureau' && rate.bureau === 0)) return null;
  return { fee:rate[mode], total:subtotal + rate[mode] };
}

function setupOrderForm(product){
  const form = document.querySelector('#order-form');
  const field = name => form.elements[name];
  const value = name => String(new FormData(form).get(name) ?? '').trim();
  const part = selector => form.querySelector(selector);
  const alertBox = part('#order-alert'), submit = part('[type="submit"]');
  let quantity = 1, rate = null, rateRequest = Promise.resolve(), sending = false, attempt = null;

  const quote = () => getDeliveryQuote(rate, value('deliveryMode'), product.price * quantity);

  function refresh(){
    const subtotal = product.price * quantity;
    const mode = value('deliveryMode'), current = quote();
    part('#order-quantity').textContent = quantity;
    part('[data-step="-1"]').disabled = quantity <= 1;
    part('[data-step="1"]').disabled = quantity >= maxQuantity;
    const choices = [value('color'), value('size')].filter(Boolean).join(', ');
    part('#summary-item').textContent = `${product.name}${choices ? ` (${choices})` : ''}${quantity > 1 ? ` × ${quantity}` : ''}`;
    part('#summary-subtotal').textContent = money(subtotal);
    part('#summary-fee').textContent = current ? money(current.fee) : 'Selon la wilaya';
    part('#summary-total').textContent = current ? money(current.total) : `${money(subtotal)} + livraison`;
    part('[data-fee="domicile"]').textContent = rate ? money(rate.domicile) : 'Selon la wilaya';
    part('[data-fee="bureau"]').textContent = rate ? (rate.bureau ? money(rate.bureau) : 'Indisponible') : 'Selon la wilaya';
    part('#field-address').hidden = mode !== 'domicile';
    field('address').disabled = mode !== 'domicile';
  }

  function applyRate(next){
    rate = next;
    const noDesk = Boolean(rate) && rate.bureau === 0;
    const desk = part('[name="deliveryMode"][value="bureau"]'), note = part('#delivery-note');
    desk.disabled = noDesk;
    if(noDesk && desk.checked) part('[name="deliveryMode"][value="domicile"]').checked = true;
    note.hidden = !noDesk;
    note.textContent = noDesk ? `Pas de retrait au bureau à ${rate.name} : la livraison se fait à domicile.` : '';
    refresh();
  }

  // Le tarif intégré s'affiche tout de suite, puis celui réglé dans l'administration le remplace.
  function chooseWilaya(){
    const base = deliveryRates.find(item => item.code === value('wilaya')) || null;
    applyRate(base);
    rateRequest = base ? store().getDeliveryRate(base.code).then(fresh => { if(value('wilaya') === base.code) applyRate({ ...base, ...fresh }); }).catch(() => {}) : Promise.resolve();
    return rateRequest;
  }

  /* Vérification des champs */
  const checks = {
    color:() => !product.colors.length || value('color') ? '' : 'Choisissez une couleur.',
    size:() => !product.sizes.length || value('size') ? '' : product.category === 'Baskets' ? 'Choisissez votre pointure.' : 'Choisissez votre taille.',
    name:() => value('name').length >= 3 ? '' : 'Écrivez votre nom et votre prénom.',
    phone:() => normalizePhone(value('phone')) ? '' : 'Entrez un numéro à 10 chiffres qui commence par 05, 06 ou 07.',
    wilaya:() => value('wilaya') ? '' : 'Choisissez votre wilaya.',
    commune:() => value('commune').length >= 2 ? '' : 'Écrivez le nom de votre commune.',
    address:() => value('deliveryMode') !== 'domicile' || value('address').length >= 4 ? '' : 'Écrivez votre adresse pour la livraison à domicile.'
  };
  function check(name){
    const message = checks[name]();
    showFieldError(name, message);
    return !message;
  }
  function showFieldError(name, message){
    const box = part(`#error-${name}`);
    if(!box) return;
    box.textContent = message; box.hidden = !message;
    part(`#field-${name}`).classList.toggle('has-error', Boolean(message));
    part(`#field-${name}`).querySelectorAll('input, select').forEach(input => message ? input.setAttribute('aria-invalid', 'true') : input.removeAttribute('aria-invalid'));
  }
  function firstError(){ return Object.keys(checks).filter(name => !check(name))[0]; }

  function showAlert(message){ alertBox.textContent = message; alertBox.hidden = !message; }
  function setSending(state){
    sending = state; submit.disabled = state; submit.classList.toggle('is-sending', state);
    submit.firstElementChild.textContent = state ? 'Envoi en cours…' : 'Confirmer la commande';
  }

  /* Coordonnées gardées pendant la visite, pour commander un deuxième article sans tout ressaisir */
  const remembered = ['name', 'phone', 'wilaya', 'commune', 'address'];
  function remember(){ try { sessionStorage.setItem('moda-client', JSON.stringify(Object.fromEntries([...remembered, 'deliveryMode'].map(name => [name, form.elements[name].value])))); } catch {} }
  function recall(){
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem('moda-client')) || {}; } catch {}
    remembered.forEach(name => { if(typeof saved[name] === 'string') field(name).value = saved[name]; });
    if(saved.deliveryMode === 'bureau') part('[name="deliveryMode"][value="bureau"]').checked = true;
    if(value('wilaya')) chooseWilaya();
  }

  form.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if(step){ quantity = Math.max(1, Math.min(maxQuantity, quantity + Number(step.dataset.step))); refresh(); }
  });
  form.addEventListener('input', event => {
    const name = event.target.name;
    if(name === 'wilaya') chooseWilaya(); else refresh();
    if(name === 'deliveryMode') showFieldError('address', '');
    if(checks[name] && part(`#field-${name}`).classList.contains('has-error')) check(name);
    remember();
  });
  form.addEventListener('focusout', event => { if(['name', 'phone', 'commune', 'address'].includes(event.target.name) && event.target.value.trim()) check(event.target.name); });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if(sending) return;
    showAlert('');
    const invalid = firstError();
    if(invalid){
      const target = part(`#field-${invalid}`);
      target.querySelector('input:not(:disabled), select, textarea').focus({ preventScroll:true });
      target.scrollIntoView({ block:'center', behavior:'smooth' });
      return;
    }
    setSending(true);
    const shownTotal = quote()?.total;
    await rateRequest;
    if(firstError() || quote()?.total !== shownTotal){
      setSending(false);
      showAlert('Le tarif de livraison vient d’être mis à jour. Vérifiez le total puis confirmez à nouveau.');
      return;
    }
    const order = buildOrder();
    const signature = JSON.stringify(order);
    if(attempt?.signature !== signature) attempt = { id:store().newOrderId(), signature, uncertain:false };
    try {
      await store().createOrder(attempt.id, { ...order, reference:attempt.id.slice(0, 6) });
      showConfirmation(attempt.id, order);
    } catch(error) {
      console.warn('Commande Moda :', error.code, error.message);
      await handleFailure(error, order);
    } finally { if(form.isConnected) setSending(false); }
  });

  function buildOrder(){
    const subtotal = product.price * quantity, { fee, total } = quote(), mode = value('deliveryMode');
    return {
      items:[{ id:product.id, name:product.name, price:product.price, qty:quantity, color:value('color'), size:value('size'), category:product.category || '' }],
      customer:{ name:value('name'), phone:normalizePhone(value('phone')), wilaya:rate.code, wilayaName:rate.name, commune:value('commune'), deliveryMode:mode, address:mode === 'domicile' ? value('address') : '', note:value('note') },
      subtotal, deliveryFee:fee, total
    };
  }

  async function handleFailure(error, order){
    // Un envoi coupé a pu aboutir : dans ce cas le renvoi est refusé car la commande existe déjà.
    if(error.code === 'ALREADY_EXISTS'){ showConfirmation(attempt.id, order); return; }
    if(error.code === 'NETWORK'){ attempt.uncertain = true; showAlert('La connexion a été coupée. Vos informations sont conservées : appuyez à nouveau pour renvoyer la commande.'); return; }
    if(error.code === 'PERMISSION_DENIED'){
      const before = `${product.price}/${quote()?.total}`;
      try {
        const fresh = await store().getProduct(product.id);
        if(!fresh){ showAlert('Ce produit vient d’être retiré du catalogue. Votre commande n’a pas été envoyée.'); return; }
        product.price = Number(fresh.price) || product.price;
        await chooseWilaya();
      } catch { showAlert('La connexion a été coupée. Appuyez à nouveau pour renvoyer la commande.'); return; }
      document.querySelector('.detail-price').textContent = document.querySelector('.order-bar strong').textContent = money(product.price);
      refresh();
      if(`${product.price}/${quote()?.total}` !== before){ attempt = null; showAlert('Le tarif vient de changer. Vérifiez le nouveau total puis confirmez à nouveau.'); return; }
      if(attempt.uncertain){ showConfirmation(attempt.id, order); return; }
    }
    showAlert('La commande n’a pas pu être enregistrée. Réessayez dans un instant ou écrivez-nous sur Instagram : @modaaffaire_dz.');
  }

  function showConfirmation(id, order){
    const { customer, items:[item] } = order;
    const details = [item.color, item.size && `taille ${item.size}`, `quantité ${item.qty}`].filter(Boolean).join(', ');
    const place = [customer.address, customer.commune, customer.wilayaName].filter(Boolean).join(', ');
    form.outerHTML = `<section class="order-done" id="order-form" tabindex="-1" aria-labelledby="order-done-title"><span class="order-done-mark">${icons.check}</span><h2 id="order-done-title">Commande enregistrée</h2><p>Merci <span dir="auto">${escapeHtml(customer.name)}</span>. Nous vous contacterons au <strong>${displayPhone(customer.phone)}</strong> pour confirmer la livraison.</p><dl class="order-summary"><div><dt>Référence</dt><dd>${id.slice(0, 6)}</dd></div><div><dt>Article</dt><dd><span dir="auto">${escapeHtml(item.name)}</span><small>${escapeHtml(details)}</small></dd></div><div><dt>${customer.deliveryMode === 'bureau' ? 'Retrait au bureau' : 'Livraison à domicile'}</dt><dd><span dir="auto">${escapeHtml(place)}</span><small>${money(order.deliveryFee)}</small></dd></div><div class="order-total"><dt>Total à payer à la livraison</dt><dd>${money(order.total)}</dd></div></dl><a class="order-submit" href="${categoryUrl(product.category)}">Continuer mes achats</a></section>`;
    document.querySelector('.order-bar')?.remove();
    const done = document.querySelector('#order-form');
    done.focus({ preventScroll:true });
    done.scrollIntoView({ block:'start', behavior:'smooth' });
  }

  // La barre du bas s'efface dès que le formulaire est à l'écran.
  const bar = document.querySelector('.order-bar');
  if('IntersectionObserver' in window) new IntersectionObserver(([entry]) => bar.classList.toggle('is-hidden', entry.isIntersecting || entry.boundingClientRect.top < 0), { rootMargin:'0px 0px -25% 0px' }).observe(form);
  recall();
  refresh();
}

/* ---------- Démarrage ---------- */

function initScrollReveal(){
  const items = document.querySelectorAll('.reveal');
  // Seuil à zéro : une section plus haute que l'écran doit aussi apparaître.
  whenVisible(items, item => item.classList.add('visible'), { threshold:0, rootMargin:'0px 0px -30px' });
}

function start(){
  try { localStorage.removeItem('moda-cart'); } catch {}
  if(page === 'home') renderHome();
  if(page === 'category') renderCategory();
  if(page === 'product') renderProduct();
  initScrollReveal();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
