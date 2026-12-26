// The pinned browser driver, kept outside the repo, and a static server for one copy of docs/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { extname, join, normalize } from 'node:path';

export const PLAYWRIGHT = '1.66.1';
export const BROWSERS = ['chromium', 'webkit'];
const root = join(process.env.ZK_VERIFY_CACHE ?? join(homedir(), '.cache', 'zettelkasten-verify'), 'site');
const folder = join(root, 'node_modules', 'playwright-core');

export const installed = () => existsSync(join(folder, 'package.json'))
  && JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')).version === PLAYWRIGHT;
export const playwright = () => createRequire(join(root, 'x.js'))('playwright-core');
export const missingBrowsers = () => BROWSERS.filter(name => !existsSync(playwright()[name].executablePath()));

export function install() {
  if (!installed()) {
    mkdirSync(root, { recursive: true });
    writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, dependencies: { 'playwright-core': PLAYWRIGHT } }));
    execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--silent'], { cwd: root, stdio: 'inherit' });
  }
  const missing = missingBrowsers();
  // Without --no-shell, Playwright also downloads a second Chromium that this skill never starts.
  if (missing.length) execFileSync(process.execPath, [join(folder, 'cli.js'), 'install', '--no-shell', ...missing], { stdio: 'inherit' });
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
export const serve = docs => new Promise(resolve => {
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
    try {
      const body = readFileSync(join(docs, path === '/' ? 'index.html' : path));
      response.setHeader('content-type', TYPES[extname(path === '/' ? '.html' : path)] ?? TYPES['.html']);
      response.end(body);
    } catch { response.statusCode = 404; response.end(); }
  });
  server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() }));
});
