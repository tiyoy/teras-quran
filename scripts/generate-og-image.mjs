import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataUri = (file, mime) =>
  `data:${mime};base64,${fs.readFileSync(path.join(root, file)).toString('base64')}`;

const jakarta = dataUri(
  'node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2',
  'font/woff2'
);
const amiri = dataUri('public/fonts/amiri-quran.woff2', 'font/woff2');
const icon = dataUri('public/icons/icon-512.png', 'image/png');

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'PJS';
    src: url('${jakarta}') format('woff2');
    font-weight: 200 800;
    font-style: normal;
  }
  @font-face {
    font-family: 'AmiriQuran';
    src: url('${amiri}') format('woff2');
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 1200px;
    height: 630px;
    background: #0f52ba;
    color: #ffffff;
    font-family: 'PJS', system-ui, sans-serif;
    overflow: hidden;
  }
  .frame {
    position: absolute;
    inset: 28px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 28px;
    padding: 52px 56px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 40px;
  }
  .left { max-width: 720px; }
  .eyebrow {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.22em;
    color: #dbe8ff;
  }
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 999px;
    background: #ffd166;
  }
  .arabic {
    margin-top: 26px;
    font-family: 'AmiriQuran', serif;
    font-size: 54px;
    line-height: 1.25;
    color: #ffd166;
  }
  h1 {
    margin-top: 10px;
    font-size: 86px;
    line-height: 0.98;
    letter-spacing: -0.045em;
    font-weight: 800;
  }
  .sub {
    margin-top: 22px;
    font-size: 26px;
    font-weight: 500;
    color: #e1ecfa;
  }
  .pills {
    display: flex;
    gap: 10px;
    margin-top: 28px;
  }
  .pills span {
    border: 1px solid rgba(255, 255, 255, 0.28);
    border-radius: 999px;
    padding: 8px 16px;
    font-size: 17px;
    font-weight: 600;
    color: #f2f7ff;
  }
  .right {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
  }
  .logo {
    width: 250px;
    height: 250px;
    border-radius: 44px;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 26px;
    box-shadow: 0 0 0 12px rgba(255, 255, 255, 0.09);
  }
  .logo img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    border-radius: 22px;
  }
  .url {
    position: absolute;
    left: 56px;
    bottom: 26px;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: rgba(255, 255, 255, 0.72);
  }
</style>
</head>
<body>
  <div class="frame">
    <div class="left">
      <div class="eyebrow"><span class="dot"></span>TERAS QUR'AN</div>
      <div class="arabic">القرآن الكريم</div>
      <h1>Al-Qur'an<br />Digital</h1>
      <p class="sub">Baca · Dengarkan · Hafalkan · Offline</p>
      <div class="pills">
        <span>114 Surah</span>
        <span>30 Juz</span>
        <span>Tafsir Kemenag</span>
      </div>
    </div>
    <div class="right">
      <div class="logo"><img src="${icon}" alt="" /></div>
    </div>
    <div class="url">teras-quran.vercel.app</div>
  </div>
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: path.join(root, 'public/og-cover.png') });
await browser.close();
console.log('Wrote public/og-cover.png');
