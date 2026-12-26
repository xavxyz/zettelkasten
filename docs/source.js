// Notes read from GitHub at each opening. Texts are kept in the browser under their blob sha.
import { isNote } from './box.js';

export const REPO = 'xavxyz/zettelkasten';
const TEXT = 'zk:texte:', LISTING = 'zk:liste';

// localStorage can throw (private mode, quota): reading goes on without it.
const attempt = action => { try { return action(); } catch { return null; } };
const kept = key => attempt(() => localStorage.getItem(key));
const keep = (key, value) => attempt(() => localStorage.setItem(key, value));

// `reason` is the part of an error that the reader is told.
const failure = (reason, url, cause) => Object.assign(new Error(`${reason} ${url}`, { cause }), { reason });

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
    .catch(cause => { throw failure('GitHub ne répond pas', url, cause); });
  if (!response.ok) throw failure(`GitHub répond par une erreur (${response.status})`, url);
  return response;
}

async function readListing() {
  const tree = await (await get(`https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`)).json();
  return {
    commit: tree.sha,
    date: Date.now(),
    files: tree.tree.filter(f => isNote(f.path)).map(f => ({ path: f.path, sha: f.sha })),
  };
}

async function readTexts({ commit, files }) {
  const texts = [];
  const queue = files.entries();
  const worker = async () => {
    for (const [i, { path, sha }] of queue) {
      let md = kept(TEXT + sha);
      if (md === null) {
        const url = `https://raw.githubusercontent.com/${REPO}/${commit}/${path.split('/').map(encodeURIComponent).join('/')}`;
        md = await (await get(url)).text();
        keep(TEXT + sha, md);
      }
      texts[i] = { path, md };
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  return texts;
}

function remember(listing) {
  const current = new Set(listing.files.map(f => TEXT + f.sha));
  attempt(() => Object.keys(localStorage)
    .filter(key => key.startsWith(TEXT) && !current.has(key))
    .forEach(key => localStorage.removeItem(key)));
  keep(LISTING, JSON.stringify(listing));
}

// `since` is the date of the kept copy when GitHub could not be read and `reason` says why, null when the notes are fresh.
export async function readNotes() {
  try {
    const listing = await readListing();
    const files = await readTexts(listing);
    remember(listing);
    return { files, since: null, reason: null };
  } catch (error) {
    const listing = JSON.parse(kept(LISTING));
    if (!listing) throw error;
    return { files: await readTexts(listing), since: listing.date, reason: error.reason };
  }
}
