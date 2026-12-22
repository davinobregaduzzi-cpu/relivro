#!/usr/bin/env node
// Gera os ícones PNG e a imagem de compartilhamento a partir da marca (src/components/Brand.tsx), do favicon e da foto de abertura.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { chromium } from '@playwright/test';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p));
const svg = read('public/favicon.svg').toString().replace('rx="11"', 'rx="0"');
for (const size of [180, 512]) await sharp(Buffer.from(svg), { density: 72 * (size / 48) }).resize(size, size).png().toFile(join(root, `public/icon-${size}.png`));

const letters = read('src/components/Brand.tsx').toString().match(/fill="currentColor" d="([^"]+)"/)[1];
const logo = `<svg viewBox="16 26 1840 794" width="430" fill="#526B59"><path d="${letters}"/><path d="M1462 30 1262 210l45 37 155-127Z" fill="#d98768"/><path d="m1462 30 200 180-45 37-155-127Z" fill="#c4704f"/><circle cx="1785" cy="748" r="66"/></svg>`;
const html = `<style>@font-face{font-family:D;src:url(data:font/woff2;base64,${read('node_modules/@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2').toString('base64')})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#F4F0E7;color:#343A35;font-family:D;position:relative;overflow:hidden}
svg{position:absolute;left:72px;top:84px}p{position:absolute;left:74px;top:344px;font-size:58px;line-height:1.1;width:520px}
img{position:absolute;right:64px;top:52px;width:480px;height:640px;object-fit:cover;object-position:62% 50%;clip-path:polygon(0 14%,50% 0,100% 14%,100% 100%,0 100%)}</style>
${logo}<p>Livro bom a gente relê.</p><img src="data:image/webp;base64,${read('src/assets/estante.webp').toString('base64')}">`;
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html); await page.evaluate(() => document.fonts.ready);
writeFileSync(join(root, 'public/og.png'), await sharp(await page.screenshot()).png({ palette: true, quality: 90 }).toBuffer());
await browser.close();
