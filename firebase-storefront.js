// Accès public à Firestore pour la boutique, par l'API REST.
// Le SDK Firebase n'est chargé que dans l'administration : ici on ne télécharge
// que les champs utiles, et chaque photo seulement quand elle devient visible.
(() => {
  const DATABASE = 'projects/moda-df2da/databases/(default)/documents';
  const BASE = `https://firestore.googleapis.com/v1/${DATABASE}`;
  const CARD_FIELDS = ['name', 'price', 'category', 'colors', 'sizes', 'badge', 'photoIds'];
  const PRODUCT_FIELDS = [...CARD_FIELDS, 'description'];

  async function request(path, { body, timeout = 20000 } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    let response, data;
    try {
      // Un corps texte évite une requête CORS préalable, comme le fait le SDK officiel.
      response = await fetch(BASE + path, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), signal: controller.signal });
      data = await response.json();
    } catch (cause) {
      throw Object.assign(new Error('Connexion à la boutique impossible.'), { code: 'NETWORK', cause });
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok) throw Object.assign(new Error(data?.error?.message || 'Erreur Firestore'), { code: data?.error?.status || 'UNKNOWN' });
    return data;
  }

  function decode(value) {
    if (value == null || 'nullValue' in value) return null;
    if ('integerValue' in value) return Number(value.integerValue);
    if ('arrayValue' in value) return (value.arrayValue.values || []).map(decode);
    if ('mapValue' in value) return decodeFields(value.mapValue.fields);
    return Object.values(value)[0];
  }
  const decodeFields = (fields = {}) => Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));
  const decodeDocument = document => ({ id: document.name.split('/').pop(), version: document.updateTime, ...decodeFields(document.fields) });

  function encode(value) {
    if (value == null) return { nullValue: null };
    if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
    if (typeof value === 'boolean') return { booleanValue: value };
    if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
    if (typeof value === 'object') return { mapValue: { fields: encodeFields(value) } };
    return { stringValue: String(value) };
  }
  const encodeFields = object => Object.fromEntries(Object.entries(object).map(([key, value]) => [key, encode(value)]));

  const mask = fields => fields.map(field => `mask.fieldPaths=${field}`).join('&');
  const productPath = id => `/products/${encodeURIComponent(id)}`;

  async function listProducts() {
    const products = [];
    let pageToken = '';
    do {
      const page = await request(`/products?pageSize=300&${mask(CARD_FIELDS)}${pageToken && `&pageToken=${encodeURIComponent(pageToken)}`}`);
      products.push(...(page.documents || []).map(decodeDocument));
      pageToken = page.nextPageToken || '';
    } while (pageToken);
    return products;
  }

  async function getProduct(id) {
    try {
      return decodeDocument(await request(`${productPath(id)}?${mask(PRODUCT_FIELDS)}`));
    } catch (error) {
      if (['NOT_FOUND', 'INVALID_ARGUMENT'].includes(error.code)) return null;
      throw error;
    }
  }

  async function getDeliveryRate(code) {
    const { domicile, bureau } = decodeDocument(await request(`/deliveryRates/${encodeURIComponent(code)}`));
    return { domicile: Number(domicile) || 0, bureau: Number(bureau) || 0 };
  }

  // Les photos sont lourdes et ne changent pas pour une version donnée : on les
  // garde sur l'appareil pour ne pas les retélécharger à chaque visite.
  const pendingPhotos = new Map();
  function photo(path, version) {
    const key = `${path}?v=${encodeURIComponent(version)}`;
    if (!pendingPhotos.has(key)) {
      pendingPhotos.set(key, loadPhoto(path, key).catch(error => { pendingPhotos.delete(key); throw error; }));
    }
    return pendingPhotos.get(key);
  }
  async function loadPhoto(path, key) {
    const url = `${location.origin}/__photos${key}`;
    const cache = await openPhotoCache();
    const saved = await cache?.match(url).catch(() => null);
    if (saved) return saved.text();
    const { image } = decodeDocument(await request(`${path}?${mask(['image'])}`, { timeout: 60000 }));
    if (cache && image) {
      cache.delete(url, { ignoreSearch: true }).then(() => cache.put(url, new Response(image))).catch(() => {});
    }
    return image;
  }
  async function openPhotoCache() {
    try { return await caches.open('moda-photos'); } catch { return null; }
  }
  const getProductImage = product => photo(productPath(product.id), product.version);
  const getProductPhoto = (productId, photoId) => photo(`${productPath(productId)}/photos/${encodeURIComponent(photoId)}`, '1');

  // L'identifiant est choisi par la page et la création exige qu'il soit libre :
  // renvoyer la même commande après une coupure ne crée jamais de doublon.
  const newOrderId = () => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return [...crypto.getRandomValues(new Uint8Array(20))].map(byte => alphabet[byte % alphabet.length]).join('');
  };
  function createOrder(id, order) {
    return request(':commit', { body: { writes: [{
      update: { name: `${DATABASE}/orders/${id}`, fields: encodeFields({ ...order, status: 'Nouvelle' }) },
      currentDocument: { exists: false },
      updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }]
    }] } });
  }

  window.ModaStore = { listProducts, getProduct, getProductImage, getProductPhoto, getDeliveryRate, newOrderId, createOrder };
})();
