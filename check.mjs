import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { projects } from './src/data/projects.js';
import { certificates } from './src/data/certificates.js';

// Exercise the built server against a local Supabase API substitute.
const stored = new Map();
const fakeSupabase = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const writer = request.headers.authorization === 'Bearer owner-session';
  const reply = (data, status = 200) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(data));
  };
  let raw = '';
  for await (const chunk of request) raw += chunk;
  const input = raw ? JSON.parse(raw) : {};
  if (url.pathname === '/auth/v1/token') {
    const isOwner = input.email === 'owner@example.test';
    return reply({
      access_token: isOwner ? 'owner-session' : 'guest-session',
      refresh_token: 'test-refresh',
      expires_in: 3600,
      token_type: 'bearer',
      user: { id: input.email, email: input.email }
    });
  }
  if (url.pathname.endsWith('/rpc/is_portfolio_owner')) return reply(writer);
  if (!url.pathname.endsWith('/portfolio_posts')) return reply({}, 404);
  if (request.method === 'GET') {
    let rows = [...stored.values()];
    if (!writer) rows = rows.filter(post => post.published);
    for (const [name, value] of url.searchParams) {
      if (value.startsWith('eq.')) rows = rows.filter(post => String(post[name]) === value.slice(3));
    }
    if (url.searchParams.get('select') === 'body') rows = rows.map(({ body }) => ({ body }));
    if ((request.headers.accept ?? '').includes('vnd.pgrst.object+json')) {
      return rows.length === 1 ? reply(rows[0]) : reply({ code: 'PGRST116', message: 'Single row expected' }, 406);
    }
    return reply(rows);
  }
  if (!writer) return reply({ code: '42501', message: 'Forbidden' }, 403);
  for (const post of Array.isArray(input) ? input : [input]) stored.set(post.category + '/' + post.slug, post);
  return reply([], 201);
}).listen(0, '127.0.0.1');
await once(fakeSupabase, 'listening');
const fakeUrl = 'http://127.0.0.1:' + fakeSupabase.address().port;
const reservation = createServer().listen(0, '127.0.0.1');
await once(reservation, 'listening');
const port = reservation.address().port;
await new Promise(resolve => reservation.close(resolve));
const base = 'http://127.0.0.1:' + port;
const child = spawn(process.execPath, ['dist/server/entry.mjs'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(port),
    SUPABASE_URL: fakeUrl, SUPABASE_PUBLISHABLE_KEY: 'test-key', PORTFOLIO_CACHE_MS: '0' },
  stdio: 'inherit'
});
const page = path => fetch(base + path, { signal: AbortSignal.timeout(5000) });
const html = async path => {
  const response = await page(path);
  assert.equal(response.status, 200, path);
  return response.text();
};
const runPost = (data, email = 'owner@example.test') => new Promise((resolve, reject) => {
  const post = spawn(process.execPath, ['scripts/post.mjs'], {
    env: { ...process.env, SUPABASE_URL: fakeUrl, SUPABASE_PUBLISHABLE_KEY: 'test-key',
      SUPABASE_OWNER_EMAIL: email, SUPABASE_OWNER_PASSWORD: 'test-password' },
    stdio: ['pipe', 'pipe', 'pipe']
  });
  let output = '';
  post.stdout.on('data', chunk => output += chunk);
  post.stderr.on('data', chunk => output += chunk);
  post.on('error', reject);
  post.on('close', code => resolve({ code, output }));
  post.stdin.end(JSON.stringify(data));
});
try {
for (let attempt = 0; ; attempt++) {
  if (await page('/').then(() => true, () => false)) break;
  if (attempt === 40 || child.exitCode !== null) throw new Error('Test server failed to start.');
  await setTimeout(100);
}
const home = await html('/');
const work = await html('/work/');
assert.match(home.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),/I design apps, write code (&amp;|&) dig into data\./);
assert.match(home, /<image href="\/raut\.svg"/);
assert.ok(home.includes('aria-label="Send Raut a heart"'));
assert.equal(home.match(/href="#pixel-heart"/g)?.length,2);
assert.match(home, /class="pupils"[^>]*>\s*<ellipse[^>]+>\s*(?:<\/ellipse>\s*)?<ellipse/);
assert.match(work, /class="number"[^>]*>\s*<img src="\/raut\.svg"/);
assert.match(home,/class="intro-screen"[^>]*>\s*<img src="\/raut\.svg"/);
assert.ok(home.includes('href="/work/"') && home.includes('href="/about/"'));
assert.match(home, /src="\/raut-halftone\.webp"/);
assert.ok(readFileSync('dist/client/raut-halftone.webp').length);
assert.ok(home.includes('aria-controls="phone"') && home.includes('<dialog id="phone"'));
assert.ok(home.includes('iphone4s-home-btn'));
for (const app of ['music','notes','safari','photos','phone']) {
  assert.ok(home.includes('data-app="'+app+'"') && home.includes('data-screen="'+app+'"'));
}
for (const path of ['','work/','about/']) {
  const content = await html('/'+path);
  assert.ok(content.includes('aria-controls="menu"'));
  const menu = content.match(/<nav class="option-wheel"[^>]*>(.*?)<\/nav>/s)?.[1];
  assert.ok(menu);
  assert.deepEqual([...menu.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ['/','/work/','/about/']);
  assert.equal(menu.match(/aria-current="page"/g)?.length, 1);
  assert.match(menu, new RegExp('href="/'+path+'" aria-current="page"'));
}
assert.equal(projects.filter(p => p.liveUrl).length, 5);
assert.equal(new Set(projects.map(p => p.link)).size, 13);
for (const [i,p] of projects.entries()) {
  const page = await html(p.link + '/');
  assert.ok(work.includes('href="'+p.link+'/"'));
  assert.ok(page.includes('href="/work/"'));
  assert.ok(page.includes('href="'+projects[(i+1)%projects.length].link+'/"'));
  assert.ok(page.includes('<h1') && page.includes(p.name));
  assert.equal(page.includes('<iframe'), !!p.liveUrl);
  if (p.liveUrl) {
    assert.ok(page.includes('<iframe src="'+p.liveUrl+'"'));
    assert.ok(page.includes('href="'+p.liveUrl+'"'));
  }
  if (p.coverImage) assert.ok(readFileSync('dist/client'+p.coverImage).length);
}
for (const name of ['kirimlaju', 'gayanara']) {
  assert.match(await html('/data/'+name+'/'), new RegExp('data-case-dashboard="'+name+'"'));
  const data = JSON.parse(readFileSync('dist/client/assets/data/'+name+'.json', 'utf8'));
  assert.ok(data.rows.length > 0);
  assert.ok(data.rows.every(row => row.length === data.columns.length));
  assert.ok(data.columns.every(column => !/address|tracking|customer|email|phone|review/i.test(column)));
}
assert.equal(certificates.length, 5);
for (const c of certificates) assert.equal(readFileSync('dist/client'+c.pdfFile,'ascii').slice(0,4),'%PDF');

const post = { category:'design', slug:'test-project', title:'Test Project',
  caption:'Integration test', role:'Designer', summary:'Draft summary', body:'First draft.',
  tools:['Figma','Astro'], published:false };
assert.notEqual((await runPost({ ...post, live_url:'javascript:alert(1)' })).code, 0);
assert.notEqual((await runPost({ ...post, category:'web', slug:'spendwise' })).code, 0);
const denied = await runPost(post, 'guest@example.test');
assert.equal(denied.code, 1);
assert.match(denied.output, /restricted to the registered portfolio owner/);
assert.equal((await runPost(post)).code, 0);
assert.doesNotMatch(await html('/work/'), /Test Project/);
assert.equal((await page('/design/test-project/')).status, 404);
assert.equal((await runPost({ ...post, published:true })).code, 0);
assert.match(await html('/work/'), /Test Project/);
const detail = await html('/design/test-project/');
assert.match(detail, /First draft\./);
assert.match(detail, /Figma, Astro/);

console.log(`Checked ${projects.length} projects, 5 certificates, and owner-only local posting.`);
} finally {
  child.kill();
  fakeSupabase.close();
}
