'use client';

import { FC, useCallback, useEffect, useState } from 'react';
import ContentEditor from '@/pages/portal/ContentEditor';
import { get } from '@/lib/api';
import type { ISiteContent } from '@/lib/types';

/**
 * Site content page — loads the current SiteContent document via
 * GET /api/content and hands it to the client-side editor.
 */
const ContentPage: FC = () => {
  const [content, setContent] = useState<ISiteContent | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    get<{ content: ISiteContent | null }>('/content')
      .then((d) => setContent(d.content))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  if (loading) return null;
  return <ContentEditor initial={content} onChanged={load} />;
};

export default ContentPage;
