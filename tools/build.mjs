// Builds the archive pages from site/data/posts.json.
// Run: node tools/build.mjs   (Netlify runs it on every deploy from Git)
// To add a post: put its 1080x1350 JPG in site/archive/images/, add an entry to
// posts.json with "published": true, then run this script (or push to Git).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const arch = path.join(site, 'archive');
const SITE_URL = 'https://theafricatheysaw.com';
const icons = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'icons.json'), 'utf8'));

export const SOCIALS = [
  ['instagram', 'Instagram', 'https://www.instagram.com/theafricatheysaw/'],
  ['facebook', 'Facebook', 'https://www.facebook.com/profile.php?id=61597252984644'],
  ['tiktok', 'TikTok', 'https://www.tiktok.com/@theafricatheysaw'],
  ['x', 'X', 'https://x.com/africatheysaw'],
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/company/theafricatheysaw'],
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
export const socList = (big = false) => `<ul class="soc${big ? ' big' : ''}">${SOCIALS.map(([k, n, u]) =>
  `<li><a href="${u}" target="_blank" rel="noopener" aria-label="${n}" title="${n}">${icon(k)}${big ? `<span>${n}</span>` : ''}</a></li>`).join('')}</ul>`;
const decade = y => String(y).slice(0, 3) + '0s';
const dateStr = d => d ? new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : '';

const head = ({ title, desc, url, img, imgW, imgH }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="The Africa They Saw"><meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">${img ? `<meta property="og:image" content="${img}">${imgW ? `<meta property="og:image:width" content="${imgW}"><meta property="og:image:height" content="${imgH}">` : ''}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/archive/archive.css">
</head><body>
<header><div class="wrap"><a class="mark" href="/">The Africa They Saw</a>
<nav><a href="/archive/" aria-current="page">Archive</a><a href="/#share">Share yours</a><a href="/#about">About</a>${socList()}</nav></div></header>`;

const foot = `<section class="band follow"><div class="wrap"><h2>Connect with us</h2>
<p>New photos and stories most days. Follow along, and tell us what you know about the places in them.</p>${socList(true)}</div></section>
<footer class="band"><div class="wrap">${socList()}
<p>Every photo is credited to the person who took it or shared it. Adapted photos under CC BY-SA 4.0 are shared under the same licence. Want one taken down? Email <a href="mailto:theafricatheysaw@gmail.com">theafricatheysaw@gmail.com</a> and it comes down within 7 days.</p></div></footer>
</body></html>
`;

const posts = JSON.parse(fs.readFileSync(path.join(site, 'data', 'posts.json'), 'utf8'))
  .filter(p => p.published).sort((a, b) => b.no - a.no);

// remove old per-post folders so unpublished posts disappear
for (const d of fs.readdirSync(arch, { withFileTypes: true }))
  if (d.isDirectory() && /^\d/.test(d.name)) fs.rmSync(path.join(arch, d.name), { recursive: true });

posts.forEach((p, i) => {
  const url = `${SITE_URL}/archive/${p.slug}/`;
  const newer = posts[i - 1], older = posts[i + 1];
  const html = head({ title: `${p.title}, ${p.year} · The Africa They Saw`, desc: p.summary, url, img: `${SITE_URL}/archive/images/${p.image}` }) + `
<main class="band post"><div class="wrap">
 <figure class="mount"><img src="/archive/images/${esc(p.image)}" width="1080" height="1350" alt="${esc(p.alt)}"></figure>
 <article>
  <p class="no">No. ${String(p.no).padStart(2, '0')} · ${esc(p.country)} · ${decade(p.year)}</p>
  <h1>${esc(p.title)}, <span class="yr">${p.year}</span></h1>
  <div class="cap">${p.caption.map(c => `<p>${esc(c)}</p>`).join('')}</div>
  <div class="cta"><p>Do you know this place, or the people in it? Were you there?</p><a class="btn" href="/#share">Share your story</a></div>
  <p class="credit">${esc(p.credit)} <a href="${esc(p.licence_url)}" rel="license">${esc(p.licence)}</a>. ${esc(p.changes)}${p.posted ? `<br>Posted ${dateStr(p.posted)}.` : ''}</p>
  <nav class="pager" aria-label="More from the archive">${older ? `<a href="/archive/${older.slug}/">← ${esc(older.title)}, ${older.year}</a>` : '<span></span>'}<a href="/archive/">All posts</a>${newer ? `<a href="/archive/${newer.slug}/"${newer.show_from ? ` data-from="${esc(newer.show_from)}"` : ''}>${esc(newer.title)}, ${newer.year} →</a>` : '<span></span>'}</nav>
 </article>
</div></main>
<script>document.querySelectorAll('[data-from]').forEach(a=>{if(Date.now()<Date.parse(a.dataset.from))a.replaceWith(document.createElement('span'))});</script>` + foot;
  fs.mkdirSync(path.join(arch, p.slug), { recursive: true });
  fs.writeFileSync(path.join(arch, p.slug, 'index.html'), html);
});

const countries = [...new Set(posts.map(p => p.country))].sort();
const decades = [...new Set(posts.map(p => decade(p.year)))].sort();
const cards = posts.map(p => `<a class="card" href="/archive/${p.slug}/" data-country="${esc(p.country)}" data-decade="${decade(p.year)}"${p.show_from ? ` data-from="${esc(p.show_from)}"` : ''}>
 <figure class="mount"><img src="/archive/images/${esc(p.image)}" width="1080" height="1350" alt="${esc(p.alt)}" loading="lazy"><figcaption><span>${esc(p.place ? p.place + ', ' + p.country : p.country)}</span><b>${p.year}</b></figcaption></figure>
 <h3>${esc(p.title)}, ${p.year}</h3><p>${esc(p.summary)}</p><small>${esc(p.credit.replace(/^Photos?: /, ''))} ${esc(p.licence)}</small></a>`).join('\n');

const index = head({ title: 'The Archive · The Africa They Saw', desc: 'Every photo and story we have posted, by country and decade: Africa from the 1950s to 1999, seen by people who came from somewhere else.', url: `${SITE_URL}/archive/`, img: `${SITE_URL}/images/og-card-onitsha-bus-1962.jpg`, imgW: 1200, imgH: 627 }) + `
<section class="band intro"><div class="wrap"><h1>The Archive</h1>
<p>Every photo and story we post lives here, with its full caption and credit. Pick a country or a decade, or start with the newest.</p></div></section>
<main class="band"><div class="wrap">
 <div class="filters">
  <label>Country<select id="fc"><option value="">All countries</option>${countries.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
  <label>Decade<select id="fd"><option value="">All decades</option>${decades.map(d => `<option>${d}</option>`).join('')}</select></label>
 </div>
 <p class="empty" id="count" aria-live="polite">${posts.length} ${posts.length === 1 ? 'post' : 'posts'}</p>
 <div class="grid" id="cards">
${cards}
 </div>
 <p class="empty" id="none" hidden>Nothing from here yet. Were you there? <a href="/#share">Send us yours</a>.</p>
</div></main>
<script>
{const $=id=>document.getElementById(id),now=Date.now();
document.querySelectorAll('.card[data-from]').forEach(k=>{if(now<Date.parse(k.dataset.from))k.remove()});
const cards=[...document.querySelectorAll('.card')];
[['fc','country'],['fd','decade']].forEach(([id,key])=>[...$(id).options].forEach(o=>{if(o.value&&!cards.some(k=>k.dataset[key]===o.value))o.remove()}));
const qs=new URLSearchParams(location.search);if(qs.get('country'))$('fc').value=qs.get('country');if(qs.get('decade'))$('fd').value=qs.get('decade');
const draw=()=>{const c=$('fc').value,d=$('fd').value;let n=0;cards.forEach(k=>{const on=(!c||k.dataset.country===c)&&(!d||k.dataset.decade===d);k.hidden=!on;n+=on});
$('none').hidden=n>0;$('count').textContent=n+(n===1?' post':' posts');
const u=new URLSearchParams();if(c)u.set('country',c);if(d)u.set('decade',d);history.replaceState(null,'',location.pathname+(u.size?'?'+u:''));};
$('fc').onchange=draw;$('fd').onchange=draw;draw();}
</script>` + foot;
fs.writeFileSync(path.join(arch, 'index.html'), index);

// keep the follow links on the home page in step
const homeFile = path.join(site, 'index.html');
let home = fs.readFileSync(homeFile, 'utf8');
home = home.replace(/<!--SOC-->[\s\S]*?<!--\/SOC-->/g, `<!--SOC-->${socList()}<!--/SOC-->`)
           .replace(/<!--SOCBIG-->[\s\S]*?<!--\/SOCBIG-->/g, `<!--SOCBIG-->${socList(true)}<!--/SOCBIG-->`);
fs.writeFileSync(homeFile, home);

// sitemap.xml and robots.txt, for Google Search Console
const urls = [`${SITE_URL}/`, `${SITE_URL}/archive/`, ...posts.map(p => `${SITE_URL}/archive/${p.slug}/`)];
fs.writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(site, 'robots.txt'), `User-agent: *\nDisallow: /thanks.html\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// Visitor analytics: Cloudflare Web Analytics (no cookies). Paste the site token here to switch it on.
const CF_BEACON_TOKEN = '';
if (CF_BEACON_TOKEN) {
  const beacon = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${CF_BEACON_TOKEN}"}'></script>`;
  const pages = [path.join(site, 'index.html'), path.join(site, 'thanks.html'), path.join(arch, 'index.html'), ...posts.map(p => path.join(arch, p.slug, 'index.html'))];
  for (const f of pages) {
    const h = fs.readFileSync(f, 'utf8');
    if (!h.includes('cloudflareinsights.com')) fs.writeFileSync(f, h.replace('</head>', beacon + '</head>'));
  }
}

console.log(`Built ${posts.length} archive post(s): ${posts.map(p => p.slug).join(', ')}`);
