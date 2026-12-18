// Renders the PNG app icons from assets/images/daymark-mark.svg. Run: node scripts/render-icons.cjs
const { readFileSync } = require('node:fs');
const path = require('node:path');
// Playwright is not a project dependency: install it globally, or use a machine that has it.
const { chromium } = require('playwright');

const mark = readFileSync(path.join(__dirname, '../assets/images/daymark-mark.svg'), 'utf8');
const markUri = `data:image/svg+xml;base64,${Buffer.from(mark).toString('base64')}`;
const out = (name) => path.join(__dirname, '../assets/images', name);

const targets = [
  // name, size, background, mark scale, corner radius
  ['icon.png', 1024, '#426B53', 1, 0],
  ['adaptive-icon-foreground.png', 1024, 'transparent', 0.62, 0],
  ['splash-icon.png', 512, '#426B53', 1, 112],
  ['favicon.png', 96, '#426B53', 1, 22],
];

(async () => {
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, bg, scale, radius] of targets) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">
    <div style="width:${size}px;height:${size}px;background:${bg};border-radius:${radius}px;display:grid;place-items:center">
      <img src="${markUri}" style="width:${size * scale}px;height:${size * scale}px"></div></body></html>`);
  await page.screenshot({ path: out(name), omitBackground: true });
}
await browser.close();
})();
