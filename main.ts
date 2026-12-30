// Tundra Bison Condor — entry program for the Boost-X daily round of 30 Dec 2026.
// The posts on X are the entry; this program only validates POSTS.json and copies it to the output folder.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const statusPattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

const raw = readFileSync(join(sourceDir, 'POSTS.json'), 'utf8');
const parsed: unknown = JSON.parse(raw);
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  console.error('POSTS.json must list between 1 and 4 post URLs');
  process.exit(1);
}

let handle: string | null = null;
const seen = new Set<string>();
for (const post of posts) {
  const match = typeof post === 'string' ? statusPattern.exec(post) : null;
  if (!match) {
    console.error(`not an X status URL: ${String(post)}`);
    process.exit(1);
  }
  if (handle === null) handle = match[1];
  if (match[1] !== handle) {
    console.error('all posts must come from one X account');
    process.exit(1);
  }
  if (seen.has(match[2])) {
    console.error(`duplicate post id: ${match[2]}`);
    process.exit(1);
  }
  seen.add(match[2]);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), JSON.stringify({ posts }, null, 2) + '\n');
console.log(`wrote ${posts.length} post(s) for @${handle}`);
