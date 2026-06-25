import { useState, useMemo } from "react";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

// ── Brand tokens ────────────────────────────────────────────────
const PRUSSIAN = "#001e62";
const CARROT = "#ef7225";
const DODGER = "#006cff";
const PAPER = "#f7f8fc";
const INK_SOFT = "#3d4566";
const LINE = "#dfe3f0";

// ── Audiences ───────────────────────────────────────────────────
const AUDIENCES = {
  school: {
    label: "School",
    eyebrow: "For school leaders",
    noun: "school",
    placeholder: "e.g., St. Brendan Academy",
    ctaBody:
      "i-Tech Academy works with school leaders to run the full readiness assessment and build an adoption roadmap your faculty and families can stand behind.",
  },
  business: {
    label: "Business",
    eyebrow: "For business leaders",
    noun: "organization",
    placeholder: "e.g., Coastal Medical Group",
    ctaBody:
      "i-Tech Academy works with leadership teams to run the full readiness assessment and build an adoption roadmap your staff and stakeholders can stand behind.",
  },
};

// ── Framework content ───────────────────────────────────────────
const DIMENSIONS = [
  {
    key: "readiness",
    name: "Strategic Readiness & Alignment",
    short: "Readiness",
    tagline: "Leadership direction, ownership, and business purpose",
    questions: {
      school: [
        "Our leadership team can clearly articulate why we are exploring AI and what success would look like for our school.",
        "AI initiatives connect to our strategic plan or mission rather than running as one-off experiments.",
        "A designated person or team is accountable for AI decisions on our campus.",
      ],
      business: [
        "Our leadership team can clearly articulate why we are exploring AI and what business outcomes we expect.",
        "AI initiatives connect to business strategy and goals rather than running as one-off experiments.",
        "A designated person or team is accountable for AI governance across the organization.",
      ],
    },
  },
  {
    key: "governance",
    name: "Governance",
    short: "Governance",
    tagline: "Policy, acceptable use, and data control",
    questions: {
      school: [
        "We have a written AI policy that covers acceptable use for both staff and students.",
        "We have classified our data and defined what may and may not be entered into an AI tool.",
        "We require review or sign-off before a new AI tool touches student or operational data.",
      ],
      business: [
        "We have a written AI policy that defines acceptable use across every role.",
        "We have classified our data and defined what may and may not be entered into an AI tool.",
        "We require review or sign-off before any AI tool touches business data.",
      ],
    },
  },
  {
    key: "adoption",
    name: "Adoption",
    short: "Adoption",
    tagline: "Real usage, training, and measured value",
    questions: {
      school: [
        "Leadership has clear visibility into which AI tools staff are actually using day to day.",
        "Staff have access to training that helps them use approved AI tools well, not just permission to try them.",
        "We have identified specific workflows where AI is delivering measurable time or quality gains.",
      ],
      business: [
        "Leadership has clear visibility into which AI tools employees are actually using day to day.",
        "Employees have access to training that helps them use approved AI tools well, not just permission to try them.",
        "We have identified specific use cases where AI is delivering measurable business value.",
      ],
    },
  },
  {
    key: "cyber",
    name: "Cyber Readiness",
    short: "Cyber",
    tagline: "Output oversight, access control, and incident readiness",
    questions: {
      school: [
        "Human review is required on AI output before it reaches families, students, or official records.",
        "We apply least-privilege access so AI tools and connectors see only what a task requires.",
        "Our incident response and data protection practices account for AI tools and connectors.",
      ],
      business: [
        "Human review is required on AI output before it reaches a client or drives a business decision.",
        "We audit permissions and apply least-privilege access before enabling any AI connector or plugin.",
        "Our incident response, cyber insurance, and security policies explicitly account for AI usage.",
      ],
    },
  },
];

const QUESTIONS_TOTAL = DIMENSIONS.reduce(
  (n, d) => n + d.questions.school.length, 0
);

