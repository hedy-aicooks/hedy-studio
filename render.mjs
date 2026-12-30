import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const captions = JSON.parse(fs.readFileSync(path.join(root, 'public', 'captions.json'), 'utf8'));
const inputProps = {captions, voice: 'voice.mp3'};
const browserExecutable = process.env.REMOTION_BROWSER ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const chromeMode = 'chrome-for-testing';
const chromiumOptions = {gl: 'swangle', headless: true};

const serveUrl = await bundle({
  entryPoint: path.join(root, 'src', 'index.ts'),
  onProgress: (p) => { if (p % 25 === 0) console.log('BUNDLE', p + '%'); },
});

const targets = process.argv.slice(2).length ? process.argv.slice(2) : ['HedyVertical', 'HedyHorizontal'];
for (const id of targets) {
  const composition = await selectComposition({serveUrl, id, inputProps,
    browserExecutable, chromeMode, chromiumOptions, timeoutInMilliseconds: 120000});
  const outputLocation = path.join(root, 'out', `${id}.mp4`);
  console.log('RENDER_START', id, composition.width + 'x' + composition.height);
  await renderMedia({
    composition, serveUrl, codec: 'h264', crf: 20,
    pixelFormat: 'yuv420p', concurrency: 1,
    browserExecutable, chromeMode, chromiumOptions,
    timeoutInMilliseconds: 120000,
    outputLocation, inputProps,
    onProgress: ({progress}) => {
      const p = Math.round(progress * 100);
      if (p % 20 === 0) console.log('RENDER', id, p + '%');
    },
  });
  console.log('RENDER_OK', outputLocation, (fs.statSync(outputLocation).size / 1048576).toFixed(2) + ' MB');
}
