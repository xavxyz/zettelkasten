#!/usr/bin/env node
// Drives the notes site in a real browser. See SKILL.md, or run it without arguments.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { JOURNEYS, readPage } from './journeys.mjs';
import { findOverflow, findTexts, measure } from './look.mjs';
import { BROWSERS, PLAYWRIGHT, install, installed, missingBrowsers, playwright, serve } from './tools.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const SIZES = {
  desktop: { width: 1440, height: 900, scale: 2, phone: false },
  portrait: { width: 390, height: 844, scale: 3, phone: true },
  landscape: { width: 844, height: 390, scale: 3, phone: true },
};
// How the pairs of a journey are laid out on its sheets.
const SHEETS = {
  desktop: { perSheet: 3, columns: 1, stacked: false },
  portrait: { perSheet: 8, columns: 4, stacked: false },
  landscape: { perSheet: 6, columns: 3, stacked: true },
};
const CONTRAST = 4.5;   // WCAG 2 level AA for normal text
// Breaks already reported to Xavier: shown as KNOWN, they do not fail the run.
// `at` says on which run it shows, and `text` what it says: the same rule broken elsewhere is a new break.
const KNOWN = {
  'chosen-state': { name: 'issue #47', at: /-3$/, text: /^the open star is in "(scribouillis|au reposoir)" but looks like "notes acceptées"/ },
  'row-in-sight': { name: 'issue #50', at: /landscape-2$/, text: /./ },
};
const known = (label, rule, text) => KNOWN[rule]?.at.test(label) && KNOWN[rule].text.test(text) ? KNOWN[rule].name : null;

const { values: options, positionals: [command, ...folders] } = parseArgs({ allowPositionals: true, options: {
  journey: { type: 'string', default: '1,2,3' }, size: { type: 'string', default: Object.keys(SIZES).join() },
  browser: { type: 'string', default: BROWSERS.join() }, docs: { type: 'string', default: join(repo, 'docs') },
  real: { type: 'boolean', default: false },
  out: { type: 'string', default: join(process.env.XDG_STATE_HOME ?? join(homedir(), '.local', 'state'), 'zettelkasten-verify-site') },
} });
const pick = (name, known) => options[name].split(',').map(v => { if (!known.includes(v)) { console.error(`--${name} ${v}: use ${known.join(', ')}`); process.exit(2); } return v; });

