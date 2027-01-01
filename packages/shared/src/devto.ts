import { existsSync } from 'fs';
import path from 'path';

// dev.to config lives in its own .env.devto (repo root) — kept separate from
// the main .env. process.loadEnvFile does NOT override vars already set in
// the environment (e.g. docker env_file / CI secrets win).
try {
  const here = __dirname; // CJS build — works from src/ and dist/
  const candidates = [
    path.resolve(here, '../../../.env.devto'), // packages/shared/{src,dist} → repo root
    path.resolve(process.cwd(), '.env.devto'),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      process.loadEnvFile(candidate);
      break;
    }
  }
} catch {
  /* no .env.devto — rely on process.env */
}

export interface DevToArticle {
  type_of: 'article';
  id: number;
  title: string;
  description: string;
  published: boolean;
  published_at: string;
  slug: string;
  path: string;
  url: string;
  comments_count: number;
  public_reactions_count: number;
  page_views_count: number;
  published_timestamp: string;
  body_markdown: string;
  positive_reactions_count: number;
  social_image: string | null;
  cover_image: string | null;
  tag_list: string[];
  canonical_url: string;
  reading_time_minutes: number;
  user: {
    name: string;
    username: string;
    twitter_username: string | null;
    github_username: string | null;
    user_id: number;
    website_url: string | null;
    profile_image: string;
    profile_image_90: string;
  };
}

// Public articles endpoint — no API key required. DEV_TO_API_URL may hold a
// full custom URL; otherwise we build the public "articles by username" URL.
const DEV_TO_API_URL = process.env.DEV_TO_API_URL;
const DEV_TO_API_KEY = process.env.DEV_TO_API_KEY;
const DEV_TO_USERNAME = process.env.DEV_TO_USERNAME || 'mithamovictor';

function articlesUrl(): string {
  if (DEV_TO_API_URL) return DEV_TO_API_URL;
  return `https://dev.to/api/articles?username=${encodeURIComponent(DEV_TO_USERNAME)}&per_page=30`;
}

/** Fetch published articles for the configured dev.to user. Returns [] on failure. */
export async function fetchDevToArticles(limit?: number): Promise<DevToArticle[]> {
  try {
    const headers: Record<string, string> = { Accept: 'application/vnd.forem.api-v1+json' };
    if (DEV_TO_API_KEY) headers['api-key'] = DEV_TO_API_KEY;
    const res = await fetch(articlesUrl(), { headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const data = (await res.json()) as DevToArticle[];
    const published = data.filter((a) => a.published !== false);
    return limit ? published.slice(0, limit) : published;
  } catch {
    return [];
  }
}
