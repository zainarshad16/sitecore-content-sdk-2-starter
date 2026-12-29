#!/usr/bin/env node
/**
 * Sitecore JSS -> Content SDK 2.0 (Next.js 16 App Router) Migration Auditor
 *
 * Scans a legacy JSS `src/` directory and reports:
 * 1. Pages Router APIs (`getServerSideProps`, `getStaticProps`, `next/router`)
 * 2. Legacy JSS hooks & `<Placeholder>` usages
 * 3. Deprecated `@sitecore-cloudsdk/*` imports
 * 4. Client-boundary candidates (`useState`, `useEffect`, `window`, `@sitecore-search/react`)
 * 5. Estimated Server vs. Client component split for your App Router migration
 *
 * Usage:
 *   node scripts/audit-jss-migration.mjs [targetDir]
 *   npm run audit:jss -- ./path/to/legacy-jss-app/src
 */

import fs from 'fs';
import path from 'path';

const targetArg = process.argv[2] || 'src';
const targetDir = path.resolve(process.cwd(), targetArg);

if (!fs.existsSync(targetDir)) {
  console.error(`Error: Target directory not found: ${targetDir}`);
  process.exit(1);
}

const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs']);
const IGNORE_DIRS = new Set(['node_modules', '.next', '.sitecore', '.git', 'dist', 'build']);

const RULES = [
  {
    id: 'pages-router',
    label: 'Legacy Pages Router APIs (getServerSideProps / getStaticProps / next/router)',
    regex: /\b(getServerSideProps|getStaticProps|getStaticPaths)\b|from\s+['"]next\/router['"]/g,
    advice: 'Migrate to App Router Server Components, generateStaticParams, and next/navigation.',
  },
  {
    id: 'legacy-jss',
    label: 'Legacy JSS Context & Placeholders (useSitecoreContext / pageEditing / <Placeholder>)',
    regex: /\buseSitecoreContext\b|sitecoreContext\.pageEditing|<Placeholder\b|@sitecore-jss\//g,
    advice: 'Switch to @sitecore-content-sdk/nextjs, <AppPlaceholder>, and page.mode.isEditing.',
  },
  {
    id: 'cloudsdk',
    label: 'Deprecated @sitecore-cloudsdk/* Imports',
    regex: /@sitecore-cloudsdk\//g,
    advice: 'Replace with initContentSdk + @sitecore-content-sdk/analytics-core & events in Bootstrap.tsx.',
  },
  {
    id: 'middleware',
    label: 'Legacy JSS Middleware References',
    regex: /middleware\.ts|defineMiddleware|jss-nextjs\/middleware/g,
    advice: 'Refactor into src/proxy.ts using defineProxy() with the 6-proxy App Router order.',
  },
];

const CLIENT_MARKERS =
  /\b(useState|useEffect|useRef|useReducer|useLayoutEffect|useSitecore)\b|\b(window|document|localStorage|sessionStorage)\.|@sitecore-search\/react/;

/**
 * Strip single-line and block comments while preserving string literals and
 * newline counts so reported line numbers stay exact.
 */
function stripComments(source) {
  let out = '';
  let i = 0;
  const len = source.length;
  let quote = null;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') i += 1;
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') out += '\n';
        i += 1;
      }
      i += 2;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

function collectFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, files);
    } else if (CODE_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = collectFiles(targetDir);
const findings = Object.fromEntries(RULES.map((r) => [r.id, []]));
const serverCandidates = [];
const clientCandidates = [];

for (const filePath of files) {
  const rel = path.relative(targetDir, filePath).replace(/\\/g, '/');
  const rawContent = fs.readFileSync(filePath, 'utf8');
  const codeOnly = stripComments(rawContent);
  const rawLines = rawContent.split(/\r?\n/);
  const codeLines = codeOnly.split(/\r?\n/);

  for (const rule of RULES) {
    codeLines.forEach((line, idx) => {
      if (rule.regex.test(line)) {
        findings[rule.id].push({
          file: rel,
          line: idx + 1,
          snippet: (rawLines[idx] || '').trim().slice(0, 100),
        });
      }
      rule.regex.lastIndex = 0;
    });
  }

  if (rel.includes('/components/') || rel.startsWith('components/')) {
    const hasUseClient = /^\s*['"]use client['"]/.test(codeOnly);
    if (hasUseClient || CLIENT_MARKERS.test(codeOnly)) {
      clientCandidates.push({ file: rel, hasUseClient });
    } else {
      serverCandidates.push(rel);
    }
  }
}

console.log('\n======================================================================');
console.log(' Sitecore JSS -> Content SDK 2.0 (Next.js 16 App Router) Audit Report');
console.log('======================================================================');
console.log(`Scanned directory : ${targetDir}`);
console.log(`Total source files: ${files.length}\n`);

let totalMatches = 0;
for (const rule of RULES) {
  const list = findings[rule.id];
  totalMatches += list.length;
  const status = list.length === 0 ? '[OK]' : `[${list.length} hits]`;
  console.log(`${status.padEnd(12)} ${rule.label}`);
  if (list.length > 0) {
    console.log(`             Action: ${rule.advice}`);
    list.slice(0, 8).forEach((item) => {
      console.log(`               - ${item.file}:${item.line}  ${item.snippet}`);
    });
    if (list.length > 8) {
      console.log(`               ... and ${list.length - 8} more`);
    }
  }
}

const totalComponents = serverCandidates.length + clientCandidates.length;
console.log('\n----------------------------------------------------------------------');
console.log(' Component Server/Client Classification Summary');
console.log('----------------------------------------------------------------------');
if (totalComponents === 0) {
  console.log('No component files found under a components/ folder.');
} else {
  const serverPct = Math.round((serverCandidates.length / totalComponents) * 100);
  const clientPct = 100 - serverPct;
  console.log(`Pure Server Component candidates : ${serverCandidates.length} (${serverPct}%)`);
  console.log(`Client Component ('use client')  : ${clientCandidates.length} (${clientPct}%)`);

  const missingDirective = clientCandidates.filter((c) => !c.hasUseClient);
  if (missingDirective.length > 0) {
    console.log(`\nClient candidates missing top-level 'use client' (${missingDirective.length}):`);
    missingDirective.forEach((c) => console.log(`  - ${c.file}`));
  }
}

console.log('\n----------------------------------------------------------------------');
console.log(`Total legacy migration markers found: ${totalMatches}`);
console.log('Full checklist: https://zainarshad.hashnode.dev/migrating-sitecore-jss-to-content-sdk-2-nextjs-app-router');
console.log('----------------------------------------------------------------------\n');
