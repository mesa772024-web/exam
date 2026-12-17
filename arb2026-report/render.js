// Renders report.html to PDF + per-page PNG previews and reports overflowing pages.
// usage: node render.js <dir> [pngScale]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = path.resolve(process.argv[2] || '.');
  const scale = Number(process.argv[3] || 1);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: scale });
  await page.goto('file://' + path.join(dir, 'report.html'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.body.dataset.ready === '1');
  // overflow check: any element in .body going below the footer top
  const issues = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.page').forEach((pg, i) => {
      const foot = pg.querySelector('.foot');
      const body = pg.querySelector('.body');
      if (!foot || !body) return;
      const limit = foot.getBoundingClientRect().top - 2;
      let maxB = 0;
      body.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.height > 0) maxB = Math.max(maxB, r.bottom); });
      out.push({ page: i + 1, free_px: Math.round(limit - maxB) });
    });
    return out;
  });
  console.log(JSON.stringify(issues));
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: path.join(dir, 'out', 'Arbitration_Forum_2026_Recommendations.pdf'), preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  await page.addStyleTag({ content: 'html,body{background:#fff}.page{margin:0}' });
  const pages = await page.$$('.page');
  for (let i = 0; i < pages.length; i++) {
    await pages[i].screenshot({ path: path.join(dir, 'out', `p${String(i + 1).padStart(2, '0')}.png`) });
  }
  await browser.close();
})();
