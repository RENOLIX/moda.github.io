// Vérifie la commande depuis une page produit, la boutique sur téléphone et le
// suivi des commandes dans l'administration, avec une base simulée.
const assert = require('node:assert/strict');
const { adminFirebaseMock, startShop, mockAdmin, mockStore } = require('./shop-harness.cjs');

const sweat = { name:'Sweat test', price:3200, category:'Vêtements', colors:['Noir baije bleu'], sizes:['M', 'L', 'XL'], image:'public/hoodie-essentiel.png', description:'Première ligne\nDeuxième ligne', badge:null };
const catalogue = () => ({
  'products/sweat':{ ...sweat },
  'products/basket':{ name:'Basket <img src=x onerror=window.__pirate=1>', price:4500, category:'Baskets', colors:[], sizes:['41', '42'], image:'public/basket-01.jpeg', badge:'NOUVEAU' },
  ...Object.fromEntries(Array.from({ length:40 }, (_, i) => [`products/modele-${i}`, { name:`Modèle ${i}`, price:4000 + i, category:'Baskets', colors:['Noir / Gris'], sizes:['42'], image:'public/basket-02.jpeg' }])),
  'deliveryRates/16':{ name:'Alger', domicile:500, bureau:300 },
  'deliveryRates/37':{ name:'Tindouf', domicile:1650, bureau:0 }
});
const digits = text => text.replace(/\D/g, '');

