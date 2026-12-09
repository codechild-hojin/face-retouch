// 오프라인 캐시: 앱 파일을 한 번 받아 두고 인터넷 없이도 실행
const V="retouch-v1";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","lib/vision_bundle.mjs","wasm/vision_wasm_internal.js","wasm/vision_wasm_internal.wasm","face_model.b64.txt"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  // 화면(index)은 새 버전을 먼저 시도, 나머지는 캐시 우선
  if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put("index.html",c));return r}).catch(()=>caches.match("index.html")));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