/* one journey, at one size, in one browser, from an empty profile */
async function drive({ docs, out, name, size: sizeName, journey, real }) {
  const { scale, phone, ...size } = SIZES[sizeName], { title, start, run } = JOURNEYS[journey];
  const label = `${name}-${sizeName}-${journey}`, folder = join(out, label);
  mkdirSync(folder, { recursive: true });
  const server = await serve(docs), steps = [];
  let browser, bench;
  try {
    // launch() makes a profile of its own and removes it on close: nothing is kept from one run to the next.
    browser = await playwright()[name].launch(name === 'chromium' ? { channel: 'chromium' } : {});
    const context = await browser.newContext({ viewport: size, screen: size, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, locale: 'fr-FR' });
    const page = await context.newPage();
    // Captures are measured and laid out in Chromium: WebKit leaves empty places in a page that holds many of them.
    bench = await playwright().chromium.launch({ channel: 'chromium' });
    const lab = await bench.newPage();
    page.setDefaultTimeout(20000);
    let errors = [], listing = null;
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.url().includes('/git/trees/')) listing = r.json().catch(() => null); });

    // Settled: nothing on the page or in the sky has moved over three looks, with frames drawn between them:
    // on a busy machine, a slide that gets no frame looks still.
    const settle = async () => {
      let last = null, still = 0;
      for (let i = 0; i < 40; i++) {
        await page.waitForTimeout(150);
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
        const now = await page.evaluate(() => JSON.stringify([location.hash, document.querySelector('#panel').getBoundingClientRect(), document.querySelector('#registre').scrollTop, document.querySelector('#avis').textContent,
          window.__sky ? [...document.querySelectorAll('.row')].slice(0, 3).map(r => window.__sky.screen(r.dataset.note)) : null]));
        still = now === last ? still + 1 : 0;
        if (still === 2) return;
        last = now;
      }
      throw new Error('The page never settles.');
    };
    const shoot = async file => { const png = await page.screenshot({ path: join(folder, file) }); return png.toString('base64'); };
    const picture = async path => { await lab.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); await lab.screenshot({ path, fullPage: true }); };
    const press = target => phone ? target.tap() : target.click();
    const tools = {
      page, press, size,
      touch: (x, y) => phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y),
      type: async text => { const search = page.getByRole('searchbox'); await press(search); await page.keyboard.press('ControlOrMeta+a'); await (text ? page.keyboard.type(text, { delay: 20 }) : page.keyboard.press('Backspace')); },
      github: async () => (await listing).tree.filter(f => /^(notes-acceptees|au-reposoir|scribouillis)\/[^/]+\.md$/.test(f.path)).length,
    };
    const crops = [], pairs = [];
    const step = async ({ name: stepName, expect, target, act, holds }) => {
      const id = `${String(steps.length + 1).padStart(2, '0')}-${stepName}`, checks = {};
      const check = (rule, problem) => { (checks[rule] ??= []); if (problem) checks[rule].push(problem); };
      const record = { id, expect, checks }; steps.push(record);
      // Bring what will be pressed on screen first, so that the capture before shows it.
      if (target) { await target.scrollIntoViewIfNeeded(); await settle(); }
      const before = await shoot(`${id}-before.png`);
      let after = null;
      try {
        await act(); await settle();
        after = await shoot(`${id}-after.png`);
        tools.check = check;
        tools.profile = async (kind, stars) => {
          const { profiles } = await lab.evaluate(measure, { png: after, scale, texts: [], stars });
          stars.forEach((s, i) => { crops.push({ kind, state: s.state, png: after, x: s.x, y: s.y }); if (!profiles[i]) throw new Error(`no star is drawn where "${s.state}" should be`); });
          return Object.fromEntries(stars.map((s, i) => [s.state, profiles[i]]));
        };
        check('expected', await holds(await readPage(page)));
        const { contrasts } = await lab.evaluate(measure, { png: after, scale, texts: await page.evaluate(findTexts), stars: [] });
        record.texts = contrasts.length; record.lowest = Math.min(...contrasts.map(c => c.ratio));
        checks.contrast = contrasts.filter(c => c.ratio < CONTRAST).map(c => `"${c.text}" has a contrast of ${c.ratio}, under ${CONTRAST}`);
        checks.overflow = await page.evaluate(findOverflow);
      } catch (error) {
        check('expected', error.message.split('\n').slice(0, 3).join(' '));
        after ??= await shoot(`${id}-after.png`);
      }
      checks.console = errors; errors = [];
      pairs.push({ id, before, after });
      if (checks.expected.length) throw Object.assign(new Error('stop'), { reported: true });
    };
    tools.step = step;
    // The step reads check and profile when it runs, not when the journey starts.
    const live = { ...tools, check: (...a) => tools.check(...a), profile: (...a) => tools.profile(...a) };
    try {
      await page.goto(`${server.url}${journey === '1' || real ? '' : '?demo=40'}${start}`, { waitUntil: 'commit' });
      await page.waitForSelector('#avis', { state: 'attached' });
      await run(live);
    } catch (error) {
      if (!error.reported) steps.push({ id: 'stopped', expect: 'The journey runs to its end.', checks: { expected: [error.message.split('\n')[0]], console: errors } });
    }
    if (crops.length) {
      const cell = c => `<figure style="margin:0"><div style="width:180px;height:180px;overflow:hidden;position:relative"><img style="position:absolute;width:${size.width * 6}px;left:${90 - c.x * 6}px;top:${90 - c.y * 6}px" src="data:image/png;base64,${c.png}"></div><figcaption>${c.state}</figcaption></figure>`;
      const line = (kind, words) => `<h2>${words}</h2><div style="display:flex;gap:16px">${crops.filter(c => c.kind === kind).map(cell).join('')}</div>`;
      await lab.setViewportSize({ width: 640, height: 100 });
      await lab.setContent(`<!doctype html><body style="font:15px sans-serif;margin:16px;background:#fff">${line('legend', 'legend')}${line('rest', 'star at rest')}${line('chosen', 'star of the open note')}`);
      await picture(join(folder, 'states.png'));
    }
    // Every pair of the journey, at a size where the text can still be read.
    const { perSheet, columns, stacked } = SHEETS[sizeName];
    for (let i = 0; i * perSheet < pairs.length; i++) {
      const shot = png => `<img style="display:block;width:${size.width}px" src="data:image/png;base64,${png}">`;
      const pair = p => `<figure style="margin:0"><figcaption>${p.id}: before, after</figcaption><div style="display:flex;gap:8px;align-items:flex-start;flex-direction:${stacked ? 'column' : 'row'}">${shot(p.before)}${shot(p.after)}</div></figure>`;
      await lab.setViewportSize({ width: columns * ((stacked ? 1 : 2) * (size.width + 8) + 24), height: 100 });
      await lab.setContent(`<!doctype html><body style="margin:0;font:bold 20px sans-serif;background:#f3c9c9;display:grid;gap:12px 24px;grid-template-columns:repeat(${columns},max-content)">${pairs.slice(i * perSheet, (i + 1) * perSheet).map(pair).join('')}`);
      await picture(join(folder, `sheet-${i + 1}.png`));
    }
  } finally { await browser?.close(); await bench?.close(); server.close(); }
  return { label, title, folder, steps };
}

