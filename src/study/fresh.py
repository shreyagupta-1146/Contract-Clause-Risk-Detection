"""The Indian test set: a small, held-out sample of Indian documents - consumer Terms of Service of
platforms operating in India and (optionally) government model contracts - annotated by you with the 8
Unfair-ToS categories (Lippi et al. guidelines); a second annotator labels a few of them for an agreement
figure.

It answers two questions the public benchmarks cannot: (1) how much does a detector trained on US/EU text
lose on Indian text? (2) for LLMs, how much of the public-split score is memorisation (both public
datasets are almost certainly in pre-training data)? The documents are never used for tuning.

Storage is plain JSON/JSONL under data/annotations/fresh/ (directory name kept so existing data still
loads). Segmentation is the same cascade as everywhere else and is deterministic, so unit indices are stable.
"""
from __future__ import annotations

import hashlib
import json
import threading
import time
from pathlib import Path

import numpy as np

from src.data.labels import UTOS_LABELS
from src.data.segment import segment
from src.study import iaa
from src.utils.paths import ANNOTATIONS

FRESH = ANNOTATIONS / "fresh"
ANNOTATORS = ("annotator1", "annotator2")
_LOCK = threading.RLock()


def _docs_path() -> Path:
    return FRESH / "docs.json"


def docs() -> list[dict]:
    return json.loads(_docs_path().read_text(encoding="utf-8")) if _docs_path().exists() else []


KINDS = ("consumer-tos", "government-contract", "other-contract")
REGIONS = ("india", "other")


def add_doc(name: str, text: str, source_url: str = "", published: str = "", kind: str = "consumer-tos", region: str = "india") -> dict:
    from src.serve.ingest import normalise

    if kind not in KINDS or region not in REGIONS:
        raise ValueError(f"kind must be one of {KINDS} and region one of {REGIONS}")
    text = normalise(text)
    if len(text) < 500:
        raise ValueError("document too short to be a Terms of Service or contract")
    did = hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]
    with _LOCK:
        cur = docs()
        if any(d["id"] == did for d in cur):
            raise ValueError("this document has already been added")
        rec = {"id": did, "name": name.strip() or did, "source_url": source_url, "published": published, "kind": kind, "region": region,
               "text": text, "added": time.strftime("%Y-%m-%dT%H:%M:%S")}
        FRESH.mkdir(parents=True, exist_ok=True)
        _docs_path().write_text(json.dumps(cur + [rec], ensure_ascii=False, indent=1), encoding="utf-8")
    return {k: v for k, v in rec.items() if k != "text"} | {"n_units": len(units(did))}


def get(did: str) -> dict:
    for d in docs():
        if d["id"] == did:
            return d
    raise KeyError(did)


def remove_doc(did: str) -> dict:
    """Remove one document and every annotator's marks on it. The sample is built by hand, so a wrong document
    (a template that is not Indian, a duplicate) must be removable. Other documents and their marks are not touched.
    The marks go first: if this stops half way, the document is still listed (just without marks), never the other way round."""
    with _LOCK:
        cur = docs()
        if not any(d["id"] == did for d in cur):
            raise KeyError(did)
        dropped = 0
        for a in ANNOTATORS:
            p = _lp(a)
            if not p.exists():
                continue
            keep = []
            for line in p.read_text(encoding="utf-8").splitlines():
                if not line.strip():
                    continue
                if json.loads(line)["doc_id"] == did:
                    dropped += 1
                else:
                    keep.append(line)
            p.write_text("".join(line + "\n" for line in keep), encoding="utf-8")
        _docs_path().write_text(json.dumps([d for d in cur if d["id"] != did], ensure_ascii=False, indent=1), encoding="utf-8")
    return {"removed": did, "marks_removed": dropped}


def units(did: str) -> list[dict]:
    d = get(did)
    return [{"i": u.idx, "start": u.start, "end": u.end, "kind": u.kind} for u in segment(did, d["text"]) if u.kind != "heading" and len(u.text.split()) >= 3]


def _lp(annotator: str) -> Path:
    assert annotator in ANNOTATORS
    return FRESH / "labels" / f"{annotator}.jsonl"


def labels_for(annotator: str) -> dict[tuple[str, int], dict]:
    out = {}
    p = _lp(annotator)
    if p.exists():
        for line in p.read_text(encoding="utf-8").splitlines():
            if line.strip():
                r = json.loads(line)
                out[(r["doc_id"], r["unit"])] = r
    return out


def save_label(annotator: str, doc_id: str, unit: int, labels: list[int]) -> dict:
    if any(l < 0 or l >= len(UTOS_LABELS) for l in labels):
        raise ValueError("bad label index")
    us = {u["i"]: u for u in units(doc_id)}
    if unit not in us:
        raise ValueError("unknown unit")
    rec = {"doc_id": doc_id, "unit": unit, "start": us[unit]["start"], "end": us[unit]["end"], "labels": sorted(set(labels)), "annotator": annotator, "t": time.strftime("%Y-%m-%dT%H:%M:%S")}
    with _LOCK:
        _lp(annotator).parent.mkdir(parents=True, exist_ok=True)
        with open(_lp(annotator), "a", encoding="utf-8") as f:
            f.write(json.dumps(rec) + "\n")
    return rec


def doc_labels(did: str, annotator: str) -> dict[int, list[int]]:
    return {u: r["labels"] for (d, u), r in labels_for(annotator).items() if d == did}