const SCALE = [
  { value: 1, label: "Not at all", hint: "Not in place" },
  { value: 2, label: "Rarely", hint: "Early or informal" },
  { value: 3, label: "Somewhat", hint: "In progress, uneven" },
  { value: 4, label: "Mostly", hint: "Consistent practice" },
  { value: 5, label: "Fully", hint: "Mature and reviewed" },
];

// ── Five-level maturity model (composite, org-wide) ──────────────
// Bands are on the 1-5 average of all responses.
const LEVELS = [
  {
    min: 4.2, num: 5, name: "Strategic",
    summary:
      "Executive sponsorship, an AI roadmap, and continuous review are in place. AI is built into how you operate. The work now is sustaining momentum and measuring return.",
  },
  {
    min: 3.4, num: 4, name: "Integrated",
    summary:
      "Department-level use cases, governance processes, and training are active, with outcomes being measured. You are close to strategic. The gap is roadmap and executive ownership.",
  },
  {
    min: 2.6, num: 3, name: "Managed",
    summary:
      "Approved tools, basic policy, and initial training exist, and leadership is aware. The next move is widening adoption and tightening governance into repeatable process.",
  },
  {
    min: 1.8, num: 2, name: "Experimenting",
    summary:
      "Staff are actively using AI, but with limited oversight and no formal governance. This is the highest-risk stage. Governance needs to catch up to usage before exposure compounds.",
  },
  {
    min: 0, num: 1, name: "Unaware",
    summary:
      "No governance, no policy, and little visibility into AI usage. This is the safest place to build deliberately. The teams that struggle are the ones that skip this stage.",
  },
];

const LEVEL_LADDER = [
  { num: 1, name: "Unaware", blurb: "No governance, no policy, AI usage unknown to leadership" },
  { num: 2, name: "Experimenting", blurb: "Staff actively using AI, limited oversight, no formal governance" },
  { num: 3, name: "Managed", blurb: "Approved tools, basic policy, leadership aware, initial training" },
  { num: 4, name: "Integrated", blurb: "Department use cases, governance processes, measured outcomes" },
  { num: 5, name: "Strategic", blurb: "Executive sponsorship, AI roadmap, AI built into strategy" },
];

const DIMENSION_INSIGHTS = {
  readiness: (noun) =>
    `Without shared direction and a named owner, every AI conversation in your ${noun} starts from zero. Strategic readiness is the multiplier on every other category.`,
  governance: () =>
    "What you cannot govern, you cannot protect. Policy and data classification are what turn AI from an unmanaged liability into a controllable capability.",
  adoption: (noun) =>
    `Permission to use AI is not the same as using it well. Visibility and training are how your ${noun} converts experimentation into measurable value.`,
  cyber: () =>
    "AI connectors inherit the user's full access, and AI output can be wrong in ways that create real liability. Cyber readiness is the difference between augmentation and exposure.",
};

// ── Helpers ─────────────────────────────────────────────────────
// Average of 1-5 responses → percentage for charts (1→0%, 5→100%).
const pct = (vals) =>
  Math.round(((vals.reduce((a, b) => a + b, 0) / vals.length - 1) / 4) * 100);

const avg = (vals) => vals.reduce((a, b) => a + b, 0) / vals.length;

const levelFor = (average) => LEVELS.find((l) => average >= l.min) || LEVELS[4];

