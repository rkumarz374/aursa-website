// Lays the new website (website/) over the normal build (dist/).
// Runs last in `npm run build`. It only adds or replaces website pages:
// Mirror, investors, the redirects and all old code files stay as built.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'website');
const DIST = path.join(root, 'dist');

// Files of the old build the new website may replace. Anything else that clashes stops the build.
const MAY_REPLACE = new Set(['404.html']);

const PINTEREST = '<meta name="p:domain_verify" content="c4f4425347bec0738337f08433f10825">';
const ICONS = '<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">';

// Old links such as /#/about and /?/about used to be understood by the old homepage.
const OLD_LINKS = `<script>
(function(){
  var l=location,m=/^#\\/([a-z0-9][a-z0-9\\/-]*)?$/i.exec(l.hash)||/^\\?\\/([a-z0-9][a-z0-9\\/-]*)?$/i.exec(l.search);
  if(!m)return;
  if(m[1])l.replace('/'+m[1].replace(/\\/+$/,'')+'/');else history.replaceState(null,'','/');
})();
</script>`;

if (!fs.existsSync(path.join(DIST, 'mirror', 'index.html'))) {
    throw new Error('lay-new-website: dist/mirror is missing. Run the normal build first.');
}

const files = fs.readdirSync(SRC, { recursive: true })
    .map(f => f.split(path.sep).join('/'))
    .filter(f => !f.split('/').some(p => p.startsWith('.')) && fs.statSync(path.join(SRC, f)).isFile());

// retail.html -> /retail/   img/a.jpg -> /img/a.jpg
function liveUrl(page, url) {
    if (/^([a-z]+:|#|\/)/i.test(url)) return url;
    const [, file, rest] = /^([^?#]*)(.*)$/.exec(url);
    let p = path.posix.normalize(path.posix.join(path.posix.dirname(page), file));
    if (p === 'index.html') p = '';
    else if (p.endsWith('.html')) p = p.slice(0, -5) + '/';
    return '/' + p + rest;
}

function replaceOnce(html, from, to, page) {
    if (html.split(from).length !== 2) throw new Error(`lay-new-website: expected one "${from}" in ${page}`);
    return html.replace(from, () => to);
}

let pages = 0;
for (const file of files) {
    let out = file;
    let data = fs.readFileSync(path.join(SRC, file));
    if (file.endsWith('.html')) {
        let html = data.toString('utf8').replace(/(\b(?:href|src)=")([^"]*)"/g, (_, a, url) => `${a}${liveUrl(file, url)}"`);
        html = replaceOnce(html, '<link rel="icon" type="image/svg+xml" href="/favicon.svg">', `<link rel="icon" type="image/svg+xml" href="/favicon.svg">\n${ICONS}`, file);
        html = html.replaceAll('https://aursa.app/aursa-logo.svg', 'https://aursa.app/aursa-logo-square.png');
        if (file === 'index.html') html = replaceOnce(html, '<meta charset="utf-8">', `<meta charset="utf-8">\n${OLD_LINKS}\n${PINTEREST}`, file);
        data = html;
        if (file !== 'index.html' && file !== '404.html') out = file.slice(0, -5) + '/index.html';
        pages++;
    }
    const target = path.join(DIST, out);
    if (fs.existsSync(target) && !out.endsWith('index.html') && !MAY_REPLACE.has(out)) {
        throw new Error(`lay-new-website: ${out} already exists in the old site and Mirror may use it`);
    }
    if (/^(mirror|investors|journal|privacy-policy|assets)\//.test(out)) throw new Error(`lay-new-website: ${out} must not be replaced`);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, data);
}
console.log(`lay-new-website.js: laid ${pages} pages and ${files.length - pages} other files over dist/`);
