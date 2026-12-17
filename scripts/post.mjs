import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { createClient } from '@supabase/supabase-js';
import { projects } from '../src/data/projects.js';

const categories = { web: 'Website', design: 'UI/UX design', data: 'Data analytics' };
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;

async function readPassword() {
  if (process.env.SUPABASE_OWNER_PASSWORD) return process.env.SUPABASE_OWNER_PASSWORD;
  if (!process.stdin.isTTY) {
    throw new Error('Use a project JSON file to enter your password interactively, or supply SUPABASE_OWNER_PASSWORD for this process.');
  }
  const silentOutput = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const prompt = createInterface({ input: process.stdin, output: silentOutput, terminal: true });
  process.stderr.write('Supabase owner password: ');
  try {
    return await prompt.question('');
  } finally {
    prompt.close();
    process.stderr.write('\n');
  }
}

function parsePost(input) {
  const read = name => String(input[name] ?? '').trim();
  const required = (name, label, limit) => {
    const value = read(name);
    if (!value || value.length > limit) throw new Error(`${label} needs 1–${limit} characters.`);
    return value;
  };
  const readUrl = (name, label) => {
    const value = read(name);
    if (!value) return null;
    const parsed = URL.parse(value);
    if (!parsed || parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.href.length > 2048) {
      throw new Error(`${label} needs a valid HTTPS URL.`);
    }
    return parsed.href;
  };
  const category = read('category');
  const slug = read('slug');
  if (!Object.hasOwn(categories, category)) throw new Error('Choose a project category: web, design, or data.');
  if (slug.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('Use lowercase letters, numbers, and hyphens for the project URL.');
  }
  if (projects.some(project => project.link === `/${category}/${slug}`)) {
    throw new Error('That URL belongs to an existing portfolio project.');
  }
  const tools = Array.isArray(input.tools) ? input.tools.join(', ') : read('tools');
  if (tools.length > 320) throw new Error('Tools needs 320 characters or fewer.');
  return {
    category,
    slug,
    title: required('title', 'Title', 90),
    caption: required('caption', 'Short description', 100),
    role: required('role', 'Role', 140),
    summary: required('summary', 'Introduction', 450),
    body: required('body', 'Project story', 12000),
    tools,
    cover_url: readUrl('cover_url', 'Cover'),
    live_url: readUrl('live_url', 'Live preview'),
    published: input.published === true
  };
}

try {
  const email = process.env.SUPABASE_OWNER_EMAIL?.trim();
  if (!url || !key || !email) throw new Error('Set SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and SUPABASE_OWNER_EMAIL in your local .env.');
  const file = process.argv[2];
  const raw = file ? readFileSync(file, 'utf8') : readFileSync(0, 'utf8');
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    throw new Error('Project input must be valid JSON.');
  }
  const post = parsePost(input);
  const database = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, options) => fetch(input, { ...options, signal: AbortSignal.timeout(10000) }) }
  });
  const { error: signInError } = await database.auth.signInWithPassword({ email, password: await readPassword() });
  if (signInError) throw new Error('Could not sign in to Supabase. Check the owner email and password.');
  const access = await database.rpc('is_portfolio_owner');
  if (access.error) throw new Error('Could not verify the owner. Check the Supabase connection and migration.');
  if (access.data !== true) throw new Error('Posting is restricted to the registered portfolio owner.');
  const { error } = await database.from('portfolio_posts').upsert(post, { onConflict: 'category,slug' });
  if (error) throw new Error(error.message);
  console.log(`Saved ${post.category}/${post.slug} (${post.published ? 'published' : 'draft'}).`);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Could not save project.');
  process.exitCode = 1;
}
