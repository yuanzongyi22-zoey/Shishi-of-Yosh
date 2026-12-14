const fs = require('fs');
const { chromium } = require('C:/Users/zoye/Documents/Codex/2026-07-30/files-mentioned-by-the-user-v3/node_modules/playwright');
const sources = [
  'C:/Users/zoye/AppData/Local/Temp/codex-clipboard-5a6e2573-d045-483a-8aaf-bac41505067e.png',
  'C:/Users/zoye/AppData/Local/Temp/codex-clipboard-57d70816-3cbd-4760-a940-08aff89719ee.png'
];
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Users/zoye/AppData/Local/ms-playwright/chromium-1217/chrome-win64/chrome.exe' });
  const page = await browser.newPage();
  for (let i = 0; i < sources.length; i++) {
    const data = 'data:image/png;base64,' + fs.readFileSync(sources[i]).toString('base64');
    const result = await page.evaluate(async ({ data, i }) => {
      const image = new Image(); image.src = data; await image.decode();
      const canvas = document.createElement('canvas');
      if (i === 0) { canvas.width = 1200; canvas.height = 1800; canvas.getContext('2d').drawImage(image, 0, 0, 1200, 1800); }
      else { canvas.width = 280; canvas.height = 430; canvas.getContext('2d').drawImage(image, image.width * .40, image.height * .14, image.width * .20, image.height * .68, 0, 0, 280, 430); }
      return { dimensions: [image.width, image.height], encoded: canvas.toDataURL('image/webp', .72).split(',')[1] };
    }, { data, i });
    const target = i === 0 ? 'public/night-sea-water.webp' : 'public/night-sea-vessel.webp';
    fs.writeFileSync(target, Buffer.from(result.encoded, 'base64'));
    console.log(target, result.dimensions, fs.statSync(target).size);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
