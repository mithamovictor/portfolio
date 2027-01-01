'use client';

import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { marked, Token, Tokens } from 'marked';
import DOMPurify from 'dompurify';
import CodeBlock from '@/components/CodeBlock';

/** Inline markdown → sanitized HTML (links, bold, code, etc.) */
function inline(text: string): string {
  return DOMPurify.sanitize(marked.parseInline(text, { async: false }) as string);
}

function renderTokens(tokens: Token[]): React.ReactNode[] {
  return tokens.map((token, i) => {
    switch (token.type) {
      case 'code': {
        const t = token as Tokens.Code;
        return <CodeBlock key={i} language={t.lang} code={t.text} />;
      }
      case 'heading': {
        const t = token as Tokens.Heading;
        const content = <span dangerouslySetInnerHTML={{ __html: inline(t.text) }} />;
        const variant = t.depth <= 2 ? 'h4' : t.depth === 3 ? 'h5' : 'h6';
        return (
          <Typography key={i} variant={variant} sx={{ fontWeight: 700, mt: 3, mb: 1.5, color: 'text.primary' }}>
            {content}
          </Typography>
        );
      }
      case 'paragraph': {
        const t = token as Tokens.Paragraph;
        return (
          <Typography key={i} component="p" sx={{ lineHeight: 1.8, mb: 1.5, color: 'text.primary' }}>
            <span dangerouslySetInnerHTML={{ __html: inline(t.text) }} />
          </Typography>
        );
      }
      case 'list': {
        const t = token as Tokens.List;
        const items = t.items.map((item, j) => (
          <li key={j}>
            <span dangerouslySetInnerHTML={{ __html: inline(item.text) }} />
            {item.tokens && item.tokens.length > 0 && item.tokens[0].type !== 'text' && (
              <Box component="span" sx={{ display: 'block' }}>
                {renderTokens(item.tokens)}
              </Box>
            )}
          </li>
        ));
        return t.ordered ? (
          <Box component="ol" key={i} sx={{ pl: 3, mb: 1.5, '& li': { lineHeight: 1.8, mb: 0.5 } }}>
            {items}
          </Box>
        ) : (
          <Box component="ul" key={i} sx={{ pl: 3, mb: 1.5, '& li': { lineHeight: 1.8, mb: 0.5 } }}>
            {items}
          </Box>
        );
      }
      case 'blockquote': {
        const t = token as Tokens.Blockquote;
        return (
          <Box
            key={i}
            sx={{
              borderLeft: '3px solid',
              borderColor: 'primary.main',
              pl: 2,
              color: 'text.secondary',
              my: 2,
              '& p': { mb: 1 },
            }}
          >
            {renderTokens(t.tokens)}
          </Box>
        );
      }
      case 'hr':
        return (
          <Box key={i} component="hr" sx={{ border: 'none', borderTop: '1px solid', borderColor: 'divider', my: 3 }} />
        );
      case 'html': {
        const t = token as Tokens.HTML;
        return (
          <Box
            key={i}
            sx={{ '& img': { maxWidth: '100%', borderRadius: 1 }, '& iframe': { maxWidth: '100%' } }}
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(t.text, {
                ADD_TAGS: ['iframe'],
                ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder'],
              }),
            }}
          />
        );
      }
      case 'table': {
        const t = token as Tokens.Table;
        return (
          <Box key={i} sx={{ overflowX: 'auto', my: 2 }}>
            <Box
              component="table"
              sx={{
                borderCollapse: 'collapse',
                width: '100%',
                '& th, & td': { border: '1px solid', borderColor: 'divider', px: 1.5, py: 1, textAlign: 'left' },
                '& th': { bgcolor: 'action.hover', fontWeight: 700 },
              }}
            >
              <thead>
                <tr>
                  {t.header.map((h, j) => (
                    <th key={j} dangerouslySetInnerHTML={{ __html: inline(h.text) }} />
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((row, j) => (
                  <tr key={j}>
                    {row.map((cell, k) => (
                      <td key={k} dangerouslySetInnerHTML={{ __html: inline(cell.text) }} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </Box>
          </Box>
        );
      }
      case 'text': {
        const t = token as Tokens.Text;
        return (
          <Typography key={i} component="p" sx={{ lineHeight: 1.8, mb: 1.5, color: 'text.primary' }}>
            <span dangerouslySetInnerHTML={{ __html: inline(t.text) }} />
          </Typography>
        );
      }
      default:
        return null;
    }
  });
}

interface MarkdownRendererProps {
  markdown: string;
}

/** Renders dev.to markdown with IDE-style code blocks (night-owl + Victor Mono). */
const MarkdownRenderer: FC<MarkdownRendererProps> = ({ markdown }) => {
  const tokens = marked.lexer(markdown || '');
  return <Box className="post-body">{renderTokens(tokens)}</Box>;
};

export default MarkdownRenderer;
