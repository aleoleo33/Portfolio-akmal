import { createClient } from '@supabase/supabase-js';
import { projects } from './projects.js';

export const categories = {
  web: 'Website',
  design: 'UI/UX design',
  data: 'Data analytics'
};

type Category = keyof typeof categories;

type PostSummary = {
  category: Category;
  slug: string;
  title: string;
  caption: string;
  role: string;
  summary: string;
  tools: string;
  cover_url: string | null;
  live_url: string | null;
};

export function supabase() {
  const url = process.env.SUPABASE_URL || import.meta.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || import.meta.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, options) => fetch(input, { ...options, signal: AbortSignal.timeout(6000) })
    }
  });
}

const mapPost = (post: PostSummary) => ({
  id: `${post.category}-post-${post.slug}`,
  link: `/${post.category}/${post.slug}`,
  name: post.title,
  type: categories[post.category],
  caption: post.caption,
  role: post.role,
  tools: post.tools.split(',').map(tool => tool.trim()).filter(Boolean),
  intro: post.summary,
  process: '',
  color: '#ffd459',
  coverImage: post.cover_url ?? undefined,
  liveUrl: post.live_url ?? undefined,
  previewWidth: undefined,
  metrics: undefined,
  posted: true
});

const cacheMs = Number(process.env.PORTFOLIO_CACHE_MS ?? 30000);
let cache: { at: number; published: ReturnType<typeof mapPost>[] } | undefined;

export async function portfolio() {
  const database = supabase();
  if (!database) return projects;
  let published: ReturnType<typeof mapPost>[];
  if (cache && Date.now() - cache.at < cacheMs) {
    published = cache.published;
  } else {
    const { data, error } = await database.from('portfolio_posts')
      .select('category, slug, title, caption, role, summary, tools, cover_url, live_url')
      .eq('published', true).order('created_at', { ascending: false });
    if (error) {
      console.warn('Portfolio posts unavailable', error.code);
      return projects;
    }
    published = (data as PostSummary[]).map(mapPost);
    cache = { at: Date.now(), published };
  }
  const existing = new Set(projects.map(project => project.link));
  return [...published.filter(project => !existing.has(project.link)), ...projects];
}

export async function postBody(link: string) {
  const database = supabase();
  if (!database) return null;
  const [category, slug] = link.split('/').filter(Boolean);
  const { data, error } = await database.from('portfolio_posts')
    .select('body').eq('category', category).eq('slug', slug).maybeSingle();
  if (error) {
    console.warn('Portfolio post body unavailable', error.code);
    return null;
  }
  return (data as { body?: string } | null)?.body ?? null;
}