function buildCSV(audience, org, answers, scores, overallAvg, level) {
  const rows = [
    ["AI Readiness Assessment", ""],
    ["Audience", AUDIENCES[audience].label],
    ["Organization", org || "—"],
    ["Date", new Date().toLocaleDateString()],
    ["Overall average (1-5)", overallAvg.toFixed(2)],
    ["Maturity level", `Level ${level.num} — ${level.name}`],
    [""],
    ["Category", "Question", "Response (1-5)", "Response label"],
  ];
  DIMENSIONS.forEach((d) =>
    d.questions[audience].forEach((q, i) => {
      const v = answers[d.key][i];
      rows.push([d.name, q, v, SCALE.find((s) => s.value === v)?.label || ""]);
    })
  );
  rows.push([""]);
  rows.push(["Category scores", ""]);
  DIMENSIONS.forEach((d) => rows.push([d.name, `${scores[d.key]}%`]));
  return rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

const blankAnswers = () =>
  Object.fromEntries(
    DIMENSIONS.map((d) => [d.key, Array(d.questions.school.length).fill(null)])
  );

// ── Component ───────────────────────────────────────────────────
export default function ReadinessAssessment() {
  const [stage, setStage] = useState("intro"); // intro | quiz | results
  const [audience, setAudience] = useState("school");
  const [org, setOrg] = useState("");
  const [dimIdx, setDimIdx] = useState(0);
  const [answers, setAnswers] = useState(blankAnswers);

  const aud = AUDIENCES[audience];
  const dim = DIMENSIONS[dimIdx];
  const dimComplete = answers[dim.key].every((v) => v !== null);
  const answeredCount = Object.values(answers).flat().filter((v) => v !== null).length;

  const scores = useMemo(() => {
    const s = {};
    DIMENSIONS.forEach((d) => {
      const vals = answers[d.key];
      s[d.key] = vals.every((v) => v !== null) ? pct(vals) : 0;
    });
    return s;
  }, [answers]);

  const overallAvg = useMemo(() => {
    const all = Object.values(answers).flat();
    return all.every((v) => v !== null) ? avg(all) : 0;
  }, [answers]);

  const level = levelFor(overallAvg);
  const weakest = useMemo(
    () =>
      DIMENSIONS.reduce((lo, d) => (scores[d.key] < scores[lo.key] ? d : lo), DIMENSIONS[0]),
    [scores]
  );

  const setAnswer = (qi, val) =>
    setAnswers((prev) => {
      const next = { ...prev, [dim.key]: [...prev[dim.key]] };
      next[dim.key][qi] = val;
      return next;
    });

  const switchAudience = (key) => {
    if (key === audience) return;
    setAudience(key);
    setAnswers(blankAnswers());
    setDimIdx(0);
  };

  const downloadCSV = () => {
    const csv = buildCSV(audience, org, answers, scores, overallAvg, level);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-readiness-${(org || aud.noun).replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mailtoHref = `mailto:info@i-techsupport.com?subject=${encodeURIComponent(
    `AI Readiness Assessment — ${org || aud.label} — Level ${level.num} ${level.name}`
  )}`;

  const radarData = DIMENSIONS.map((d) => ({
    pillar: d.short,
    score: scores[d.key],
  }));

  // ── Shared bits ──────────────────────────────────────────────
  const fontCSS = `
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Nunito:wght@400;600;700&display=swap');
    .ir-display { font-family: 'Poppins', system-ui, sans-serif; }
    .ir-body { font-family: 'Nunito', system-ui, sans-serif; }
    @media print {
      .no-print { display: none !important; }
      .print-block { break-inside: avoid; }
      body { background: white !important; }
    }
  `;

  const Spine = ({ activeIdx, done }) => (
    <div className="no-print flex md:flex-col items-center justify-center gap-2 md:gap-3">
      {DIMENSIONS.map((d, i) => {
        const isDone = done ? true : i < activeIdx || (i === activeIdx && answers[d.key].every((v) => v !== null));
        const isActive = !done && i === activeIdx;
        return (
          <div
            key={d.key + i}
            className="ir-display flex items-center justify-center rounded-full transition-all duration-300"
            style={{
              width: isActive ? 44 : 34,
              height: isActive ? 44 : 34,
              fontSize: isActive ? 16 : 13,
              fontWeight: 700,
              background: isDone ? CARROT : isActive ? PRUSSIAN : "white",
              color: isDone || isActive ? "white" : INK_SOFT,
              border: `2px solid ${isDone ? CARROT : isActive ? PRUSSIAN : LINE}`,
            }}
            title={d.name}
          >
            {i + 1}
          </div>
        );
      })}
    </div>
  );

  const Wordmark = () => (
    <div className="flex items-baseline gap-2">
      <span className="ir-display text-lg font-bold" style={{ color: PRUSSIAN }}>
        i-Tech
      </span>
      <span className="ir-body text-sm font-semibold" style={{ color: CARROT }}>
        Academy
      </span>
    </div>
  );

  // ── Stages ───────────────────────────────────────────────────
  return (
    <div className="ir-body min-h-screen w-full" style={{ background: PAPER, color: PRUSSIAN }}>
      <style>{fontCSS}</style>

      {/* Header */}
      <header
        className="no-print w-full px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: `1px solid ${LINE}`, background: "white" }}
      >
        <Wordmark />
        <span className="ir-body text-xs font-semibold tracking-wide" style={{ color: INK_SOFT }}>
          AI Readiness Assessment
        </span>
      </header>

      {/* ── INTRO ── */}
      {stage === "intro" && (
        <main className="max-w-3xl mx-auto px-6 py-12">
          <p className="ir-body text-sm font-bold tracking-widest uppercase mb-3" style={{ color: CARROT }}>
            {aud.eyebrow}
          </p>
          <h1 className="ir-display text-4xl md:text-5xl font-bold leading-tight mb-5">
            How ready is your {aud.noun} for AI?
          </h1>
          <p className="text-lg leading-relaxed mb-8" style={{ color: INK_SOFT }}>
            {QUESTIONS_TOTAL} statements across four areas — Strategic Readiness &amp;
            Alignment, Governance, Adoption, and Cyber Readiness. Rate each one honestly as
            it stands today, not as it appears in your strategic plan. A few minutes, no
            email required, and a maturity level you can bring to your leadership team.
          </p>

          {/* Audience toggle */}
          <div className="mb-8" role="group" aria-label="Choose assessment type">
            <p className="text-sm font-bold mb-2">I'm assessing a:</p>
            <div className="inline-flex rounded-lg overflow-hidden" style={{ border: `2px solid ${PRUSSIAN}` }}>
              {Object.entries(AUDIENCES).map(([key, a]) => {
                const selected = audience === key;
                return (
                  <button
                    key={key}
                    onClick={() => switchAudience(key)}
                    aria-pressed={selected}
                    className="ir-display px-6 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2"
                    style={{
                      background: selected ? PRUSSIAN : "white",
                      color: selected ? "white" : PRUSSIAN,
                    }}
                  >
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-8 flex justify-center md:justify-start">
            <Spine activeIdx={-1} done={false} />
          </div>

          <label className="block mb-2 text-sm font-bold" htmlFor="org-name">
            {audience === "school" ? "School" : "Organization"} name{" "}
            <span className="font-normal" style={{ color: INK_SOFT }}>(optional, appears on your export)</span>
          </label>
          <input
            id="org-name"
            value={org}
            onChange={(e) => setOrg(e.target.value)}
            placeholder={aud.placeholder}
            className="w-full max-w-md rounded-lg px-4 py-3 mb-8 outline-none"
            style={{ border: `2px solid ${LINE}`, background: "white" }}
            onFocus={(e) => (e.target.style.borderColor = DODGER)}
            onBlur={(e) => (e.target.style.borderColor = LINE)}
          />

          <div>
            <button
              onClick={() => setStage("quiz")}
              className="ir-display rounded-lg px-8 py-4 text-base font-semibold text-white transition-transform hover:scale-[1.02] focus:outline-none focus:ring-4"
              style={{ background: CARROT }}
            >
              Start the assessment
            </button>
          </div>
        </main>
      )}

      {/* ── QUIZ ── */}
      {stage === "quiz" && (
        <main className="max-w-5xl mx-auto px-6 py-10 flex flex-col md:flex-row gap-8">
          <aside className="md:pt-2">
            <Spine activeIdx={dimIdx} done={false} />
          </aside>

          <section className="flex-1">
            <p className="ir-body text-xs font-bold tracking-widest uppercase mb-1" style={{ color: CARROT }}>
              Area {dimIdx + 1} of {DIMENSIONS.length} · {answeredCount}/{QUESTIONS_TOTAL} answered · {aud.label} track
            </p>
            <h2 className="ir-display text-3xl font-bold mb-1">{dim.name}</h2>
            <p className="mb-7" style={{ color: INK_SOFT }}>{dim.tagline}</p>

            <div className="space-y-6">
              {dim.questions[audience].map((q, qi) => (
                <fieldset
                  key={qi}
                  className="rounded-xl p-5"
                  style={{ background: "white", border: `1px solid ${LINE}` }}
                >
                  <legend className="sr-only">{q}</legend>
                  <p className="font-semibold mb-4">{q}</p>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {SCALE.map((s) => {
                      const selected = answers[dim.key][qi] === s.value;
                      return (
                        <button
                          key={s.value}
                          onClick={() => setAnswer(qi, s.value)}
                          aria-pressed={selected}
                          className="rounded-lg px-3 py-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2"
                          style={{
                            background: selected ? PRUSSIAN : PAPER,
                            color: selected ? "white" : INK_SOFT,
                            border: `2px solid ${selected ? PRUSSIAN : LINE}`,
                          }}
                        >
                          <span className="block">{s.label}</span>
                          <span
                            className="block text-xs font-normal mt-0.5"
                            style={{ color: selected ? "#c8d2f5" : "#8a90ab" }}
                          >
                            {s.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="flex items-center justify-between mt-8">
              <button
                onClick={() => (dimIdx === 0 ? setStage("intro") : setDimIdx(dimIdx - 1))}
                className="rounded-lg px-5 py-3 font-semibold"
                style={{ color: INK_SOFT, border: `2px solid ${LINE}`, background: "white" }}
              >
                Back
              </button>
              <button
                onClick={() =>
                  dimIdx === DIMENSIONS.length - 1 ? setStage("results") : setDimIdx(dimIdx + 1)
                }
                disabled={!dimComplete}
                className="ir-display rounded-lg px-7 py-3 font-semibold text-white transition-opacity"
                style={{
                  background: dimComplete ? CARROT : "#c9cede",
                  cursor: dimComplete ? "pointer" : "not-allowed",
                }}
              >
                {dimIdx === DIMENSIONS.length - 1 ? "See my results" : `Next: ${DIMENSIONS[dimIdx + 1].short}`}
              </button>
            </div>
          </section>
        </main>
      )}

      {/* ── RESULTS ── */}
      {stage === "results" && (
        <main className="max-w-5xl mx-auto px-6 py-10">
          <div className="print-block">
            <p className="ir-body text-xs font-bold tracking-widest uppercase mb-1" style={{ color: CARROT }}>
              AI readiness profile{org ? ` · ${org}` : ""} · {aud.label}
            </p>
            <div className="flex flex-wrap items-end gap-x-8 gap-y-3 mb-2">
              <h2 className="ir-display text-5xl font-bold">
                Level {level.num}
              </h2>
              <div>
                <span
                  className="ir-display inline-block rounded-full px-4 py-1.5 text-sm font-semibold text-white"
                  style={{ background: PRUSSIAN }}
                >
                  {level.name}
                </span>
              </div>
            </div>
            <p className="max-w-2xl text-lg leading-relaxed mb-8" style={{ color: INK_SOFT }}>
              {level.summary}
            </p>
          </div>

          {/* Maturity ladder */}
          <div className="print-block mb-10">
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {LEVEL_LADDER.map((l) => {
                const here = l.num === level.num;
                return (
                  <div
                    key={l.num}
                    className="rounded-xl p-4"
                    style={{
                      background: here ? PRUSSIAN : "white",
                      color: here ? "white" : INK_SOFT,
                      border: `2px solid ${here ? PRUSSIAN : LINE}`,
                    }}
                  >
                    <div
                      className="ir-display text-lg font-bold mb-1"
                      style={{ color: here ? CARROT : "#b8bdd2" }}
                    >
                      {l.num}
                    </div>
                    <div className="ir-display font-bold mb-1" style={{ color: here ? "white" : PRUSSIAN }}>
                      {l.name}
                    </div>
                    <div className="text-xs leading-snug">{l.blurb}</div>
                    {here && (
                      <div
                        className="ir-display mt-2 inline-block text-xs font-bold uppercase tracking-wide rounded px-2 py-0.5"
                        style={{ background: CARROT, color: "white" }}
                      >
                        You are here
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-10">
            {/* Radar */}
            <div
              className="print-block rounded-xl p-4"
              style={{ background: "white", border: `1px solid ${LINE}` }}
            >
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke={LINE} />
                  <PolarAngleAxis
                    dataKey="pillar"
                    tick={{ fill: PRUSSIAN, fontSize: 12, fontFamily: "Nunito, sans-serif" }}
                  />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar dataKey="score" stroke={DODGER} fill={DODGER} fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Dimension bars */}
            <div className="space-y-4">
              {DIMENSIONS.map((d) => {
                const isWeakest = d.key === weakest.key;
                return (
                  <div key={d.key} className="print-block">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-bold">
                        {d.name}
                        {isWeakest && (
                          <span
                            className="ml-2 text-xs font-bold uppercase tracking-wide rounded px-2 py-0.5 text-white"
                            style={{ background: CARROT }}
                          >
                            Start here
                          </span>
                        )}
                      </span>
                      <span className="ir-display font-bold">{scores[d.key]}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full" style={{ background: LINE }}>
                      <div
                        className="h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${scores[d.key]}%`,
                          background: isWeakest ? CARROT : PRUSSIAN,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Priority insight */}
          <div
            className="print-block rounded-xl p-6 mb-10"
            style={{ background: PRUSSIAN, color: "white" }}
          >
            <p className="ir-body text-xs font-bold tracking-widest uppercase mb-2" style={{ color: CARROT }}>
              Your first conversation
            </p>
            <h3 className="ir-display text-2xl font-bold mb-2">{weakest.name}</h3>
            <p className="leading-relaxed" style={{ color: "#c8d2f5" }}>
              {DIMENSION_INSIGHTS[weakest.key](aud.noun)} A full readiness assessment maps the
              specific gaps behind this score and sequences the next two quarters of work.
            </p>
          </div>

          {/* Actions */}
          <div className="no-print flex flex-wrap gap-3 mb-10">
            <button
              onClick={downloadCSV}
              className="ir-display rounded-lg px-6 py-3 font-semibold text-white"
              style={{ background: DODGER }}
            >
              Download results (CSV)
            </button>
            <button
              onClick={() => window.print()}
              className="ir-display rounded-lg px-6 py-3 font-semibold"
              style={{ color: PRUSSIAN, border: `2px solid ${PRUSSIAN}`, background: "white" }}
            >
              Print / save as PDF
            </button>
            <button
              onClick={() => {
                setAnswers(blankAnswers());
                setDimIdx(0);
                setStage("intro");
              }}
              className="rounded-lg px-6 py-3 font-semibold"
              style={{ color: INK_SOFT, border: `2px solid ${LINE}`, background: "white" }}
            >
              Start over
            </button>
          </div>

          {/* CTA */}
          <div
            className="print-block rounded-xl p-6 text-center"
            style={{ background: "white", border: `2px solid ${CARROT}` }}
          >
            <h3 className="ir-display text-xl font-bold mb-2">
              Ready to turn this snapshot into a plan?
            </h3>
            <p className="mb-4 max-w-xl mx-auto" style={{ color: INK_SOFT }}>
              {aud.ctaBody}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={mailtoHref}
                className="ir-display inline-block rounded-lg px-8 py-3 font-semibold text-white"
                style={{ background: CARROT }}
              >
                Send my results to i-Tech
              </a>
              <a
                href="https://i-techsupport.com"
                target="_blank"
                rel="noreferrer"
                className="ir-display inline-block rounded-lg px-8 py-3 font-semibold"
                style={{ color: PRUSSIAN, border: `2px solid ${PRUSSIAN}`, background: "white" }}
              >
                Explore i-Tech services
              </a>
            </div>
          </div>
        </main>
      )}

      <footer className="px-6 py-8 text-center text-xs" style={{ color: "#8a90ab" }}>
        AI Readiness Assessment · Strategic Readiness &amp; Alignment · Governance · Adoption · Cyber Readiness
        &nbsp;·&nbsp; © {new Date().getFullYear()} i-Tech
      </footer>
    </div>
  );
}
