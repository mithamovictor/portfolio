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

const DEV_TO_API_URL = process.env.DEV_TO_API_URL;
const DEV_TO_API_KEY = process.env.DEV_TO_API_KEY;

/** Fetch articles for the configured dev.to user. Returns [] on failure. */
export async function fetchDevToArticles(limit?: number): Promise<DevToArticle[]> {
  try {
    const url = DEV_TO_API_URL || 'https://dev.to/api/articles/me/all';
    const res = await fetch(url, {
      headers: {
        'api-key': DEV_TO_API_KEY || '',
        Accept: 'application/vnd.forem.api-v1+json',
      },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as DevToArticle[];
    const published = data.filter((a) => a.published);
    return limit ? published.slice(0, limit) : published;
  } catch {
    return [];
  }
}
