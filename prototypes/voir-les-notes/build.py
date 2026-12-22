# PROTOTYPE, à jeter : ticket #12 « Voir les notes et leurs liens ».
# Quatre formes de la même vue, sur les vraies notes, basculées par ?variant=.
# Lancer : python3 prototypes/voir-les-notes/build.py  (ouvre la page)
import json, re, subprocess, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
STATES = [("notes", "finie"), ("en-repos", "en repos"), ("brouillons", "brouillon")]


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


notes = []
for folder, state in STATES:
    for f in sorted((ROOT / folder).glob("*.md")):
        text = f.read_text()
        m = re.search(r"^# (.+)$", text, re.M)
        title = m.group(1).strip() if m else f.stem
        links = re.findall(r"\*\*Lien\*\* : \*(.+?)\*,? ?(.*)", text)
        research = sorted(set(re.findall(r"/research/([^/]+)/", text)))
        notes.append({
            "id": f.stem, "title": title, "state": state, "md": text,
            "rawLinks": [{"title": t, "why": w.strip()} for t, w in links],
            "research": research,
        })

by_norm = {norm(n["title"]): n["id"] for n in notes}
edges, missing = [], []
for n in notes:
    for l in n["rawLinks"]:
        k = norm(l["title"])
        target = by_norm.get(k) or next(
            (v for t, v in by_norm.items() if t.startswith(k) or k.startswith(t)), None)
        if target:
            edges.append({"source": n["id"], "target": target, "why": l["why"], "kind": "lien"})
        else:
            missing.append(f'{n["id"]} -> {l["title"]}')
for n in notes:
    for r in n["research"]:
        edges.append({"source": n["id"], "target": "r:" + r, "why": "", "kind": "recherche"})

research = sorted({r for n in notes for r in n["research"]})
data = {"notes": notes, "research": research, "edges": edges}
if missing:
    print("Liens non résolus :", *missing, sep="\n  ", file=sys.stderr)

html = (HERE / "template.html").read_text().replace("/*DATA*/null", json.dumps(data, ensure_ascii=False))
out = HERE / "index.html"
out.write_text(html)
print(f"{len(notes)} notes, {sum(e['kind']=='lien' for e in edges)} liens, {len(research)} recherches -> {out}")
if "--no-open" not in sys.argv:
    subprocess.run(["open", str(out)])
