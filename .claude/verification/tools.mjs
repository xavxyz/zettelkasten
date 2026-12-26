// Pinned tools, kept outside the repo. Nothing here is installed globally.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const CACHE = process.env.ZK_VERIFY_CACHE ?? join(homedir(), '.cache', 'zettelkasten-verify');
const TLC = {
  url: 'https://github.com/tlaplus/tlaplus/releases/download/v1.7.4/tla2tools.jar',
  sha256: '936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88',
};
// Only this platform is pinned. Elsewhere, set JAVA to a Java 11+ binary.
const JRE = {
  platform: 'darwin-arm64',
  url: 'https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/OpenJDK21U-jre_aarch64_mac_hotspot_21.0.13.1_2.tar.gz',
  sha256: '848feb1906c7de79de4f8391636042193fbd46eff86e26299506c4656f62c260',
  java: 'jdk-21.0.13.1+2-jre/Contents/Home/bin/java',
};
// marked and pele: the versions that docs/index.html loads.
export const PACKAGES = { jsdom: '31.3.0', marked: '18.4.4', pele: '1.13.0' };

async function download({ url, sha256 }, to) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const found = createHash('sha256').update(bytes).digest('hex');
  if (found !== sha256) throw new Error(`Wrong checksum for ${url}: ${found}`);
  writeFileSync(`${to}.part`, bytes);
  renameSync(`${to}.part`, to);
}

export async function tlcTools() {
  mkdirSync(CACHE, { recursive: true });
  const jar = process.env.TLA2TOOLS ?? join(CACHE, 'tla2tools.jar');
  if (!existsSync(jar)) await download(TLC, jar);
  let java = process.env.JAVA ?? join(CACHE, JRE.java);
  if (!existsSync(java)) {
    if (`${process.platform}-${process.arch}` !== JRE.platform) throw new Error('Set JAVA to a Java 11+ binary: no JRE is pinned for this platform.');
    const archive = join(CACHE, 'jre.tar.gz');
    await download(JRE, archive);
    execFileSync('tar', ['-xzf', archive, '-C', CACHE]);
    if (!existsSync(java)) throw new Error(`The JRE archive does not hold ${java}`);
  }
  return { jar, java };
}

export function npmModules() {
  const root = join(CACHE, 'npm');
  const wanted = JSON.stringify({ private: true, dependencies: PACKAGES }, null, 2);
  const manifest = join(root, 'package.json');
  if (!existsSync(join(root, 'node_modules', 'jsdom')) || readFileSync(manifest, 'utf8') !== wanted) {
    mkdirSync(root, { recursive: true });
    writeFileSync(manifest, wanted);
    execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--silent'], { cwd: root, stdio: 'inherit' });
    writeFileSync(manifest, wanted);
  }
  return join(root, 'node_modules');
}
