#!/usr/bin/env node
// Gera os ícones PNG e a imagem de compartilhamento a partir do favicon e das cores da marca.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { chromium } from '@playwright/test';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svg = readFileSync(join(root, 'public/favicon.svg'), 'utf8').replace('rx="8"', 'rx="0"');
for (const size of [180, 512]) await sharp(Buffer.from(svg), { density: 72 * (size / 48) }).resize(size, size).png().toFile(join(root, `public/icon-${size}.png`));

const font = (f) => readFileSync(join(root, 'node_modules/@fontsource/young-serif/files', f)).toString('base64');
const spines = [['#f2745f', 330, 64], ['#3f6b57', 390, 48], ['#fffaf0', 300, 76], ['#d9a441', 360, 42], ['#f2745f', 410, 56], ['#6f86b5', 320, 70], ['#3f6b57', 280, 50], ['#fffaf0', 400, 44], ['#f2745f', 345, 78]];
const html = `<style>@font-face{font-family:YS;src:url(data:font/woff2;base64,${font('young-serif-latin-400-normal.woff2')})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#14284b;color:#fffaf0;font-family:YS;position:relative;overflow:hidden}
h1{font-size:104px;font-weight:400;position:absolute;left:72px;top:56px;line-height:1}p{position:absolute;left:76px;top:200px;font-size:52px;line-height:1.15;width:440px}
div{position:absolute;right:56px;bottom:44px;display:flex;align-items:flex-end;gap:5px}i{border-radius:4px 4px 0 0;display:block}hr{position:absolute;left:0;right:0;bottom:0;height:44px;border:0;background:#f7efdc}</style>
<h1>ReLivro</h1><p>Livro bom não termina na primeira leitura.</p><div>${spines.map(([c, h, w]) => `<i style="background:${c};height:${h}px;width:${w}px"></i>`).join('')}</div><hr>`;
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html); await page.evaluate(() => document.fonts.ready);
writeFileSync(join(root, 'public/og.png'), await sharp(await page.screenshot()).png({ palette: true }).toBuffer());
await browser.close();
