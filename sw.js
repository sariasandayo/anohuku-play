// オフラインで遊べるようにする Service Worker（build_game.py が作る：2026-12-17）
// ・入れたとき：本体・アイコン・効果音・書体の一覧だけを保存する（小さい）
// ・書体と服の絵：ページが遊んでいる裏で少しずつ保存する（index.html の offlineFill）
// ・使ったファイルは、その場で保存する。版（VER）が変わったら、古い保存は消す（公開を更新すると、次に開いたとき新しい版になる）
const VER="anohuku-fa8d795950", SHELL=["./", "index.html", "manifest.webmanifest", "fonts/fonts.css", "icons/icon-16.png", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-32.png", "icons/icon-512.png", "icons/og-image.png", "audio/se-back.mp3", "audio/se-cover.mp3", "audio/se-done.mp3", "audio/se-iris.mp3", "audio/se-mag.mp3", "audio/se-pick.mp3", "audio/se-reveal.mp3", "audio/se-score.mp3", "audio/se-seal.mp3", "audio/se-tab.mp3", "audio/se-tap.mp3", "audio/se-tick.mp3"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(VER).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER&&k.startsWith("anohuku-")).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{ const r=e.request; if(r.method!=="GET") return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(/\/items\/pack-\d+\.json$/.test(u.pathname)) return;   // まとめたファイルはページが分けて保存する
  e.respondWith((async()=>{ const c=await caches.open(VER);
    const hit=await c.match(r,{ignoreSearch:true}); if(hit) return hit;
    try{ const res=await fetch(r); if(res.ok&&res.type==="basic") c.put(r,res.clone()); return res; }
    catch(err){ if(r.mode==="navigate"){ const h=await c.match("index.html"); if(h) return h; } throw err; } })()); });
