import fs from 'fs';
import path from 'path';

const distIndexPath = path.resolve(process.cwd(), 'dist', 'index.html');
const fallbackUrl =
  'https://ais-pre-e4yf7xfrg4eg2hxw6m5s65-701252120757.asia-southeast1.run.app';
const renderUrl = (process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');

if (renderUrl && fs.existsSync(distIndexPath)) {
  const html = fs.readFileSync(distIndexPath, 'utf8');
  const updated = html.split(fallbackUrl).join(renderUrl);
  fs.writeFileSync(distIndexPath, updated, 'utf8');
  console.log(`Updated OpenGraph URLs in dist/index.html to ${renderUrl}`);
} else {
  console.log('RENDER_EXTERNAL_URL not set; keeping default OpenGraph URLs.');
}
