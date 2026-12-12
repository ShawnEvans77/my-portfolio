"""Builds src/courseGraph.json for the hero from Future-Study's scraped CSVs.

Usage: python scripts/build_course_graph.py <path to Future-Study>
"""
import csv, json, re, sys
from collections import Counter
from pathlib import Path

data = Path(sys.argv[1]) / "data" / "csv"
read = lambda name: list(csv.DictReader(open(data / name, encoding="utf-8-sig")))

courses = {c["course_code"]: c for c in read("courses.csv") if c["division"] == "Undergraduate"}
extra = {c["course_code"]: c for c in read("prereq_courses.csv")}
edges = sorted({
    (r["requires_code"], r["course_code"])
    for r in read("course_requisites.csv")
    if r["course_code"] in courses and r["requires_code"] in {**courses, **extra}
    and r["relationship"] in ("prerequisite", "pre_or_corequisite")
    and r["requires_code"] != r["course_code"]
})
# Only courses that take part in the prerequisite chain are drawn.
codes = sorted({c for e in edges for c in e})
needs = {c: [a for a, b in edges if b == c] for c in codes}

level = {}
def depth(c, seen=()):
    if c in seen:
        raise SystemExit(f"cycle: {' > '.join((*seen, c))}")
    if c not in level:
        level[c] = max((depth(p, (*seen, c)) + 1 for p in needs[c]), default=0)
    return level[c]
for c in codes:
    depth(c)

def short(text, limit=190):
    """Whole sentences from the catalog description, without the enrollment notes in brackets."""
    text = re.sub(r"\s*\([^()]*\)", "", text).strip()
    kept = ""
    for sentence in re.split(r"(?<=\.)\s+", text):
        if len(kept) + len(sentence) >= limit:
            break
        kept = f"{kept} {sentence}".strip()
    return kept or (re.sub(r"[,;]?( (and|for|of|or|the))*$", "", text[:limit].rsplit(" ", 1)[0]) + "…" if text else "")

nodes = [{
    "code": c,
    "title": (courses.get(c) or extra[c])["title"],
    "about": short((courses.get(c) or extra[c])["description"]),
    "level": level[c],
    "needs": [codes.index(p) for p in needs[c]],
} for c in codes]
out = Path(__file__).parent.parent / "src" / "courseGraph.json"
out.write_text(json.dumps(nodes, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(nodes), "courses", len(edges), "edges", sorted(Counter(level.values()).items()), out.stat().st_size)
print([n["code"] for n in nodes if not n["title"]], [n["code"] for n in nodes if n["level"] >= 4])
