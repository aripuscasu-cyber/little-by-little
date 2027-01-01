// Turns dist/index.html into docs/ for GitHub Pages: installable on a home screen, and it opens without internet.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const html = readFileSync('dist/index.html', 'utf8'), v = createHash('sha1').update(html).digest('hex').slice(0, 8)
mkdirSync('docs', { recursive: true })
const head = `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Little by little"><meta name="robots" content="noindex"><script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})</script>`
writeFileSync('docs/index.html', html.replace('</title>', () => '</title>' + head))
writeFileSync('docs/.nojekyll', '')
writeFileSync('docs/manifest.webmanifest', JSON.stringify({ name: 'Little by little', short_name: 'Little by little', lang: 'de', start_url: './', scope: './', display: 'standalone', background_color: '#f9dfd0', theme_color: '#f9dfd0', icons: [192, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }))
writeFileSync('docs/sw.js', `const C='lbl-${v}',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())))
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lbl-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())))
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})))})
`)