def _support(marks: dict) -> dict[str, int]:
    """How many sentences one person marked with each category."""
    support = np.zeros(len(UTOS_LABELS), int)
    for r in marks.values():
        for l in r["labels"]:
            support[l] += 1
    return dict(zip(UTOS_LABELS, support.tolist()))


def progress() -> dict:
    out = []
    for d in docs():
        n = len(units(d["id"]))
        row = {"id": d["id"], "name": d["name"], "published": d["published"], "n_units": n, "kind": d.get("kind", "consumer-tos"), "region": d.get("region", "india")}
        for a in ANNOTATORS:
            row[a] = len(doc_labels(d["id"], a))
        out.append(row)
    marks = {a: labels_for(a) for a in ANNOTATORS}
    by_kind: dict[str, int] = {}
    for d in out:
        by_kind[d["kind"]] = by_kind.get(d["kind"], 0) + 1
    return {"docs": out, "n_docs": len(out), "n_units_labelled": {a: len(m) for a, m in marks.items()},
            "positives_by_label": {a: _support(m) for a, m in marks.items()},
            "docs_by_kind": by_kind, "kinds": list(KINDS), "regions": list(REGIONS),
            "targets": {"docs": 12, "second_annotator_docs": 4}}


_DIFF_CAP = 12  # sentences shown in the "where the two people differ" list


def agreement() -> dict:
    """How far the two people agree, on the sentences both of them marked.

    Cohen's kappa alone is hard to read on a small sample: when one person calls every shared sentence unfair, chance
    already explains every match and kappa is 0, however often the other person agrees. So the plain counts behind it
    come too (same answer on unfair-or-fair, same categories exactly), per document, and the sentences marked differently.
    """
    a, b = labels_for("annotator1"), labels_for("annotator2")
    meta = {d["id"]: d for d in docs()}
    order = {did: i for i, did in enumerate(meta)}
    common = sorted(set(a) & set(b), key=lambda k: (order.get(k[0], len(order)), k[1]))  # documents in the order they were added
    out = {"n_units_both": len(common), "n_docs_both": len({d for d, _ in common})}
    if len(common) < 5:
        return out
    per = {}
    for j, name in enumerate(UTOS_LABELS):
        x = [int(j in a[k]["labels"]) for k in common]
        y = [int(j in b[k]["labels"]) for k in common]
        per[name] = {
            # nobody used this category on these sentences: there is nothing to agree on, so no score (not kappa's 1.0)
            "kappa": iaa.cohen_kappa(x, y) if sum(x) or sum(y) else None,
            "positives_a1": int(sum(x)), "positives_a2": int(sum(y)), "both": int(sum(p & q for p, q in zip(x, y)))}
    anyx = [bool(a[k]["labels"]) for k in common]
    anyy = [bool(b[k]["labels"]) for k in common]
    # a person who gave every shared sentence the same answer (all unfair, or all fair)
    one_answer = {who: ("unfair" if v[0] else "fair") for who, v in (("annotator1", anyx), ("annotator2", anyy)) if len(set(v)) == 1}
    same_kinds = [set(a[k]["labels"]) == set(b[k]["labels"]) for k in common]
    out["per_label"] = per
    # both people gave one and the same answer everywhere: kappa is undefined (0/0), so it is left out rather than shown as 1.0
    undefined = len(one_answer) == 2 and len(set(one_answer.values())) == 1
    out["any_unfair_kappa"] = None if undefined else iaa.cohen_kappa(anyx, anyy)
    out["same_any"] = int(sum(p == q for p, q in zip(anyx, anyy)))
    out["same_exact"] = int(sum(same_kinds))
    out["one_answer"] = one_answer

    by_doc: dict[str, dict] = {}
    diffs = []
    for k, p, q, same in zip(common, anyx, anyy, same_kinds):
        did = k[0]
        d = meta.get(did, {"name": did, "text": ""})
        row = by_doc.setdefault(did, {"id": did, "name": d["name"], "n_units": 0, "same_any": 0, "same_exact": 0})
        row["n_units"] += 1
        row["same_any"] += int(p == q)
        row["same_exact"] += int(same)
        if not same:
            r1, r2 = a[k], b[k]
            diffs.append({"doc": d["name"], "text": d["text"][r1["start"] : r1["end"]][:260],
                          "a1": [UTOS_LABELS[l] for l in r1["labels"]], "a2": [UTOS_LABELS[l] for l in r2["labels"]]})
    out["by_doc"] = list(by_doc.values())
    out["differences"] = diffs[:_DIFF_CAP]
    out["n_differences"] = len(diffs)
    out["note"] = "Cohen's kappa on units both annotators labelled; per-label kappa is unstable when positives < ~10."
    return out


def export_units(annotator: str = "annotator1") -> list[dict]:
    """One person's marks as LexGLUE-style records (text, labels) for the contamination evaluation and the live comparison."""
    out = []
    for d in docs():
        text = d["text"]
        L = doc_labels(d["id"], annotator)
        for u in units(d["id"]):
            if u["i"] in L:
                out.append({"doc_id": d["id"], "doc": d["name"], "kind": d.get("kind", "consumer-tos"), "region": d.get("region", "india"),
                            "start": u["start"], "end": u["end"], "text": text[u["start"] : u["end"]], "labels": L[u["i"]]})
    return out
