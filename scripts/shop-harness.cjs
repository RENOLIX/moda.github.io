// Serveur local et base Firebase simulée partagés par les vérifications.
// Rien n'est lu ni écrit dans la vraie boutique.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const directory = path.resolve(__dirname, '..');

const adminFirebaseMock = fixture => `
export const auth={},db={};
const data=new Map(window.__photoSeed||[['products/test-basket',${JSON.stringify(fixture)}]]);
window.__photosTest={data,failCommit:false};
const snap=prefix=>({empty:![...data.keys()].some(p=>p.startsWith(prefix+'/')&&p.split('/').length===prefix.split('/').length+1),metadata:{fromCache:false},docs:[...data].filter(([p])=>p.startsWith(prefix+'/')&&p.split('/').length===prefix.split('/').length+1).map(([p,v])=>({id:p.split('/').pop(),ref:{path:p},data:()=>v}))});
export const collection=(_, ...parts)=>({path:parts.join('/')});
export const doc=(_, ...parts)=>({path:parts.join('/')});
export const query=r=>r,orderBy=()=>null,serverTimestamp=()=>null;
export const getDocs=async r=>snap(r.path);
export const getDoc=async r=>({exists:()=>true,data:()=>data.get(r.path)});
const subscriptions=[];
export const onSnapshot=(ref,...args)=>{const cb=args.find(a=>typeof a==='function');subscriptions.push([ref,cb]);queueMicrotask(()=>cb(snap(ref.path)));return ()=>{};};
window.__photosTest.notify=()=>subscriptions.forEach(([ref,cb])=>cb(snap(ref.path)));
export const writeBatch=()=>{const ops=[];return {set:(ref,v,options)=>ops.push(()=>data.set(ref.path,options?.merge?{...data.get(ref.path),...v}:v)),delete:ref=>ops.push(()=>data.delete(ref.path)),commit:async()=>{if(window.__photosTest.failCommit)throw new Error('Test connexion interrompue');ops.forEach(fn=>fn());window.__photosTest.notify();}};};
export const updateDoc=async(ref,v)=>{data.set(ref.path,{...data.get(ref.path),...v});window.__photosTest.notify();};
export const onAuthStateChanged=(_,callback)=>queueMicrotask(()=>callback({uid:'test-admin',email:'test@example.invalid'}));
export const signInWithEmailAndPassword=async()=>{},signOut=async()=>{};
`;

async function startShop(){
  const server = http.createServer((request,response)=>{
    const url = new URL(request.url,'http://localhost');
    const filename = path.join(directory,decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
    if(!filename.startsWith(directory+path.sep)){response.writeHead(403).end();return;}
    fs.readFile(filename,(error,body)=>{
      if(error){response.writeHead(404).end();return;}
      const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'};
      response.setHeader('Content-Type',mime[path.extname(filename)]||'application/octet-stream');response.end(body);
    });
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base =`http://127.0.0.1:${server.address().port}`;
  const browser=await chromium.launch({channel:'chrome',headless:true});
  return { base, browser, close: async () => { await browser.close(); await new Promise(resolve => server.close(resolve)); } };
}

async function mockAdmin(page, base, mock){
  await page.route('**/firebase-config.js',route=>route.fulfill({contentType:'text/javascript',body:mock}));
  await page.route('https://www.gstatic.com/firebasejs/**',route=>route.fulfill({contentType:'text/javascript',body:`export * from '${base}/firebase-config.js';`}));
  await page.route('https://fonts.googleapis.com/**',route=>route.fulfill({contentType:'text/css',body:''}));
}

const encode = value => value == null ? { nullValue:null } : typeof value === 'number' ? (Number.isInteger(value) ? { integerValue:String(value) } : { doubleValue:value }) : Array.isArray(value) ? { arrayValue:{ values:value.map(encode) } } : typeof value === 'object' ? { mapValue:{ fields:encodeFields(value) } } : { stringValue:String(value) };
const encodeFields = object => Object.fromEntries(Object.entries(object).map(([key, value]) => [key, encode(value)]));
const decode = value => 'mapValue' in value ? decodeFields(value.mapValue.fields) : 'arrayValue' in value ? (value.arrayValue.values || []).map(decode) : 'integerValue' in value ? Number(value.integerValue) : Object.values(value)[0];
const decodeFields = fields => Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));

// Répond comme l'API REST de Firestore à partir d'un objet { 'products/id': {...} }.
async function mockStore(page, data){
  const store = { data, orders:[], requests:[], failure:null, onCommit:null };
  const root = '/v1/projects/moda-df2da/databases/(default)/documents';
  await page.route('https://firestore.googleapis.com/**', async route => {
    const url = new URL(route.request().url()), target = decodeURIComponent(url.pathname).slice(root.length);
    const error = (code, status) => route.fulfill({ status:code, json:{ error:{ status, message:status } } });
    store.requests.push(target + url.search);
    if(store.failure) return route.abort('connectionfailed');
    if(target === ':commit'){
      const [write] = JSON.parse(route.request().postData()).writes;
      const order = { id:write.update.name.split('/').pop(), write, ...decodeFields(write.update.fields) };
      const answer = await store.onCommit?.(order);
      if(answer === 'abort') return route.abort('connectionfailed');
      if(answer) return error(answer === 'ALREADY_EXISTS' ? 409 : 403, answer);
      store.orders.push(order);
      return route.fulfill({ json:{ commitTime:new Date().toISOString() } });
    }
    const wanted = url.searchParams.getAll('mask.fieldPaths');
    const document = key => ({ name:root.slice(4) + '/' + key, updateTime:'2026-01-01T00:00:00Z', fields:encodeFields(Object.fromEntries(Object.entries(store.data[key]).filter(([name]) => !wanted.length || wanted.includes(name)))) });
    const key = target.slice(1);
    if(store.data[key]) return route.fulfill({ json:document(key) });
    if(key !== 'products') return error(404, 'NOT_FOUND');
    return route.fulfill({ json:{ documents:Object.keys(store.data).filter(name => /^products\/[^/]+$/.test(name)).map(document) } });
  });
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType:'text/css', body:'' }));
  return store;
}

module.exports = { directory, adminFirebaseMock, startShop, mockAdmin, mockStore };