const slots = async (jobs, limit = 4) => {
  const results = [], queue = jobs.entries();
  await Promise.all(Array.from({ length: limit }, async () => { for (const [i, job] of queue) results[i] = await job(); }));
  return results;
};
const problems = run => run.steps.flatMap(s => Object.entries(s.checks).flatMap(([rule, found]) => found.map(text => ({ step: s.id, rule, text }))));

function report(out, runs, note) {
  const lines = [`# verify-site, ${new Date().toLocaleString('fr')}`, '', note, ''];
  for (const run of runs) {
    lines.push(`## ${run.label}: ${run.title}`, '');
    if (existsSync(join(run.folder, 'states.png'))) lines.push(`States enlarged 6 times: ![](${run.label}/states.png)`, '', 'Seen: TO WRITE', '');
    for (const s of run.steps) {
      lines.push(`### ${s.id}`, '', `Expected: ${s.expect}`, '');
      if (s.id !== 'stopped') lines.push(`![before](${run.label}/${s.id}-before.png) ![after](${run.label}/${s.id}-after.png)`, '');
      const found = Object.entries(s.checks).flatMap(([rule, all]) => all.map(t => { const name = known(run.label, rule, t); return `- ${name ? `KNOWN (${name})` : 'NON'} ${rule}: ${t}`; }));
      lines.push(...(found.length ? found : ['- ok: every measure holds']), `- console errors: ${s.checks.console?.length ?? 0}`);
      if (s.texts) lines.push(`- ${s.texts} texts measured, lowest contrast ${s.lowest}`);
      lines.push('', 'Seen: TO WRITE', '');
    }
  }
  writeFileSync(join(out, 'report.md'), lines.join('\n'));
}

// A run folder is named by its date and the process that writes it.
const RUN = /^\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-(\d+)$/;
const writing = name => { try { process.kill(+name.match(RUN)[1], 0); return true; } catch (error) { return error.code === 'EPERM'; } };
const remove = folder => rmSync(folder, { recursive: true, force: true });

