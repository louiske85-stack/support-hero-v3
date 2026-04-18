import React from "react";

const STATUS_LABELS = {
  escalated: {
    kicker: "Eskaliert",
    description:
      "Der Assistent fand keinen passenden Eintrag in der Wissensdatenbank. Das Gespräch wurde an das Team übergeben.",
  },
  draft: {
    kicker: "Entwurf",
    description:
      "Die Antwort wurde als Entwurf hinterlegt. Ein Teammitglied sollte sie prüfen, bevor sie an den Kunden geht.",
  },
  sent: {
    kicker: "Gesendet",
    description:
      "Die Konfidenz war hoch genug, dass die Antwort automatisch an den Kunden versendet wurde.",
  },
};

const pad2 = (n) => String(n).padStart(2, "0");

function SectionLabel({ children }) {
  return (
    <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
      {children}
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-slate-200/70" />;
}

/* ---------- Sections ---------- */

function StatusBlock({ status, description }) {
  const cfg = STATUS_LABELS[status] || STATUS_LABELS.escalated;
  return (
    <section>
      <div className="flex items-baseline gap-3">
        <SectionLabel>Status</SectionLabel>
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-900">
          — {cfg.kicker}
        </span>
      </div>
      <p className="mt-4 text-[14px] leading-[1.65] text-slate-700">
        {description || cfg.description}
      </p>
    </section>
  );
}

function MetricsBlock({ responseTime, confidence, model }) {
  const rows = [
    { label: "Antwortzeit", value: responseTime },
    { label: "Konfidenz", value: `${confidence} Prozent` },
    { label: "Modell", value: model },
  ];
  return (
    <section>
      <SectionLabel>Kennzahlen</SectionLabel>
      <dl className="mt-4 space-y-2.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-6"
          >
            <dt className="text-[13.5px] text-slate-500">{row.label}</dt>
            <dd
              className="text-[14px] font-medium text-slate-900 tracking-tight"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function DecisionPathBlock({ steps = [] }) {
  return (
    <section>
      <SectionLabel>Entscheidungspfad</SectionLabel>
      <ol className="mt-4 space-y-3.5">
        {steps.map((step, i) => {
          const active = step.state === "current";
          return (
            <li key={i} className="flex gap-4">
              <span
                className={`pt-0.5 text-[11px] font-semibold tabular-nums ${
                  active ? "text-slate-900" : "text-slate-400"
                }`}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {pad2(i + 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div
                  className={`text-[14px] leading-snug ${
                    active ? "font-medium text-slate-900" : "text-slate-700"
                  }`}
                >
                  {step.label}
                </div>
                {step.detail && (
                  <div className="mt-1 text-[12.5px] text-slate-500 leading-snug">
                    {step.detail}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function SourcesBlock({ items = [] }) {
  return (
    <section>
      <SectionLabel>Wissens-Quellen</SectionLabel>
      {items.length === 0 ? (
        <p className="mt-4 text-[13.5px] text-slate-500 leading-relaxed">
          Der Assistent hat keine Einträge aus der Wissensdatenbank für diese
          Antwort herangezogen.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item, i) => (
            <li key={i} className="flex gap-4">
              <span
                className="pt-0.5 text-[11px] font-semibold tabular-nums text-slate-400"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {pad2(i + 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-[14px] font-medium text-slate-900">
                    {item.title}
                  </span>
                  {typeof item.score === "number" && (
                    <span
                      className="flex-shrink-0 text-[12px] text-slate-500 tabular-nums"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {item.score} %
                    </span>
                  )}
                </div>
                {item.category && (
                  <div className="mt-0.5 text-[12.5px] text-slate-500">
                    {item.category}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FunctionsBlock({ items = [] }) {
  return (
    <section>
      <SectionLabel>Aufgerufene Funktionen</SectionLabel>
      {items.length === 0 ? (
        <p className="mt-4 text-[13.5px] text-slate-500 leading-relaxed">
          Für diese Anfrage wurden keine Funktionen ausgeführt.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((fn, i) => (
            <li key={i}>
              <div className="text-[14px] font-medium text-slate-900">
                {fn.name}
              </div>
              {fn.result && (
                <div className="mt-0.5 text-[12.5px] text-slate-500">
                  {fn.result}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------- Main component ---------- */

export default function ResponseDetailsPanel({
  status = "escalated",
  statusDescription,
  responseTime = "2,2 s",
  confidence = 15,
  model = "gpt-4o-mini",
  decisionPath = [
    { label: "Nachricht empfangen", state: "done" },
    {
      label: "Wissensdatenbank semantisch durchsucht",
      detail: "143 Einträge geprüft",
      state: "done",
    },
    { label: "Kein passender Treffer gefunden", state: "done" },
    { label: "An das Team übergeben", state: "current" },
  ],
  knowledgeSources = [],
  functionCalls = [],
}) {
  return (
    <aside className="w-full h-full flex flex-col overflow-hidden bg-white">
      {/* Header — editorial style */}
      <header className="flex-shrink-0 px-8 pt-10 pb-8">
        <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-slate-400">
          Antwortanalyse
        </div>
        <h3 className="mt-3 text-[22px] font-semibold tracking-tight text-slate-900 leading-tight">
          Wie der Assistent entschieden hat
        </h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-slate-500 max-w-md">
          Ein Bericht über den gewählten Weg, die genutzten Quellen und die
          getroffene Entscheidung.
        </p>
      </header>

      <Divider />

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-8 py-8 space-y-9">
        <StatusBlock status={status} description={statusDescription} />
        <Divider />
        <MetricsBlock
          responseTime={responseTime}
          confidence={confidence}
          model={model}
        />
        <Divider />
        <DecisionPathBlock steps={decisionPath} />
        <Divider />
        <SourcesBlock items={knowledgeSources} />
        <Divider />
        <FunctionsBlock items={functionCalls} />
      </div>
    </aside>
  );
}
