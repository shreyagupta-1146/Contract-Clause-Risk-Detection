import { useEffect, useState } from "react";

import { Banner, Panel, Segmented, Spinner } from "@/components/annotate/ui";
import { Button } from "@/components/ui/button";
import { useLabelDefs } from "@/hooks/use-annotate";
import { api } from "@/lib/api";
import {
  ANNOTATORS,
  labelText,
  num,
  pct,
  type Annotator,
  type CompareEntry,
  type CompareResult,
  type CompareRow,
} from "@/lib/annotate";
import { t } from "@/lib/i18n";
import { useLang } from "@/lib/language-context";

type System = "tfidf" | "legalbert";
type Preset = "thorough" | "balanced";

/** A score worked out from fewer sentences than this is shown in grey: one sentence right already gives 1.00. */
const FEW = 3;

/**
 * The checker's flags against what one person marked, worked out when you look (GET /api/fresh/compare). Nothing is
 * saved, so the numbers follow the marks: mark more sentences, come back, and they have moved. Whose marks and which
 * document are chosen here; the list of documents comes from the marks themselves.
 */
export function CompareMarks({
  annotator,
  refreshKey = 0,
  onOpenIndian,
}: {
  /** whose marks to start with (the Indian documents page passes its "You are" choice) */
  annotator: Annotator;
  /** change this to ask again (the Indian documents page passes the number of marks) */
  refreshKey?: number;
  /** a way to the page where the marking is done (offered when nothing is marked yet) */
  onOpenIndian?: () => void;
}) {
  const language = useLang();
  const labels = useLabelDefs();
  const [who, setWho] = useState<Annotator>(annotator);
  const [doc, setDoc] = useState(""); // "" = every document this person marked
  const [system, setSystem] = useState<System>("tfidf");
  const [preset, setPreset] = useState<Preset>("thorough");
  const [data, setData] = useState<CompareResult | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    // follow the person chosen elsewhere on the page; a document they have not marked would show nothing, so start from all
    setWho(annotator);
    setDoc("");
  }, [annotator]);

  useEffect(() => {
    let live = true;
    setBusy(true);
    const one = doc ? `&doc=${encodeURIComponent(doc)}` : "";
    api
      .get<CompareResult>(`/fresh/compare?system=${system}&annotator=${who}&preset=${preset}${one}`)
      .then((d) => {
        if (!live) return;
        setData(d);
        setErr("");
      })
      .catch((e: Error) => {
        if (!live) return;
        setErr(e.message);
        if (doc) setDoc(""); // the document was removed meanwhile: go back to all of them
      })
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, [system, preset, who, doc, refreshKey]);

  const whoName = t(language, ANNOTATORS.find((a) => a.value === who)?.label ?? who);
  const nameOf = (k: string) => {
    const l = labels.find((x) => x.name === k);
    return l ? labelText(language, l).name : k;
  };
  const names = (ks: string[]) => (ks.length ? ks.map(nameOf).join(", ") : t(language, "none"));
  const of = (a: number, b: number) => t(language, "{a} of {b}", { a, b });
  /** how many different sentences a row is built on: marked, flagged, or both */
  const support = (v: CompareRow) => v.marked + v.flagged - v.both;

  const list = (title: string, rows: CompareEntry[], total: number, kind: "missed" | "extra") =>
    rows.length > 0 && (
      <div>
        <h4 className="ann-h4">{title}</h4>
        <ul className="cmp-list">
          {rows.map((e, i) => (
            <li key={`${e.doc}-${i}`}>
              <span>“{e.text}”</span>
              <span className="cmp-diff">
                {kind === "missed"
                  ? `${t(language, "Not flagged:")} ${names(e.only_marked)}`
                  : `${t(language, "Not marked:")} ${names(e.only_flagged)}`}
              </span>
              <small className="ann-muted">
                {e.doc} · {t(language, "Marked:")} {names(e.marked)} · {t(language, "Checker:")}{" "}
                {names(e.flagged)}
              </small>
            </li>
          ))}
        </ul>
        {total > rows.length && (
          <p className="ann-small ann-muted">
            {t(language, "Showing {shown} of {total}.", { shown: rows.length, total })}
          </p>
        )}
      </div>
    );

  const body = () => {
    if (!data) return null;
    if (!data.available)
      return (
        <Banner tone="warn">
          {t(language, "This checker is not available on this computer:")}{" "}
          {data.reason ? t(language, data.reason) : ""}
        </Banner>
      );
    const n = data.n_units ?? 0;
    const a = data.any;
    if (!n || !a)
      return (
        <div className="ann-empty">
          <strong>{t(language, "Nothing to compare yet")}</strong>
          {t(
            language,
            "Mark some sentences on the Indian documents page first: press 1 to 8 for a kind of unfair term, or 0 for fair. Then come back here.",
          )}
          {onOpenIndian && (
            <div>
              <Button size="sm" variant="outline" onClick={onOpenIndian}>
                {t(language, "Open Indian documents")}
              </Button>
            </div>
          )}
        </div>
      );
    const byDoc = !doc && (data.by_doc?.length ?? 0) > 1 ? (data.by_doc ?? []) : [];
    return (
      <>
        <p className="ann-small">
          {t(
            language,
            "Based on {sentences} sentences marked by {who}, in {n} document|Based on {sentences} sentences marked by {who}, in {n} documents",
            { sentences: n, who: whoName, n: data.n_docs ?? 0 },
          )}
        </p>
        {n < 50 && (
          <p className="ann-small ann-muted">
            {t(language, "Only {n} sentences so far, so read these numbers as a rough guide.", {
              n,
            })}
          </p>
        )}
        {byDoc.length > 0 && (
          <div className="cmp-scroll">
            <h4 className="ann-h4">{t(language, "By document")}</h4>
            <table className="ann-table">
              <thead>
                <tr>
                  <th>{t(language, "Document")}</th>
                  <th className="ann-n">{t(language, "Sentences")}</th>
                  <th className="ann-n">{t(language, "Agreement on unfair or fair")}</th>
                  <th className="ann-n">{t(language, "Marked unfair")}</th>
                  <th className="ann-n">{t(language, "Checker flagged")}</th>
                  <th className="ann-n">{t(language, "Marked and flagged")}</th>
                </tr>
              </thead>
              <tbody>
                {byDoc.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <button type="button" className="cmp-doc-link" onClick={() => setDoc(d.id)}>
                        {d.name}
                      </button>
                    </td>
                    <td className="ann-n">{d.n_units}</td>
                    <td className="ann-n">{of(d.same, d.n_units)}</td>
                    <td className="ann-n">{d.marked}</td>
                    <td className="ann-n">{d.flagged}</td>
                    <td className="ann-n">{d.both}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="ann-small ann-muted">
              {t(language, "Press a document’s name to see only its sentences.")}
            </p>
          </div>
        )}
        <div className="cmp-stats">
          <div className="cmp-stat">
            <strong>{pct(a.agree)}</strong>
            <b className="cmp-count">{of(a.same, n)}</b>
            <span>{t(language, "Agreement on unfair or fair")}</span>
          </div>
          <div className="cmp-stat">
            <strong>{pct(a.recall)}</strong>
            <b className="cmp-count">{of(a.both, a.marked)}</b>
            <span>{t(language, "Recall: the unfair marks it found")}</span>
          </div>
          <div className="cmp-stat">
            <strong>{pct(a.precision)}</strong>
            <b className="cmp-count">{of(a.both, a.flagged)}</b>
            <span>{t(language, "Precision: its flags that match the marks")}</span>
          </div>
        </div>
        <p className="ann-small ann-muted">
          {t(
            language,
            "Marked: sentences {who} marked with that kind. Checker flagged: sentences the checker flagged with it. A score built on fewer than three sentences is grey: one sentence right already gives 1.00, so it says little.",
            { who: whoName },
          )}
        </p>
        <div className="cmp-scroll">
          <table className="ann-table">
            <thead>
              <tr>
                <th>{t(language, "Category")}</th>
                <th className="ann-n">{t(language, "Marked")}</th>
                <th className="ann-n">{t(language, "Checker flagged")}</th>
                <th className="ann-n">{t(language, "Marked and flagged")}</th>
                <th className="ann-n">{t(language, "Marked, not flagged")}</th>
                <th className="ann-n">{t(language, "Flagged, not marked")}</th>
                <th className="ann-n">{t(language, "F1")}</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.per_label ?? {}).map(([k, v]) => (
                <tr key={k}>
                  <td>{nameOf(k)}</td>
                  <td className="ann-n">{v.marked}</td>
                  <td className="ann-n">{v.flagged}</td>
                  <td className="ann-n">{v.both}</td>
                  <td className="ann-n">{v.missed}</td>
                  <td className="ann-n">{v.extra}</td>
                  <td className={`ann-n${support(v) < FEW ? " cmp-weak" : ""}`}>{num(v.f1)}</td>
                </tr>
              ))}
              <tr className="cmp-total">
                <td>{t(language, "Any unfair term")}</td>
                <td className="ann-n">{a.marked}</td>
                <td className="ann-n">{a.flagged}</td>
                <td className="ann-n">{a.both}</td>
                <td className="ann-n">{a.missed}</td>
                <td className="ann-n">{a.extra}</td>
                <td className={`ann-n${support(a) < FEW ? " cmp-weak" : ""}`}>{num(a.f1)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        {data.macro_f1 != null && (
          <p className="ann-small ann-muted">
            {t(language, "Average F1 over the {k} categories you marked at least once: {value}.", {
              k: data.n_labels_scored ?? 0,
              value: num(data.macro_f1),
            })}
          </p>
        )}
        {list(
          t(language, "Sentences with a marked kind the checker did not flag ({n})", {
            n: data.n_missed ?? 0,
          }),
          data.missed ?? [],
          data.n_missed ?? 0,
          "missed",
        )}
        {list(
          t(language, "Sentences the checker flagged with a kind that was not marked ({n})", {
            n: data.n_extra ?? 0,
          }),
          data.extra ?? [],
          data.n_extra ?? 0,
          "extra",
        )}
        <p className="ann-small ann-muted">
          {t(
            language,
            "To keep these numbers for your report, run this in a terminal. It also compares with the public test set:",
          )}
        </p>
        <code className="ann-code">python -m src.experiments.fresh_eval</code>
      </>
    );
  };

  return (
    <Panel title={t(language, "Does the checker match your marks?")}>
      <p className="ann-small ann-muted">
        {t(
          language,
          "The checker reads the sentences you marked and flags the ones it thinks contain an unfair term. This compares its flags with your marks. It is worked out now, from your marks as they are, so the numbers change when you mark more.",
        )}
      </p>
      <div className="ann-row ann-wrap">
        <span className="ann-muted">{t(language, "Whose marks")}</span>
        <Segmented<Annotator>
          label={t(language, "Whose marks")}
          value={who}
          onChange={(v) => {
            setWho(v);
            setDoc("");
          }}
          options={ANNOTATORS}
        />
        <span className="ann-muted">{t(language, "Document")}</span>
        <select
          className="cmp-select"
          aria-label={t(language, "Document")}
          value={doc}
          onChange={(e) => setDoc(e.target.value)}
        >
          <option value="">{t(language, "All documents")}</option>
          {(data?.docs ?? []).map((d) => (
            <option key={d.id} value={d.id}>
              {t(language, "{name} · {n} sentence|{name} · {n} sentences", {
                name: d.name,
                n: d.n_units,
              })}
            </option>
          ))}
        </select>
      </div>
      <div className="ann-row ann-wrap">
        <span className="ann-muted">{t(language, "Checker")}</span>
        <Segmented<System>
          label={t(language, "Checker")}
          value={system}
          onChange={setSystem}
          options={[
            { value: "tfidf", label: "TF-IDF" },
            { value: "legalbert", label: t(language, "Legal-BERT (slower)") },
          ]}
        />
        <span className="ann-muted">{t(language, "How easily it flags")}</span>
        <Segmented<Preset>
          label={t(language, "How easily it flags")}
          value={preset}
          onChange={setPreset}
          options={[
            { value: "thorough", label: t(language, "Same as the Review page") },
            { value: "balanced", label: t(language, "Balanced") },
          ]}
        />
      </div>
      {err && <Banner tone="bad">{t(language, err)}</Banner>}
      {busy ? (
        <Spinner
          label={
            system === "legalbert"
              ? t(language, "Legal-BERT is reading your sentences. This can take a minute.")
              : t(language, "Comparing…")
          }
        />
      ) : (
        body()
      )}
    </Panel>
  );
}
