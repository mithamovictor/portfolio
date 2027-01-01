import { marked } from 'marked';
import DOMPurify from 'dompurify';

/** Render dev.to markdown body to sanitized HTML for display on-site. */
export function renderMarkdown(md: string): string {
  if (!md) return '';
  const html = marked.parse(md, { async: false }) as string;
  return DOMPurify.sanitize(html, {
    ADD_ATTR: ['target'],
    FORBID_TAGS: ['style', 'script', 'iframe', 'form'],
  });
}
