'use client';

import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { nightOwl } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Register the languages used across the blog examples

const LANG_LABELS: Record<string, string> = {
  java: 'Java',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  csharp: 'C#',
  cs: 'C#',
  'c#': 'C#',
  rust: 'Rust',
  rs: 'Rust',
  python: 'Python',
  py: 'Python',
  bash: 'Bash',
  shell: 'Shell',
  sh: 'Shell',
  json: 'JSON',
  sql: 'SQL',
  yaml: 'YAML',
  yml: 'YAML',
  html: 'HTML',
  xml: 'XML',
  css: 'CSS',
  go: 'Go',
  kotlin: 'Kotlin',
  swift: 'Swift',
  php: 'PHP',
  ruby: 'Ruby',
  docker: 'Dockerfile',
  dockerfile: 'Dockerfile',
  nginx: 'Nginx',
  markdown: 'Markdown',
  md: 'Markdown',
};

interface CodeBlockProps {
  language?: string;
  code: string;
}

/**
 * IDE-style code block — night-owl syntax theme, Victor Mono font with
 * ligatures, macOS-style window chrome (traffic lights + language label).
 */
const CodeBlock: FC<CodeBlockProps> = ({ language, code }) => {
  const lang = (language || 'text').toLowerCase();
  const label = LANG_LABELS[lang] || (language ? language : 'code');

  return (
    <Box
      className="code-block"
      sx={{
        my: 3,
        borderRadius: 2,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: '#011627', // night-owl background
        boxShadow: '0 8px 24px rgba(1,22,39,0.25)',
      }}
    >
      {/* IDE title bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          py: 1,
          bgcolor: 'rgba(255,255,255,0.04)',
          borderBottom: '1px solid',
          borderColor: 'rgba(255,255,255,0.08)',
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.6 }}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <Box key={c} sx={{ width: 11, height: 11, borderRadius: '50%', bgcolor: c, opacity: 0.9 }} />
          ))}
        </Box>
        <Typography
          variant="caption"
          sx={{
            ml: 1,
            fontFamily: '"Victor Mono", monospace',
            fontSize: '0.72rem',
            color: 'rgba(255,255,255,0.55)',
            letterSpacing: 0.5,
            textTransform: 'uppercase',
          }}
        >
          {label}
        </Typography>
      </Box>

      <SyntaxHighlighter
        language={lang}
        style={nightOwl}
        showLineNumbers
        wrapLongLines={false}
        customStyle={{
          margin: 0,
          padding: '16px 20px',
          background: 'transparent',
          fontSize: '0.85rem',
          lineHeight: 1.7,
        }}
        lineNumberStyle={{
          color: 'rgba(255,255,255,0.25)',
          fontFamily: '"Victor Mono", monospace',
          fontSize: '0.8rem',
          paddingRight: '16px',
          userSelect: 'none',
        }}
        codeTagProps={{ style: { fontFamily: '"Victor Mono", monospace' } }}
      >
        {code.replace(/\n$/, '')}
      </SyntaxHighlighter>
    </Box>
  );
};

export default CodeBlock;
