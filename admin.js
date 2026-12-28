import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import { collection, doc, getDoc, getDocs, onSnapshot, orderBy, query, serverTimestamp, updateDoc, writeBatch } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';

const root = document.querySelector('#admin-app');
const money = n => `${new Intl.NumberFormat('fr-DZ').format(Number(n || 0))} DA`;
const { common: commonColors, plain, split: splitColors, swatch } = window.ModaColors;
const shoeSizes = ['35','36','37','38','39','40','41','42','43','44','45','46'];
const clothingSizes = ['XS','S','M','L','XL','2XL','3XL','4XL','5XL'];
let products = [], orders = [], rates = [], editingId = null, creatingProduct = false, selectedOrderId = null, subscriptions = [];
const maxProductPhotos = 12;
let photoDraft = [], originalPhotoIds = [], photoBusy = false, photoLoadError = false, photoSession = 0, productSaving = false;

function loginView(message='') { root.innerHTML = `<section class="login"><div class="login-card"><span class="brand-kicker">Moda Afair · administration</span><h1>Gérer la boutique.</h1><p>Connectez-vous pour piloter le catalogue, les commandes et la livraison.</p><form id="login-form" class="form"><div class="field"><label for="email">Adresse e-mail</label><input id="email" type="email" autocomplete="email" required></div><div class="field"><label for="password">Mot de passe</label><input id="password" type="password" autocomplete="current-password" required></div><button class="btn-admin">Se connecter</button></form><p class="notice">${message}</p></div></section>`; document.querySelector('#login-form').addEventListener('submit', login); }
async function login(event) { event.preventDefault(); const email=document.querySelector('#email').value.trim(); const password=document.querySelector('#password').value; try { await signInWithEmailAndPassword(auth,email,password); } catch(error) { loginView('Identifiants incorrects ou compte non autorisé.'); } }
function shell(user) { root.innerHTML = `<div class="dashboard"><aside class="sidebar"><div class="sidebar-logo"><span>Back office</span><strong>MODA AFAIR</strong></div><nav class="side-nav"><button class="active" data-view="overview">Vue d’ensemble</button><button data-view="products">Produits</button><button data-view="orders">Commandes</button><button data-view="shipping">Livraison</button></nav><div class="sidebar-footer"><button class="btn-admin secondary" id="signout">Déconnexion</button></div></aside><section class="main-panel"><header class="topbar"><div class="admin-title"><span class="brand-kicker">Bonjour ${escapeHtml(user.email)}</span><h1 id="view-title">Vue d’ensemble</h1><p id="view-subtitle">Le pilotage simple de votre boutique.</p></div></header><div id="overview" class="admin-view active"></div><div id="products" class="admin-view"></div><div id="orders" class="admin-view"></div><div id="shipping" class="admin-view"></div></section></div><div class="toast-admin" id="toast"></div>`; document.querySelector('#signout').onclick=()=>signOut(auth); document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>showView(button.dataset.view)); renderAll(); }
function showView(view){ if(selectedOrderId){selectedOrderId=null;renderOrders();}document.querySelectorAll('.admin-view').forEach(el=>el.classList.toggle('active',el.id===view)); document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===view)); const titles={overview:['Vue d’ensemble','Le pilotage simple de votre boutique.'],products:['Produits','Ajoutez, modifiez ou retirez vos articles.'],orders:['Commandes','Suivez les commandes dès leur arrivée.'],shipping:['Livraison','Tarifs domicile et bureau par wilaya.']}; document.querySelector('#view-title').textContent=titles[view][0];document.querySelector('#view-subtitle').textContent=titles[view][1]; }
function toast(text){const el=document.querySelector('#toast');if(!el)return;el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3200)}
function renderAll(){if(!document.querySelector('.dashboard'))return;renderOverview();renderProducts();renderOrders();renderShipping();}
function renderOverview(){const pending=orders.filter(o=>o.status==='Nouvelle').length;document.querySelector('#overview').innerHTML=`<div class="stats"><div class="stat"><span>Produits en ligne</span><strong>${products.length}</strong></div><div class="stat"><span>Nouvelles commandes</span><strong>${pending}</strong></div><div class="stat"><span>Wilayas configurées</span><strong>${rates.length}/58</strong></div></div><div class="panel"><div class="panel-head"><h2>Dernières commandes</h2><button class="small-btn" onclick="document.querySelector('[data-view=orders]').click()">Voir tout</button></div>${orders.length?orders.slice(0,5).map(orderMini).join(''):'<div class="empty-admin">Aucune commande reçue pour l’instant.</div>'}</div>`;bindOrderRows(document.querySelector('#overview'));}
function sizeInputs(category,selected=[]){const sizes=category==='Vêtements'?clothingSizes:shoeSizes;const defaults=category==='Vêtements'?['S','M','L','XL']:['39','40','41','42','43'];const active=selected.length?selected:defaults;return sizes.map(size=>`<label class="size-check"><input type="checkbox" name="sizes" value="${size}" ${active.includes(size)?'checked':''}>${size}</label>`).join('')}
function updateSizeInputs(category){const previous=[...document.querySelectorAll('[name=sizes]:checked')].map(input=>input.value);const allowed=category==='Vêtements'?clothingSizes:shoeSizes;document.querySelector('#size-options').innerHTML=sizeInputs(category,previous.filter(size=>allowed.includes(size)))}
function colorCheck(name,checked){const tone=swatch(name);return `<label class="size-check color-check"><input type="checkbox" name="colors" value="${escapeHtml(name)}" ${checked?'checked':''}>${tone?`<i style="background:${tone}"></i>`:''}<span dir="auto">${escapeHtml(name)}</span></label>`}
function colorInputs(saved){const chosen=splitColors(saved||[]),taken=new Set(chosen.map(plain));return chosen.map(name=>colorCheck(name,true)).join('')+commonColors.filter(name=>!taken.has(plain(name))).map(name=>colorCheck(name,false)).join('')}
function addTypedColors(){
  const input=document.querySelector('#new-color'),options=document.querySelector('#color-options');
  splitColors(input.value).forEach(name=>{const known=[...options.querySelectorAll('input')].find(box=>plain(box.value)===plain(name));if(known)known.checked=true;else options.insertAdjacentHTML('beforeend',colorCheck(name,true))});
  input.value='';renderColorPreview();
}
function renderColorPreview(){
  const preview=document.querySelector('#color-preview');if(!preview)return;
  const names=[...document.querySelectorAll('[name=colors]:checked')].map(box=>box.value);
  preview.textContent=names.length>1?`Le client choisira entre ${names.length} couleurs : ${names.join(', ')}.`:names.length?`Une seule couleur : ${names[0]}. Elle sera déjà sélectionnée pour le client.`:'Aucune couleur cochée : la page du produit n’affichera pas de choix de couleur.';
}
function productForm(){
  if(!editingId&&!creatingProduct)return '';
  const editing=editingId&&products.find(p=>p.id===editingId);
  const category=editing?.category||'Baskets';
  return `<div class="panel"><div class="panel-head"><h2>${editing?'Modifier le produit':'Nouveau produit'}</h2><button type="button" class="small-btn" id="cancel-edit">Annuler</button></div><form id="product-form" class="product-form"><div class="field"><label>Nom du produit</label><input name="name" required value="${editing?escapeHtml(editing.name):''}"></div><div class="field"><label>Prix (DA)</label><input name="price" type="number" min="0" required value="${editing?.price||''}"></div><div class="field"><label>Catégorie</label><select name="category"><option ${category==='Baskets'?'selected':''}>Baskets</option><option ${category==='Vêtements'?'selected':''}>Vêtements</option></select></div><div class="field wide" role="group" aria-labelledby="colors-title"><span class="field-title" id="colors-title">Couleurs au choix du client</span><div class="sizes" id="color-options">${colorInputs(editing?.colors)}</div><div class="color-add"><input id="new-color" type="text" maxlength="100" enterkeyhint="done" autocomplete="off" aria-label="Ajouter une autre couleur" placeholder="Autre couleur, ex. Bleu nuit"><button type="button" class="small-btn" id="add-color">Ajouter</button></div><p class="upload-note">Pour un modèle bicolore, écrivez « Noir / Gris ».</p><p class="color-preview" id="color-preview" role="status" aria-live="polite"></p></div><div class="field wide"><label>Description</label><textarea name="description" placeholder="Décrivez le produit…">${editing?escapeHtml(editing.description||''):''}</textarea></div><div class="field wide"><label for="product-photo-input">Photos du produit</label><input id="product-photo-input" name="images" type="file" accept="image/*" multiple><p class="upload-note">Sélectionnez plusieurs photos depuis votre PC ou téléphone (jusqu’à ${maxProductPhotos}). La première est la photo principale.</p><p id="photo-status" class="upload-note" role="status" aria-live="polite"></p><div id="product-photos" class="product-photos"></div></div><div class="field wide"><label>Tailles disponibles</label><div class="sizes" id="size-options">${sizeInputs(category,editing?.sizes||[])}</div></div><div class="form-actions wide"><button class="btn-admin" type="submit">${editing?'Enregistrer les modifications':'Ajouter le produit'}</button></div></form></div>`;
}
function renderProducts(force=false){
  const panel=document.querySelector('#products');
  if(!panel || (!force && panel.querySelector('#product-form')))return;
  panel.innerHTML=`<div class="panel"><div class="panel-head"><h2>Produits</h2><button class="btn-admin" id="new-product">Ajouter un nouveau produit</button></div><p class="upload-note">Créez un produit, importez ses photos, puis choisissez les tailles disponibles.</p></div>${productForm()}<div class="panel"><div class="panel-head"><h2>Catalogue (${products.length})</h2>${products.length?'':'<button class="small-btn" id="import-catalog">Importer le catalogue actuel</button>'}</div><div class="products-list">${products.length?products.map(p=>`<article class="product-row"><img src="${escapeHtml(p.image)}" alt=""><div><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.category)} · ${money(p.price)} · ${escapeHtml((p.sizes||[]).join(', '))} · ${p.photoIds?.length||1} photo(s)</span></div><button class="small-btn" data-edit="${p.id}">Modifier</button><button class="small-btn delete" data-delete="${p.id}">Supprimer</button></article>`).join(''):'<div class="empty-admin">Le catalogue est vide. Importez les produits déjà en ligne pour pouvoir ensuite les modifier ou les supprimer.</div>'}</div></div>`;
  panel.querySelector('#new-product').onclick=()=>openProductForm();
  panel.querySelector('#product-form')?.addEventListener('submit',saveProduct);
  panel.querySelector('#product-photo-input')?.addEventListener('change',addProductPhotos);
  panel.querySelector('[name=category]')?.addEventListener('change',event=>updateSizeInputs(event.target.value));
  panel.querySelector('#color-options')?.addEventListener('change',renderColorPreview);
  panel.querySelector('#add-color')?.addEventListener('click',()=>{addTypedColors();panel.querySelector('#new-color').focus()});
  panel.querySelector('#new-color')?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();addTypedColors()}});
  renderColorPreview();
  panel.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openProductForm(products.find(p=>p.id===b.dataset.edit)));
  panel.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>removeProduct(b.dataset.delete));
  panel.querySelector('#cancel-edit')?.addEventListener('click',()=>{if(productSaving)return;photoSession++;editingId=null;creatingProduct=false;photoDraft=[];renderProducts(true)});
  panel.querySelector('#import-catalog')?.addEventListener('click',importCurrentCatalog);
  renderPhotoDraft();
}
async function openProductForm(product=null){
  if(productSaving)return;
  const session=++photoSession;
  editingId=product?.id||null;creatingProduct=!product;
  originalPhotoIds=Array.isArray(product?.photoIds)?[...product.photoIds]:[];
  photoDraft=product?.image?[{id:crypto.randomUUID(),image:product.image,persisted:false}]:[];
  photoBusy=originalPhotoIds.length>0;photoLoadError=false;
  renderProducts(true);
  if(!photoBusy)return;
  try{
    const snapshot=await getDocs(collection(db,'products',product.id,'photos'));
    if(session!==photoSession)return;
    const photos=new Map(snapshot.docs.map(d=>[d.id,d.data().image]));
    if(originalPhotoIds.some(id=>!photos.get(id)))throw new Error('Certaines photos ne sont pas disponibles. Réessayez avant de modifier ce produit.');
    photoDraft=originalPhotoIds.map(id=>({id,image:photos.get(id),persisted:true}));
  }catch(error){if(session!==photoSession)return;photoLoadError=true;toast(productError(error));}
  finally{if(session===photoSession){photoBusy=false;renderPhotoDraft();}}
}
function renderPhotoDraft(){
  const container=document.querySelector('#product-photos');if(!container)return;
  const blocked=photoBusy||photoLoadError||productSaving;
  container.innerHTML=photoDraft.map((photo,index)=>`<article class="photo-preview"><img src="${escapeHtml(photo.image)}" alt="Photo ${index+1} du produit"><span class="photo-number">${index===0?'Principale':index+1}</span><div class="photo-preview-actions"><button type="button" class="small-btn" data-cover="${index}" ${blocked||index===0?'disabled':''}>${index===0?'Photo principale':'Mettre en principale'}</button><button type="button" class="small-btn delete" data-remove-photo="${index}" aria-label="Supprimer la photo ${index+1}" ${blocked?'disabled':''}>Supprimer</button></div></article>`).join('');
  document.querySelector('#photo-status').textContent=photoBusy?'Préparation des photos…':photoLoadError?'Chargement des photos impossible. Fermez puis rouvrez le produit pour réessayer.':`${photoDraft.length} / ${maxProductPhotos} photos · Les changements seront appliqués à l’enregistrement.`;
  document.querySelector('#product-photo-input').disabled=blocked;
  document.querySelector('#product-form [type=submit]').disabled=blocked;
  container.querySelectorAll('[data-remove-photo]').forEach(button=>button.onclick=()=>{photoDraft.splice(Number(button.dataset.removePhoto),1);renderPhotoDraft()});
  container.querySelectorAll('[data-cover]').forEach(button=>button.onclick=()=>{const [photo]=photoDraft.splice(Number(button.dataset.cover),1);photoDraft.unshift(photo);renderPhotoDraft()});
}
async function addProductPhotos(event){
  const input=event.currentTarget,files=[...input.files];if(!files.length)return;
  const session=photoSession;
  if(files.length+photoDraft.length>maxProductPhotos){toast(`Vous pouvez ajouter jusqu’à ${maxProductPhotos} photos par produit.`);input.value='';return;}
  photoBusy=true;renderPhotoDraft();
  try{
    const added=[];
    for(const file of files){
      if(file.type&&!file.type.startsWith('image/'))throw new Error('Choisissez uniquement des photos JPG, PNG ou WebP.');
      added.push({id:crypto.randomUUID(),image:await compressImage(file),persisted:false});
      if(session!==photoSession)return;
    }
    photoDraft.push(...added);
  }catch(error){if(session===photoSession)toast(productError(error));}
  finally{if(session===photoSession){photoBusy=false;input.value='';renderPhotoDraft();}}
}
function slugify(value){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)}
async function importCurrentCatalog(){try{const response=await fetch('./catalogue-initial.json');if(!response.ok)throw new Error('Catalogue source introuvable.');const catalog=await response.json();const batch=writeBatch(db);catalog.forEach(product=>batch.set(doc(db,'products',product.id),product));await batch.commit();toast('Catalogue actuel importé.')}catch(error){toast(`Erreur : ${error.message}`)}}
async function compressImage(file){const image=await new Promise((resolve,reject)=>{const element=new Image();const url=URL.createObjectURL(file);element.onload=()=>{URL.revokeObjectURL(url);resolve(element)};element.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Format d’image non pris en charge. Utilisez JPG, PNG ou WebP.'))};element.src=url});const canvas=document.createElement('canvas');for(const [maxSide,quality] of [[1600,.82],[1400,.78],[1200,.72],[960,.67],[760,.62],[600,.58]]){const scale=Math.min(1,maxSide/Math.max(image.width,image.height));canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0,canvas.width,canvas.height);const result=canvas.toDataURL('image/jpeg',quality);if(result.length<=560000)return result}throw new Error('Cette image reste trop lourde. Prenez une photo moins détaillée ou recadrez-la avant de l’ajouter.')}
function productError(error){if(error?.code==='permission-denied')return 'Accès refusé par Firebase. Reconnectez-vous à l’administration.';if(error?.code==='resource-exhausted')return 'Produit trop volumineux. Utilisez une image plus légère.';return error?.message||'Impossible d’enregistrer le produit.'}
async function saveProduct(event){
  event.preventDefault();if(photoBusy||photoLoadError||productSaving)return;
  addTypedColors();
  const formElement=event.currentTarget,form=new FormData(formElement);
  const existing=editingId?products.find(p=>p.id===editingId):null;
  const name=String(form.get('name')).trim(),photos=[...photoDraft];
  if(!name||!photos.length){toast('Ajoutez un nom et au moins une photo au produit.');return;}
  if(!form.getAll('sizes').length){toast('Sélectionnez au moins une taille disponible.');return;}
  const submit=formElement.querySelector('[type=submit]');
  productSaving=true;formElement.inert=true;renderPhotoDraft();submit.textContent='Enregistrement…';
  try{
    const id=editingId||`${slugify(name)||'produit'}-${crypto.randomUUID().slice(0,8)}`;
    const batch=writeBatch(db);
    batch.set(doc(db,'products',id),{name,price:Number(form.get('price')),category:form.get('category'),colors:form.getAll('colors'),description:String(form.get('description')).trim(),sizes:form.getAll('sizes'),image:photos[0].image,photoIds:photos.map(photo=>photo.id),badge:existing?.badge||null,updatedAt:serverTimestamp()},{merge:true});
    photos.filter(photo=>!photo.persisted).forEach(photo=>batch.set(doc(db,'products',id,'photos',photo.id),{image:photo.image}));
    originalPhotoIds.filter(id=>!photos.some(photo=>photo.id===id)).forEach(photoId=>batch.delete(doc(db,'products',id,'photos',photoId)));
    await batch.commit();
    editingId=null;creatingProduct=false;photoDraft=[];photoSession++;renderProducts(true);toast('Produit enregistré.');
  }catch(error){toast(`Erreur : ${productError(error)}`);}
  finally{productSaving=false;formElement.inert=false;if(submit.isConnected){submit.textContent=existing?'Enregistrer les modifications':'Ajouter le produit';renderPhotoDraft();}}
}
async function removeProduct(id){if(!confirm('Supprimer ce produit du catalogue et ses photos ?'))return;try{const photos=await getDocs(collection(db,'products',id,'photos'));const batch=writeBatch(db);photos.docs.forEach(photo=>batch.delete(photo.ref));batch.delete(doc(db,'products',id));await batch.commit();if(editingId===id){editingId=null;creatingProduct=false;photoSession++;renderProducts(true)}toast('Produit supprimé.')}catch(error){toast(`Erreur : ${error.message}`)}}
function orderDate(value){try{return value?.toDate?value.toDate().toLocaleString('fr-DZ',{dateStyle:'medium',timeStyle:'short'}):'Date en cours de synchronisation'}catch{return '—'}}
function productForOrder(item){const product=products.find(p=>p.id===item.id);return {name:item.name||product?.name||item.id,image:product?.image||item.image||'',price:item.price??product?.price??0}}
function choiceLabel(item){return [item.color,item.size&&`Taille ${item.size}`,`Qté ${Number(item.qty)||1}`].filter(Boolean).map(escapeHtml).join(' · ')}
function phoneLink(phone){const digits=String(phone||'').replace(/[^\d+]/g,'');return digits?`<a class="phone-link" href="tel:${digits}">${escapeHtml(phone)}</a>`:'—'}
function orderMini(o){const first=(o.items||[])[0]||{};const product=productForOrder(first);return `<article class="order-row"><button class="order-open" data-open="${escapeHtml(o.id)}" aria-label="Ouvrir la commande de ${escapeHtml(o.customer?.name||'ce client')}">${product.image?`<img src="${escapeHtml(product.image)}" alt="">`:'<span class="order-placeholder">MODA</span>'}<span class="order-meta"><strong>${escapeHtml(o.customer?.name||'Client')}</strong><small>${escapeHtml(o.customer?.wilayaName||'Wilaya')} · ${escapeHtml(o.customer?.phone||'')}</small><small>${orderDate(o.createdAt)}</small></span><span class="order-product">${escapeHtml(product.name||'Produit')}<small>${choiceLabel(first)}${o.items?.length>1?` · + ${o.items.length-1} autre(s) article(s)`:''}</small></span><strong>${money(o.total)}</strong></button><select class="order-status" data-status="${escapeHtml(o.id)}" aria-label="Statut commande">${['Nouvelle','Confirmée','Expédiée','Livrée','Annulée'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></article>`}
function orderDetail(o){const items=o.items||[];return `<div class="panel order-detail"><div class="panel-head"><div><span class="label">Commande</span><h2>${escapeHtml(o.reference||o.id)}</h2></div><button class="small-btn" id="back-orders">← Toutes les commandes</button></div><div class="order-detail-grid"><section><h3>Client</h3><p><strong>${escapeHtml(o.customer?.name||'—')}</strong><br>${phoneLink(o.customer?.phone)}<br>${escapeHtml(o.customer?.wilayaName||'—')} (${escapeHtml(o.customer?.wilaya||'—')})${o.customer?.commune?`<br>${escapeHtml(o.customer.commune)}`:''}${o.customer?.address?`<br>${escapeHtml(o.customer.address)}`:o.customer?.commune?'':'<br>Adresse non indiquée'}</p>${o.customer?.note?`<p class="order-note"><strong>Remarque du client</strong><br>${escapeHtml(o.customer.note)}</p>`:''}</section><section><h3>Livraison & paiement</h3><p>${o.customer?.deliveryMode==='bureau'?'Au bureau':'À domicile'}<br>Livraison : <strong>${money(o.deliveryFee)}</strong><br>Total : <strong>${money(o.total)}</strong><br>${orderDate(o.createdAt)}</p></section></div><h3>Produits commandés</h3><div class="order-detail-items">${items.map(item=>{const product=productForOrder(item);return `<article>${product.image?`<img src="${escapeHtml(product.image)}" alt="">`:'<span class="order-placeholder">MODA</span>'}<div><strong>${escapeHtml(product.name)}</strong><span>${choiceLabel(item)}</span><span>${money(product.price)} l’unité</span></div><strong>${money(product.price*(Number(item.qty)||1))}</strong></article>`}).join('')}</div><div class="order-detail-total">Total à encaisser <strong>${money(o.total)}</strong></div></div>`}
function renderOrders(){const panel=document.querySelector('#orders');if(!panel)return;const selected=orders.find(order=>order.id===selectedOrderId);if(selected){panel.innerHTML=orderDetail(selected);panel.querySelector('#back-orders').onclick=()=>{selectedOrderId=null;renderOrders()};return}panel.innerHTML=`<div class="panel"><div class="panel-head"><h2>Toutes les commandes</h2><span class="upload-note">Cliquez sur une commande pour voir tous les détails.</span></div><div class="orders-list">${orders.length?orders.map(orderMini).join(''):'<div class="empty-admin">Aucune commande reçue.</div>'}</div></div>`;bindOrderRows(panel)}
function bindOrderRows(panel){panel.querySelectorAll('[data-open]').forEach(button=>button.onclick=()=>{showView('orders');selectedOrderId=button.dataset.open;renderOrders()});panel.querySelectorAll('[data-status]').forEach(select=>select.onchange=async()=>{try{await updateDoc(doc(db,'orders',select.dataset.status),{status:select.value,updatedAt:serverTimestamp()});toast('Statut mis à jour.')}catch(error){toast('Statut non enregistré. Vérifiez votre connexion.');renderAll()}})}
let ratesEdited=false;
function renderShipping(){const panel=document.querySelector('#shipping');if(!panel||ratesEdited)return;panel.innerHTML=`<div class="panel"><div class="panel-head"><h2>Prix de livraison</h2><div class="form-actions"><button class="small-btn" id="seed-rates">Initialiser les 58 wilayas</button><button class="btn-admin" id="save-rates">Enregistrer les tarifs</button></div></div><div class="table-wrap"><table class="rates"><thead><tr><th>Code</th><th>Wilaya</th><th>Domicile</th><th>Bureau</th></tr></thead><tbody>${rates.map(r=>`<tr data-rate="${escapeHtml(r.code)}"><td>${escapeHtml(r.code)}</td><td>${escapeHtml(r.name)}</td><td><input type="number" min="0" value="${r.domicile}" data-field="domicile"></td><td><input type="number" min="0" value="${r.bureau}" data-field="bureau"></td></tr>`).join('')}</tbody></table></div>${rates.length?'':'<div class="empty-admin">Initialisez les tarifs de livraison fournis afin de les gérer ici.</div>'}</div>`;panel.querySelector('.rates').addEventListener('input',()=>{ratesEdited=true});panel.querySelector('#save-rates')?.addEventListener('click',saveRates);panel.querySelector('#seed-rates')?.addEventListener('click',seedRates)}
async function seedRates(){if(rates.length&&!confirm('Remplacer tous vos tarifs actuels par les tarifs de départ ?'))return;try{const source=await fetch('./app.js').then(r=>r.text());const match=source.match(/(?:const|let) deliveryRates = (\[[\s\S]*?\])\.map/);if(!match)throw new Error('Tarifs source introuvables.');const raw=JSON.parse(match[1]);const batch=writeBatch(db);raw.forEach(([name,domicile,bureau],index)=>batch.set(doc(db,'deliveryRates',String(index+1).padStart(2,'0')),{name,domicile,bureau}));await batch.commit();ratesEdited=false;renderShipping();toast('Les 58 wilayas sont prêtes.')}catch(error){toast(`Erreur : ${error.message}`)}}
async function saveRates(){try{const batch=writeBatch(db);document.querySelectorAll('[data-rate]').forEach(row=>batch.set(doc(db,'deliveryRates',row.dataset.rate),{domicile:Number(row.querySelector('[data-field=domicile]').value),bureau:Number(row.querySelector('[data-field=bureau]').value)},{merge:true}));await batch.commit();ratesEdited=false;renderShipping();toast('Tarifs enregistrés.')}catch(error){toast(`Erreur : ${error.message}`)}}
function escapeHtml(value=''){return String(value).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function startData(){subscriptions.forEach(off=>off());subscriptions=[];subscriptions.push(onSnapshot(collection(db,'products'),snap=>{products=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.name.localeCompare(b.name));renderAll()}));subscriptions.push(onSnapshot(query(collection(db,'orders'),orderBy('createdAt','desc')),snap=>{orders=snap.docs.map(d=>({id:d.id,...d.data()}));renderAll()},()=>{orders=[];renderAll()}));subscriptions.push(onSnapshot(collection(db,'deliveryRates'),snap=>{rates=snap.docs.map(d=>({code:d.id,...d.data()})).sort((a,b)=>a.code.localeCompare(b.code));renderAll()}));}
onAuthStateChanged(auth,async user=>{if(!user){subscriptions.forEach(off=>off());subscriptions=[];loginView();return;}try{const admin=await getDoc(doc(db,'admins',user.uid));if(!admin.exists()){await signOut(auth);loginView('Ce compte n’a pas encore les droits administrateur.');return;}shell(user);startData();}catch(error){loginView('La base Firebase doit être activée avant la première connexion.');}});
