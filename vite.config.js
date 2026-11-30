import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { profile, projects } from './src/data.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Replace one tag's value in the HTML; fail the build if the tag is missing so pages never ship half-updated.
const swap = (html, re, value) => {
  if (!re.test(html)) throw new Error(`project-pages: no match for ${re}`);
  return html.replace(re, (_, head) => head + esc(value));
};

// Static copy of index.html per project (/p/<slug>) with that project's title, description and preview
// image, so shared links show the right card. Also writes sitemap.xml and robots.txt.
function projectPages() {
  return {
    name: 'project-pages',
    transformIndexHtml: (html) => html.replaceAll('__SITE__', profile.site),
    closeBundle() {
      const base = readFileSync('dist/index.html', 'utf8');
      mkdirSync('dist/p', { recursive: true });
      for (const p of projects) {
        const url = `${profile.site}/p/${p.slug}`;
        const title = `${p.title} · Pranav Gupta`;
        let html = base;
        html = swap(html, /(<title>)[^<]*/, title);
        html = swap(html, /(<meta name="description" content=")[^"]*/, `${p.tagline} ${p.summary}`);
        html = swap(html, /(<link rel="canonical" href=")[^"]*/, url);
        html = swap(html, /(<meta property="og:title" content=")[^"]*/, title);
        html = swap(html, /(<meta property="og:description" content=")[^"]*/, p.tagline);
        html = swap(html, /(<meta property="og:image" content=")[^"]*/, `${profile.site}/og/${p.slug}.png`);
        html = swap(html, /(<meta property="og:url" content=")[^"]*/, url);
        writeFileSync(`dist/p/${p.slug}.html`, html);
      }
      const urls = ['/', ...projects.map((p) => `/p/${p.slug}`)];
      writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${profile.site}${u === '/' ? '/' : u}</loc></url>`).join('\n')}\n</urlset>\n`);
      writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${profile.site}/sitemap.xml\n`);
    },
  };
}

export default defineConfig({ plugins: [projectPages()] });