const checks = {
  async 'commande complète sur téléphone'({ page, store, base }){
    await page.goto(`${base}/produit.html?id=sweat`);
    const send = page.getByRole('button', { name:'Confirmer la commande' });
    assert.deepEqual(await page.locator('[name=color]').evaluateAll(all => all.map(input => input.value)), ['Noir', 'Beige', 'Bleu']);
    await page.locator('.order-bar a').click();
    await send.click();
    for(const name of ['color', 'size', 'name', 'phone', 'wilaya', 'commune', 'address']) assert.equal(await page.locator(`#error-${name}`).isVisible(), true, name);
    assert.equal(await page.evaluate(() => document.activeElement.name), 'color');
    assert.equal(store.orders.length, 0);
    await page.getByRole('radio', { name:'Beige' }).check();
    await page.getByRole('radio', { name:'L', exact:true }).check();
    await page.getByRole('button', { name:'Augmenter la quantité' }).click();
    await page.getByLabel('Nom et prénom').fill('Amine Test');
    await page.getByLabel('Téléphone').fill('0455');
    await page.getByLabel('Commune', { exact:true }).fill('Kouba');
    assert.match(await page.locator('#error-phone').textContent(), /10 chiffres/);
    await page.getByLabel('Téléphone').fill('+213 0555 12 34 56');
    assert.equal(await page.locator('#error-phone').isVisible(), false);
    // Tindouf n'a pas de bureau : le choix bascule sur la livraison à domicile.
    await page.getByLabel('Wilaya', { exact:true }).selectOption('16');
    await page.getByRole('radio', { name:/Retrait au bureau/ }).check();
    assert.equal(await page.locator('#field-address').isVisible(), false);
    await page.getByLabel('Wilaya', { exact:true }).selectOption('37');
    assert.equal(await page.locator('[value=bureau]').isDisabled(), true);
    assert.equal(await page.locator('[value=domicile]').isChecked(), true);
    // Alger : le tarif de l'administration (500) remplace le tarif intégré (450).
    await page.getByLabel('Wilaya', { exact:true }).selectOption('16');
    await page.waitForFunction(() => document.querySelector('#summary-total').textContent.replace(/\D/g, '') === '6900');
    await page.getByLabel('Adresse de livraison').fill('Cité 200 logements');
    await page.getByLabel('Remarque').fill('Appeler après 17h');
    await send.dblclick();
    await page.getByRole('heading', { name:'Commande enregistrée' }).waitFor();
    assert.equal(store.orders.length, 1);
    const { write, id, ...order } = store.orders[0];
    assert.deepEqual(order, {
      items:[{ id:'sweat', name:'Sweat test', price:3200, qty:2, color:'Beige', size:'L', category:'Vêtements' }],
      customer:{ name:'Amine Test', phone:'0555123456', wilaya:'16', wilayaName:'Alger', commune:'Kouba', deliveryMode:'domicile', address:'Cité 200 logements', note:'Appeler après 17h' },
      subtotal:6400, deliveryFee:500, total:6900, reference:id.slice(0, 6), status:'Nouvelle'
    });
    assert.deepEqual(write.currentDocument, { exists:false });
    assert.equal(write.updateTransforms[0].setToServerValue, 'REQUEST_TIME');
    assert.equal(digits(await page.locator('.order-done .order-total dd').textContent()), '6900');
    assert.equal(await page.locator('.order-bar').count(), 0);
    // Deuxième article : les coordonnées sont déjà remplies.
    await page.goto(`${base}/produit.html?id=basket`);
    assert.equal(await page.getByLabel('Téléphone').inputValue(), '+213 0555 12 34 56');
    assert.equal(await page.getByLabel('Wilaya', { exact:true }).inputValue(), '16');
    assert.equal(await page.evaluate(() => window.__pirate), undefined);
  },

  async 'coupure réseau et changement de prix'({ page, store, base }){
    await page.goto(`${base}/produit.html?id=basket`);
    await page.getByRole('radio', { name:'42' }).check();
    await page.getByLabel('Nom et prénom').fill('محمد أمين');
    await page.getByLabel('Téléphone').fill('٠٦٦١٢٣٤٥٦٧');
    await page.getByLabel('Wilaya', { exact:true }).selectOption('16');
    await page.getByLabel('Commune', { exact:true }).fill('Kouba');
    await page.getByRole('radio', { name:/Retrait au bureau/ }).check();
    const send = page.getByRole('button', { name:'Confirmer la commande' }), alert = page.locator('#order-alert');
    const sent = [];
    store.onCommit = order => { sent.push(order); return 'PERMISSION_DENIED'; };
    store.data['products/basket'].price = 4900;
    await send.click();
    await page.waitForFunction(() => /tarif vient de changer/.test(document.querySelector('#order-alert').textContent));
    assert.equal(digits(await page.locator('#summary-total').textContent()), '5200');
    store.onCommit = order => { sent.push(order); return 'abort'; };
    await send.click();
    await page.waitForFunction(() => /connexion a été coupée/.test(document.querySelector('#order-alert').textContent));
    assert.equal(await page.getByLabel('Commune', { exact:true }).inputValue(), 'Kouba');
    // Le premier envoi avait abouti : le renvoi garde le même numéro et confirme la commande.
    store.onCommit = order => { sent.push(order); return 'ALREADY_EXISTS'; };
    await send.click();
    await page.getByRole('heading', { name:'Commande enregistrée' }).waitFor();
    assert.equal(sent[1].id, sent[2].id);
    assert.notEqual(sent[0].id, sent[1].id);
    assert.equal(sent[2].customer.phone, '0661234567');
    assert.equal(sent[2].customer.address, '');
    assert.equal(sent[2].total, 5200);
  },

  async 'accueil, menu, recherche et anciens liens'({ page, store, base }){
    await page.goto(`${base}/panier.html`);
    await page.waitForURL(`${base}/`);
    await page.locator('#home-grid .product-card:not(.is-skeleton)').first().waitFor();
    assert.equal(await page.locator('#home-grid .product-card').count(), 42);
    assert.equal(await page.locator('[href*=panier], .cart-count').count(), 0);
    assert.equal(store.requests.filter(request => request.startsWith('/products?')).every(request => !request.includes('mask.fieldPaths=image')), true);
    // Une grille plus haute que l'écran doit apparaître sur un petit téléphone.
    await page.locator('#home-grid .product-card').nth(6).scrollIntoViewIfNeeded();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#nouveautes')).opacity === '1');
    await page.waitForFunction(() => document.querySelectorAll('#home-grid .product-card')[6].querySelector('img').naturalWidth > 0);
    assert.ok(store.requests.filter(request => request.endsWith('mask.fieldPaths=image')).length < 30);
    await page.evaluate(() => scrollTo({ top:0, behavior:'instant' }));
    await page.getByRole('button', { name:'Menu' }).click();
    await page.waitForTimeout(350);
    const menu = await page.locator('.nav-links').boundingBox();
    assert.ok(menu.height > 500 && Math.round(menu.x) === 0);
    await page.locator('.nav-links').getByText('Nouveautés').click();
    assert.equal(await page.evaluate(() => document.body.classList.contains('menu-open')), false);
    await page.evaluate(() => scrollTo({ top:0, behavior:'instant' }));
    await page.getByRole('button', { name:'Rechercher un produit' }).click();
    await page.locator('#search-input').fill('modele 17');
    await page.locator('.search-results a').click();
    await page.waitForURL(/id=modele-17/);
  },

  async 'produit introuvable et boutique hors ligne'({ page, store, base }){
    await page.goto(`${base}/produit.html?id=supprime`);
    await page.getByRole('heading', { name:'Ce produit n’est plus disponible' }).waitFor();
    store.failure = true;
    await page.goto(`${base}/produit.html?id=sweat`);
    await page.getByRole('heading', { name:'Le produit ne s’affiche pas' }).waitFor();
    store.failure = false;
    await page.getByRole('button', { name:'Réessayer' }).click();
    await page.getByRole('heading', { name:'Sweat test' }).waitFor();
    store.failure = true;
    await page.goto(`${base}/baskets.html`);
    await page.getByText('Le catalogue ne s’affiche pas').waitFor();
    store.failure = false;
    await page.getByRole('button', { name:'Réessayer' }).click();
    await page.locator('#category-grid .product-card:not(.is-skeleton)').first().waitFor();
    assert.equal(await page.locator('#category-grid .product-card').count(), 41);
  },

  async 'couleurs, de l’administration à la commande'({ page, store, base }){
    // Saisie réelle depuis un téléphone : deux espaces de suite y deviennent un point.
    const basket = { ...sweat, name:'Air test', category:'Baskets', sizes:['42'], colors:['gris.  bleu nuit.  Noir cuir.  Noir gris'] };
    const choices = () => page.locator('[name=color]').evaluateAll(all => all.map(input => input.value));
    store.data['products/air'] = basket;
    await page.goto(`${base}/produit.html?id=air`);
    await page.locator('[name=color]').first().waitFor({ state:'attached' });
    assert.deepEqual(await choices(), ['Gris', 'Bleu nuit', 'Noir cuir', 'Noir / Gris']);
    assert.equal(await page.locator('[name=color]:checked').count(), 0);

    await page.addInitScript(seed => { window.__photoSeed = seed; }, [['products/air', basket]]);
    await mockAdmin(page, base, adminFirebaseMock(null));
    await page.goto(`${base}/admin.html`);
    const edit = async () => { await page.getByRole('button', { name:'Produits', exact:true }).click(); await page.locator('[data-edit=air]').click(); };
    const ticked = () => page.locator('[name=colors]:checked').evaluateAll(all => all.map(input => input.value));
    const save = async () => { await page.getByRole('button', { name:'Enregistrer les modifications' }).click(); await page.locator('#product-form').waitFor({ state:'detached' }); return page.evaluate(() => window.__photosTest.data.get('products/air').colors); };
    await edit();
    assert.deepEqual(await ticked(), ['Gris', 'Bleu nuit', 'Noir cuir', 'Noir / Gris']);
    await page.getByRole('checkbox', { name:'Gris', exact:true }).uncheck();
    await page.getByRole('checkbox', { name:'Blanc', exact:true }).check();
    const other = page.getByLabel('Ajouter une autre couleur');
    // Entrée ajoute la couleur sans enregistrer le produit ; « vert » coche la case existante.
    await other.fill('vert. Camel');
    await other.press('Enter');
    assert.equal(await page.locator('#product-form').count(), 1);
    assert.equal(await page.locator('[name=colors][value=Vert]').count(), 1);
    assert.match(await page.locator('#color-preview').textContent(), /6 couleurs/);
    // Une couleur écrite sans toucher « Ajouter » n'est pas perdue.
    await other.fill('rouge foncé');
    const saved = await save();
    assert.deepEqual(saved, ['Bleu nuit', 'Noir cuir', 'Noir / Gris', 'Blanc', 'Vert', 'Camel', 'Rouge foncé']);

    store.data['products/air'].colors = saved;
    await page.goto(`${base}/produit.html?id=air`);
    await page.locator('[name=color]').first().waitFor({ state:'attached' });
    assert.deepEqual(await choices(), saved);
    await page.getByRole('radio', { name:'Noir / Gris', exact:true }).check();
    await page.getByLabel('Nom et prénom').fill('Amine Test');
    await page.getByLabel('Téléphone').fill('0555123456');
    await page.getByLabel('Wilaya', { exact:true }).selectOption('16');
    await page.getByLabel('Commune', { exact:true }).fill('Kouba');
    await page.getByLabel('Adresse de livraison').fill('Cité 200 logements');
    await page.getByRole('button', { name:'Confirmer la commande' }).click();
    await page.getByRole('heading', { name:'Commande enregistrée' }).waitFor();
    assert.equal(store.orders[0].items[0].color, 'Noir / Gris');

    // Toutes les couleurs décochées : plus de choix à faire pour le client.
    await page.goto(`${base}/admin.html`);
    await edit();
    for(const box of await page.locator('[name=colors]:checked').all().then(all => all.reverse())) await box.uncheck();
    assert.deepEqual(await save(), []);
    store.data['products/air'].colors = [];
    await page.goto(`${base}/produit.html?id=air`);
    await page.locator('[name=size]').first().waitFor({ state:'attached' });
    assert.equal(await page.locator('#field-color').count(), 0);
  },

  async 'commandes et tarifs dans l’administration'({ page, base }){
    const pirate = '"><img src=x onerror="window.__pirate=1">';
    const order = { items:[{ id:'supprime', name:'Sweat test', price:3200, qty:pirate, color:'Beige', size:'L', image:pirate }], customer:{ name:'Amine Test', phone:'0555123456', wilaya:'16', wilayaName:'Alger', commune:'Kouba', deliveryMode:'domicile', address:'Cité 200 logements', note:'Appeler après 17h' }, subtotal:6400, deliveryFee:500, total:6900, reference:'ABC234', status:'Nouvelle' };
    await page.addInitScript(seed => { window.__photoSeed = seed; }, [['products/sweat', sweat], ['orders/commande-1', order], ['deliveryRates/16', { name:'Alger', domicile:500, bureau:300 }]]);
    await mockAdmin(page, base, adminFirebaseMock(null));
    await page.goto(`${base}/admin.html`);
    const status = () => page.evaluate(() => window.__photosTest.data.get('orders/commande-1').status);
    await page.locator('#overview .order-status').selectOption('Confirmée');
    assert.equal(await status(), 'Confirmée');
    await page.locator('#overview .order-open').click();
    const detail = await page.locator('.order-detail').innerText();
    for(const text of ['ABC234', 'Kouba', 'Cité 200 logements', 'Appeler après 17h', 'Taille L']) assert.ok(detail.includes(text), text);
    assert.equal(await page.locator('.phone-link').getAttribute('href'), 'tel:0555123456');
    await page.getByRole('button', { name:'Livraison', exact:true }).click();
    await page.locator('[data-field=domicile]').fill('650');
    await page.evaluate(() => window.__photosTest.notify());
    assert.equal(await page.locator('[data-field=domicile]').inputValue(), '650');
    await page.getByRole('button', { name:'Enregistrer les tarifs' }).click();
    await page.waitForFunction(() => window.__photosTest.data.get('deliveryRates/16').domicile === 650);
    assert.equal(await page.evaluate(() => window.__pirate), undefined);
  }
};

(async () => {
  const shop = await startShop();
  try {
    await Promise.all(Object.entries(checks).map(async ([name, check]) => {
      const context = await shop.browser.newContext({ viewport:{ width:375, height:667 }, hasTouch:true, isMobile:true });
      context.setDefaultTimeout(6000);
      const page = await context.newPage(), errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const store = await mockStore(page, catalogue());
      try {
        await check({ page, store, base:shop.base });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'débordement horizontal');
        assert.deepEqual(errors, []);
        console.log(`OK  ${name}`);
      } catch(error) { process.exitCode = 1; console.error(`KO  ${name}\n${error.stack}`); }
    }));
  } finally { await shop.close(); }
})();