function clean() {
  if (!folders.length) { console.error('clean <run folder> ...: the folder that the run printed'); process.exit(2); }
  for (const folder of folders.map(f => resolve(f))) {
    if (!RUN.test(basename(folder))) { console.error(`Not the folder of a run: ${folder}`); process.exit(2); }
    if (writing(basename(folder))) { console.error(`Still being written: ${folder}`); process.exit(2); }
    remove(folder);
    console.log(`Deleted ${folder}`);
  }
}

const newFolder = () => {
  const real = path => existsSync(path) ? realpathSync(path) : join(real(dirname(path)), relative(dirname(path), path));
  const wanted = real(resolve(options.out));
  if (!relative(realpathSync(repo), wanted).startsWith('..')) { console.error('The repo is public: keep the captures out of it.'); process.exit(2); }
  // For whoever forgot to clean: only the last finished run stays, to compare before and after a change.
  const finished = existsSync(wanted) ? readdirSync(wanted).filter(f => RUN.test(f) && !writing(f)).sort() : [];
  finished.slice(0, -1).forEach(f => remove(join(wanted, f)));
  const out = join(wanted, `${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}-${process.pid}`);
  mkdirSync(out, { recursive: true });
  return out;
};
const ready = () => { if (!installed() || missingBrowsers().length) { console.error('Run first: node .claude/skills/verify-site/site.mjs install'); process.exit(2); } };

async function doctor() {
  let bad = 0;
  const say = (ok, text) => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'NON'} ${text}`); };
  say(+process.versions.node.split('.')[0] >= 22, `node ${process.versions.node}`);
  say(installed(), `playwright-core ${PLAYWRIGHT}`);
  if (installed()) say(!missingBrowsers().length, `browsers: ${BROWSERS.join(', ')}${missingBrowsers().length ? `, missing ${missingBrowsers().join(', ')}` : ''}`);
  const server = await serve(resolve(options.docs));
  const page = await (await fetch(server.url)).text(); server.close();
  say(page.includes('id="registre"') && page.includes('id="panel"'), `site served from ${resolve(options.docs)}`);
  // This address does not count against the limit.
  const { rate } = await fetch('https://api.github.com/rate_limit').then(r => r.json()).catch(() => ({}));
  say(rate?.remaining >= 6, rate ? `GitHub lets this address read ${rate.remaining} more listings, until ${new Date(rate.reset * 1000).toLocaleTimeString('fr')} (journey 1 takes one per size and browser)` : 'GitHub does not answer');
  const cdn = await fetch(page.match(/src="(https:[^"]+)"/)?.[1]).then(r => r.ok).catch(() => false);
  say(cdn, 'the CDN of marked and pele answers');
  process.exitCode = bad ? 1 : 0;
}

async function run() {
  ready();
  const out = newFolder(), docs = resolve(options.docs), jobs = [];
  for (const name of pick('browser', BROWSERS)) for (const size of pick('size', Object.keys(SIZES))) for (const journey of pick('journey', Object.keys(JOURNEYS))) {
    jobs.push(() => drive({ docs, out, name, size, journey, real: options.real }));
  }
  const runs = await slots(jobs);
  let bad = 0;
  for (const r of runs) {
    const found = problems(r), fresh = found.filter(p => !known(r.label, p.rule, p.text));
    bad += fresh.length;
    console.log(`${fresh.length ? 'NON  ' : found.length ? 'KNOWN' : 'ok   '} ${r.label}: ${r.title}, ${r.steps.length} steps`);
    for (const p of found) console.log(`      ${known(r.label, p.rule, p.text) ? `KNOWN (${KNOWN[p.rule].name})` : 'NON'} ${p.step} ${p.rule}: ${p.text}`);
  }
  const commit = execFileSync('git', ['log', '-1', '--format=%h'], { cwd: repo, encoding: 'utf8' }).trim();
  const dirty = execFileSync('git', ['status', '--porcelain', '--', 'docs'], { cwd: repo, encoding: 'utf8' }).trim();
  report(out, runs, `Sheets: \`<journey>/sheet-N.png\`. Site: \`${docs}\`, repo at ${commit}${dirty ? ', docs/ has changes that are not committed' : ''}. Playwright ${PLAYWRIGHT}.`);
  // The real notes may be too few to show a known break.
  if (!options.real) for (const [rule, { name, at }] of Object.entries(KNOWN)) {
    const checked = runs.filter(r => at.test(r.label) && r.steps.some(s => s.checks[rule]));
    if (checked.length && !checked.some(r => problems(r).some(p => p.rule === rule))) console.log(`${rule} (${name}) no longer shows: tell Xavier, and take it out of KNOWN in site.mjs.`);
  }
  console.log(`\nMeasures are half of the proof. Look at every sheet-N.png and states.png, open NN-name-before.png and NN-name-after.png for a detail, then replace each "Seen: TO WRITE" in\n${join(out, 'report.md')}\n\nOnce you have reported, delete this evidence:\nnode .claude/skills/verify-site/site.mjs clean ${out}`);
  process.exitCode = bad ? 1 : 0;
}

