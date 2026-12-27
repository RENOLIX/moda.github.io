// Browser regression check using an isolated in-memory Firebase adapter.
// No test products or images are written to the live shop.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { adminFirebaseMock, startShop, mockAdmin, mockStore } = require('./shop-harness.cjs');
const directory = path.resolve(__dirname, '..');
const fixture = {
  id: 'test-basket', name: 'Basket de test', category: 'Baskets', price: 8900,
  image: '/public/basket-01.jpeg', description:'Basket urbaine à semelle épaisse.', colors: ['Noir'], sizes: ['39','40','41','42','43']
};
(async()=>{
  const { base, browser, close } = await startShop();
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try{
    await mockAdmin(page, base, adminFirebaseMock(fixture));
    await page.goto(`${base}/admin.html`);
    await page.getByRole('button',{name:'Produits',exact:true}).click();
    await page.getByRole('button',{name:'Ajouter un nouveau produit'}).click();
    await page.locator('[name=name]').fill('Basket multi photos');
    await page.locator('[name=price]').fill('7200');
    await page.locator('#product-photo-input').setInputFiles([
      path.join(directory,'public/basket-01.jpeg'),path.join(directory,'public/basket-02.jpeg'),path.join(directory,'public/basket-03.jpeg')
    ]);
    await page.locator('.photo-preview').nth(2).waitFor();
    assert.equal(await page.locator('.photo-preview').count(),3);
    await page.getByRole('button',{name:'Mettre en principale'}).last().click();
    await page.getByRole('button',{name:'Supprimer la photo 2',exact:true}).click();
    assert.equal(await page.locator('.photo-preview').count(),2);
    // An incoming order/catalog snapshot must not erase the current form.
    await page.evaluate(()=>window.__photosTest.notify());
    assert.equal(await page.locator('[name=name]').inputValue(),'Basket multi photos');
    const artifacts=path.join(directory,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
    await page.locator('#product-photos').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(artifacts,'admin-photos-desktop.png')});
    await page.setViewportSize({width:390,height:950});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.locator('#product-photos').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(artifacts,'admin-photos-mobile.png')});
    await page.setViewportSize({width:1440,height:1000});
    await page.getByRole('button',{name:'Ajouter le produit',exact:true}).click();
    await page.locator('#product-form').waitFor({state:'detached'});
    let saved=await page.evaluate(()=>[...window.__photosTest.data].find(([key,v])=>key.split('/').length===2&&v.name==='Basket multi photos'));
    assert.equal(saved[1].photoIds.length,2);
    const productId=saved[0].split('/')[1];
    // Reload the saved photos, remove one, add another, then persist the edit.
    await page.locator(`[data-edit="${productId}"]`).click();
    await page.waitForFunction(()=>document.querySelector('#photo-status')?.textContent.startsWith('2 /'));
    await page.getByRole('button',{name:'Supprimer la photo 1',exact:true}).click();
    await page.locator('#product-photo-input').setInputFiles(path.join(directory,'public/basket-04.jpeg'));
    await page.waitForFunction(()=>document.querySelector('#photo-status')?.textContent.startsWith('2 /'));
    await page.getByRole('button',{name:'Enregistrer les modifications'}).click();
    await page.locator('#product-form').waitFor({state:'detached'});
    const state=await page.evaluate(id=>({product:window.__photosTest.data.get('products/'+id),photos:[...window.__photosTest.data.keys()].filter(k=>k.startsWith('products/'+id+'/photos/'))}),productId);
    assert.equal(state.photos.length,2);
    assert.equal(state.product.photoIds.length,2);
    assert.notEqual(state.product.photoIds[0],saved[1].photoIds[0]);
    // Legacy one-photo products remain editable, and failed writes keep the draft.
    await page.locator('[data-edit="test-basket"]').click();
    assert.equal(await page.locator('.photo-preview').count(),1);
    await page.locator('[name=description]').fill('Modification conservée');
    await page.evaluate(()=>{window.__photosTest.failCommit=true;});
    await page.getByRole('button',{name:'Enregistrer les modifications'}).click();
    await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('interrompue'));
    assert.equal(await page.locator('[name=description]').inputValue(),'Modification conservée');
    assert.equal(await page.getByRole('button',{name:'Enregistrer les modifications'}).isEnabled(),true);
    await page.evaluate(()=>{window.__photosTest.failCommit=false;});
    await page.getByRole('button',{name:'Annuler',exact:true}).click();
    // Product gallery, framing, keyboard and mobile navigation.
    const seed=await page.evaluate(()=>[...window.__photosTest.data]);
    await mockStore(page, Object.fromEntries(seed));
    await page.goto(`${base}/produit.html?id=${productId}`);
    await page.waitForSelector('.product-main-image');
    await page.waitForSelector('.product-thumbnails button');
    assert.equal(await page.locator('.product-thumbnails button').count(),2);
    await page.getByRole('button',{name:'Voir la photo 2',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('.gallery-counter').textContent==='2 / 2'&&document.querySelector('.product-main-image').src.startsWith('data:image/jpeg;base64,'));
    await page.getByRole('button',{name:'Photo suivante',exact:true}).click();
    assert.equal(await page.locator('.gallery-counter').textContent(),'1 / 2');
    await page.locator('.product-gallery-stage').focus();await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('.gallery-counter').textContent(),'2 / 2');
    await page.locator('.product-gallery').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(artifacts,'gallery-desktop.png')});
    for(const width of [1440,390]){
      await page.setViewportSize({width,height:950});
      const frame=await page.locator('.product-main-image').evaluate(el=>({fit:getComputedStyle(el).objectFit,image:el.getBoundingClientRect().toJSON(),stage:el.parentElement.getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth>innerWidth}));
      assert.equal(frame.fit,'contain');assert.equal(frame.overflow,false);
      assert.equal(Math.round(frame.image.height),Math.round(frame.stage.height));
      assert.equal(Math.round(frame.image.width),Math.round(frame.stage.width));
    }
    await page.getByRole('button',{name:'Voir la photo 1',exact:true}).click();
    await page.locator('.product-gallery').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(artifacts,'gallery-mobile.png')});
    assert.deepEqual(errors,[]);
    console.log('PASS: create/edit, upload multiple photos, delete, cover, legacy product, save failure, preserved draft, gallery controls, desktop/mobile framing.');
  }finally{await close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
