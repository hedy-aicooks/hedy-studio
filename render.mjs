import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const config = JSON.parse(fs.readFileSync(path.join(root, 'products.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public', 'voice_manifest.json'), 'utf8'));
const argv = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const onlyProducts = new Set(arg('--products', '').split(',').filter(Boolean));
const onlyLangs = new Set(arg('--langs', '').split(',').filter(Boolean));
const singleProduct = arg('--product');
const singleLang = arg('--lang');
if (singleProduct) onlyProducts.add(singleProduct);
if (singleLang) onlyLangs.add(singleLang);
const aspect = arg('--aspect', 'both');
const concurrency = Number(arg('--concurrency', process.platform === 'win32' ? '1' : '2'));

const items = manifest.filter((m) =>
  (!onlyProducts.size || onlyProducts.has(m.id)) && (!onlyLangs.size || onlyLangs.has(m.lang)));
if (!items.length) throw new Error('No manifest items matched --product / --lang');

const bundleOptions = {entryPoint: path.join(root, 'src', 'index.ts'),
  onProgress: (p) => { if (p % 25 === 0) console.log('BUNDLE', p + '%'); }};
// On Linux CI runners Remotion downloads its own Chrome Headless Shell.
if (process.platform === 'win32') {
  bundleOptions.browserExecutable = process.env.REMOTION_BROWSER ||
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
}
const serveUrl = await bundle(bundleOptions);

const renderOptions = {
  codec: 'h264', crf: 20, pixelFormat: 'yuv420p', concurrency,
  timeoutInMilliseconds: 180000,
};
if (process.platform === 'win32') {
  renderOptions.browserExecutable = bundleOptions.browserExecutable;
  renderOptions.chromeMode = 'chrome-for-testing';
  renderOptions.chromiumOptions = {gl: 'swangle', headless: true};
}

fs.mkdirSync(path.join(root, 'out'), {recursive: true});
const results = [];
for (const item of items) {
  const product = config.products.find((p) => p.id === item.id);
  const captions = JSON.parse(fs.readFileSync(path.join(root, 'public', item.captions), 'utf8'));
  const inputProps = {
    captions, voice: item.voice, voiceDuration: item.duration, product,
  };
  const targets = aspect === 'both' ? [
    {id: 'HedyVertical', tag: '9x16'}, {id: 'HedyHorizontal', tag: '16x9'},
  ] : aspect === 'vertical' ? [{id: 'HedyVertical', tag: '9x16'}]
    : [{id: 'HedyHorizontal', tag: '16x9'}];
  for (const t of targets) {
    const composition = await selectComposition({serveUrl, id: t.id, inputProps, ...renderOptions});
    const name = `${item.id}_${item.lang}_${t.tag}.mp4`;
    const outputLocation = path.join(root, 'out', name);
    console.log('RENDER_START', name, `${composition.width}x${composition.height}`, `${composition.durationInFrames}f`);
    await renderMedia({composition, serveUrl, outputLocation, inputProps, ...renderOptions});
    results.push({
      file: name, product: item.id, lang: item.lang, aspect: t.tag,
      url: item.url, domain: item.domain, hashtags: item.hashtags,
      mb: Number((fs.statSync(outputLocation).size / 1048576).toFixed(2)),
    });
    console.log('RENDER_OK', name, results.at(-1).mb + ' MB');
  }
  const copy = {
    product: item.id, lang: item.lang, url: item.url,
    title: `${product.brand} ${product.headline} — ${product.domain}`,
    description: `${item.script}\n\n${product.cta}\n${item.url}`,
    hashtags: item.hashtags,
    files: results.filter((r) => r.product === item.id && r.lang === item.lang).map((r) => r.file),
  };
  fs.writeFileSync(path.join(root, 'out', `${item.id}_${item.lang}_copy.json`),
    JSON.stringify(copy, null, 2), 'utf8');
}
fs.writeFileSync(path.join(root, 'out', 'render_manifest.json'), JSON.stringify(results, null, 2), 'utf8');
console.log('RENDER_BATCH_OK', results.length, 'videos');