/* breaks a throwaway copy of docs/, one defect at a time, and checks that the run says so */
const DEFECTS = [
  { name: 'panel wider than the phone', rule: 'overflow', size: 'portrait', journey: '2', edit: ['style.css', '#panel { top: auto; left: 0;', '#panel { top: auto; left: 0; right: auto; width: 460px;'] },
  { name: 'text too pale for its ground', rule: 'contrast', size: 'portrait', journey: '2', edit: ['style.css', '#texte { font-size: 19px;', '#texte { color: #c9c6be; font-size: 19px;'] },
  { name: 'two states drawn alike', rule: 'states-differ', size: 'desktop', journey: '3', edit: ['box.js', "label: 'scribouillis', ring: true, core: 0 ", "label: 'scribouillis', ring: true, core: 0.42 "] },
];
async function prove() {
  ready();
  const out = newFolder(), scratch = mkdtempSync(join(tmpdir(), 'zk-site-')), docs = resolve(options.docs);
  let bad = 0;
  try {
    const jobs = DEFECTS.map((defect, i) => async () => {
      const copy = join(scratch, String(i)), [file, from, to] = defect.edit;
      cpSync(docs, copy, { recursive: true });
      const text = readFileSync(join(copy, file), 'utf8');
      if (!text.includes(from)) return { defect, missing: true };
      writeFileSync(join(copy, file), text.replace(from, () => to));
      const go = (from, where) => drive({ docs: from, out: join(out, where), name: 'chromium', size: defect.size, journey: defect.journey });
      return { defect, sound: await go(docs, `${i + 1}-sound`), broken: await go(copy, `${i + 1}-broken`) };
    });
    for (const { defect, missing, sound, broken } of await slots(jobs, 3)) {
      if (missing) { bad++; console.log(`NON ${defect.name}: the text to break is no longer in ${defect.edit[0]}`); continue; }
      const [quiet, loud] = [sound, broken].map(r => problems(r).filter(p => p.rule === defect.rule));
      const ok = !quiet.length && loud.length > 0;
      if (!ok) bad++;
      console.log(`${ok ? 'ok ' : 'NON'} ${defect.name}: ${defect.rule} finds ${quiet.length} on docs/, ${loud.length} on the broken copy${loud[0] ? `, such as ${loud[0].step} ${loud[0].text}` : ''}`);
    }
  } finally { rmSync(scratch, { recursive: true, force: true }); }
  if (bad) console.log(`\nLook at the captures, sound against broken: ${out}\nThen: node .claude/skills/verify-site/site.mjs clean ${out}`);
  else remove(out);
  process.exitCode = bad ? 1 : 0;
}

const commands = { install, doctor, run, prove, clean };
if (!commands[command]) { console.error('site.mjs install | doctor | run | prove | clean <run folder>  [--journey 1,2,3] [--size desktop,portrait,landscape] [--browser chromium,webkit] [--real] [--docs <folder>] [--out <folder>]'); process.exit(2); }
await commands[command]();
